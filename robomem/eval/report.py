"""Print numbers from finished runs, ready to paste.

    python -m robomem.eval.report runs/D_learn                 # one run: n/N, cost, time, learning curve
    python -m robomem.eval.report runs/C_eval runs/D_eval --md # several runs: one Markdown table

Reads <run>/summary.json (written by robomem.eval.run); if it is missing, the numbers are computed from
<run>/episodes.jsonl (a run still in progress). Infra-error episodes are excluded and counted separately.
"""
import argparse
import json
import sys
from pathlib import Path

BLOCK = 5


def load(run: Path) -> dict:
    s = run / "summary.json"
    if s.exists():
        d = json.loads(s.read_text())
        d["_source"] = "summary.json"
        return d
    eps_all = [json.loads(l) for l in (run / "episodes.jsonl").read_text().splitlines() if l.strip()] \
        if (run / "episodes.jsonl").exists() else []
    eps = [e for e in eps_all if not e.get("infra_error")]
    cfg = json.loads((run / "config.json").read_text()) if (run / "config.json").exists() else {}
    ok = sum(bool(e["final_success"]) for e in eps)
    return {"_source": "episodes.jsonl (no summary.json yet)", "condition": cfg.get("condition"),
            "mode": cfg.get("mode"), "task": cfg.get("task"), "episodes": len(eps), "success": ok,
            "success_rate": round(ok / len(eps), 3) if eps else None, "infra_errors": len(eps_all) - len(eps),
            "failures": sum(e.get("n_failures", 0) for e in eps),
            "orchestrator_usd": round(sum(e.get("llm_usd", 0) for e in eps), 4),
            "advisor_usd": round(sum(e.get("advisor_usd", 0) for e in eps), 4),
            "wall_min": round(sum(e.get("wall_s", 0) for e in eps) / 60, 1),
            "per_episode": [{"init": e["init_id"], "ok": e["final_success"], "steps": e["steps_used"],
                             "calls": e["n_calls"], "failures": e["n_failures"]} for e in eps]}


def curve(per_episode: list, block: int = BLOCK) -> list:
    """Success per block of episodes in run order, and the running total: [(first, last, k, n, cum_k, cum_n)]."""
    out, cum_k = [], 0
    for i in range(0, len(per_episode), block):
        part = per_episode[i:i + block]
        k = sum(bool(e["ok"]) for e in part)
        cum_k += k
        out.append((i + 1, i + len(part), k, len(part), cum_k, i + len(part)))
    return out


def label(d: dict) -> str:
    mem = {"B": "no memory", "C": "memory.md", "D": "AutoRAG"}.get(d.get("condition"), d.get("condition"))
    return f"{d.get('condition')} ({mem}), {d.get('mode')}, task {d.get('task')}"


def text_report(run: Path, d: dict) -> str:
    n, k = d["episodes"], d["success"]
    usd = d.get("orchestrator_usd", 0) + d.get("advisor_usd", 0)
    lines = [f"{run}  [{label(d)}]  from {d['_source']}",
             f"  success      {k}/{n}" + (f" ({100 * k / n:.0f}%)" if n else ""),
             f"  infra errors {d.get('infra_errors', 0)} (excluded)",
             f"  failures     {d.get('failures', 0)} detected"
             + (f", {d['recovered']}/{d['recoveries']} recoveries recovered" if "recoveries" in d else ""),
             f"  cost         ${usd:.4f} (orchestrator ${d.get('orchestrator_usd', 0):.4f}, "
             f"advisor ${d.get('advisor_usd', 0):.4f})" + (f", ${usd / n:.4f} per episode" if n else ""),
             f"  wall time    {d.get('wall_min', 0)} min" + (f", {60 * d['wall_min'] / n:.0f} s per episode" if n else "")]
    c = curve(d.get("per_episode", []))
    if c:
        lines.append(f"  curve (blocks of {BLOCK}, run order):")
        lines += [f"    episodes {a:>2}-{b:<2}  {kb}/{nb}   cumulative {ck}/{cn}" for a, b, kb, nb, ck, cn in c]
    return "\n".join(lines)


def md_table(rows) -> str:
    out = ["| Run | Condition | Mode | Success | Cost | Wall time | Curve (per 5) |",
           "| --- | --- | --- | --- | --- | --- | --- |"]
    for run, d in rows:
        n, k = d["episodes"], d["success"]
        usd = d.get("orchestrator_usd", 0) + d.get("advisor_usd", 0)
        cv = " ".join(f"{kb}/{nb}" for _, _, kb, nb, _, _ in curve(d.get("per_episode", [])))
        out.append(f"| `{run.name}` | {label(d).split(',')[0]} | {d.get('mode')} | {k}/{n} | ${usd:.2f} | "
                   f"{d.get('wall_min', 0)} min | {cv} |")
    return "\n".join(out)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("runs", nargs="+")
    ap.add_argument("--md", action="store_true", help="one Markdown table for all runs")
    a = ap.parse_args(argv)
    rows = []
    for r in a.runs:
        p = Path(r)
        if not (p / "summary.json").exists() and not (p / "episodes.jsonl").exists():
            print(f"{p}: no summary.json or episodes.jsonl", file=sys.stderr)
            continue
        rows.append((p, load(p)))
    if a.md:
        print(md_table(rows))
    else:
        print("\n\n".join(text_report(p, d) for p, d in rows))


if __name__ == "__main__":
    main()
