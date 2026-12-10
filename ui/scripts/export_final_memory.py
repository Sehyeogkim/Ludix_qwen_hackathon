"""Export final_result/memory (memory.md + AutoRAG library) to a compact static JSON for the mailbox view.
Written 2026-12-10. Read-only on the sources; no paths or secrets are written."""
import json, re, sqlite3, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MEM = ROOT / "final_result" / "memory"
OUT = ROOT / "ui" / "public" / "data" / "final-memory.json"


def parse_memory_md(raw):
    rows, section, ftype = [], "header", ""
    for n, line in enumerate(raw.splitlines(), 1):
        s = line.strip()
        if not s:
            continue
        if s.startswith("Lessons:"):
            section = "lessons"
            continue
        m = re.match(r"- (\w+) \(n=(\d+)\): (.*)", s)
        if m:
            section, ftype = "per_failure", m.group(1)
            rows.append(dict(line=n, section="per_failure", failure_type=ftype, object="", stat=f"n={m.group(2)}", text=m.group(3)))
            continue
        m = re.match(r"worked x(\d+): (.*)", s)
        if m:
            rows.append(dict(line=n, section="worked_code", failure_type=ftype, object="", stat=f"x{m.group(1)}", text=m.group(2)))
            continue
        m = re.match(r"- Lesson for (task \d+, )?(\w+) on ([\w.]+)( \(any task\))?: (.*)", s)
        if m:
            scope = (m.group(1) or "").rstrip(", ") or "any task"
            rows.append(dict(line=n, section="lesson", failure_type=m.group(2), object=m.group(3), stat=scope, text=m.group(5)))
            continue
        rows.append(dict(line=n, section=section, failure_type="", object="", stat="", text=s.lstrip("# ")))
    return rows


def short(text, n=280):
    text = re.sub(r"^(layer|memory_id):.*\n", "", text or "", flags=re.M).strip()
    text = re.sub(r"\s+", " ", text)
    return text if len(text) <= n else text[: n - 1] + "…"


def main():
    raw = (MEM / "memory_md" / "memory.md").read_text()
    con = sqlite3.connect(f"file:{MEM / 'autorag_lib_1000' / 'memory.sqlite'}?mode=ro", uri=True)
    q = lambda sql: con.execute(sql).fetchall()
    tables = [dict(name=t, rows=q(f"SELECT COUNT(*) FROM {t}")[0][0])
              for (t,) in q("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")]
    cols = ["id", "layer", "failure_type", "object", "recovered", "final_success", "utility", "lesson", "text"]
    cards = [[mid, layer, ft or "", tg or "", rec, fs, None if u is None else round(u, 4),
              short(txt, 240) if layer in ("lesson", "pair") else "", "" if layer in ("lesson", "pair") else short(txt)]
             for mid, layer, ft, tg, rec, fs, u, txt in
             q("SELECT memory_id, layer, failure_type, target, recovered, final_success, utility, text FROM cards ORDER BY rowid")]
    def table(sql):
        cur = con.execute(sql)
        return dict(columns=[d[0] for d in cur.description],
                    rows=[[round(v, 4) if isinstance(v, float) else v for v in r] for r in cur.fetchall()])
    out = dict(
        meta=dict(source="final_result/memory (exact memories used in the final evaluation)",
                  memory_md="final_result/memory/memory_md/memory.md",
                  autorag="final_result/memory/autorag_lib_1000 (memory.sqlite)",
                  utility_source=json.loads(dict(q("SELECT k, v FROM meta")).get("utility_source", '""'))),
        sqlite_tables=tables,
        memory_md=dict(raw=raw, columns=["line", "section", "failure_type", "object", "stat", "text"],
                       rows=[[r[c] for c in ["line", "section", "failure_type", "object", "stat", "text"]] for r in parse_memory_md(raw)]),
        cards=dict(columns=cols, rows=cards),
        card_utility=table("SELECT recovery_id, situation_key, level, method, recovered, own_score, method_utility, utility, utility_rank_in_situation FROM card_utility"),
        situation_methods=table("SELECT level, situation_key, method, n, n_recovered, n_final_success, mean_seconds_to_recover, utility FROM situation_methods"),
        lessons=table("SELECT lesson_id, level, situation_key, n_attempts, n_recovered, n_final_success, best_method, best_method_utility, text_en FROM lessons"),
    )
    s = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    assert "/Users/" not in s and "/home/" not in s, "absolute path in export"
    OUT.write_text(s)
    print(OUT.relative_to(ROOT), f"{len(s)/1e6:.2f} MB", len(cards), "cards", len(out["memory_md"]["rows"]), "md rows")


if __name__ == "__main__":
    sys.exit(main())
