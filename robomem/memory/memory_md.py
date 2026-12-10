"""Comparison condition: one memory.md summary of all learned episodes, given whole at every orchestrator call
(no retrieval). Rebuilt from the same records as the AutoRAG store."""
import statistics
from collections import Counter, defaultdict


def memory_md(store, max_chars: int = 3000) -> str:
    E = {e["episode_id"]: e for e in store.records("episodes") if e.get("mode", "learn") != "eval"}
    V = {v["event_id"]: v for v in store.records("events")}
    rows = [(E[r["episode_id"]], V[r["event_id"]], r) for r in store.records("recoveries")
            if r["episode_id"] in E and r["event_id"] in V]
    if not E:
        return "# Robot memory\nNo episodes recorded yet."
    done = sum(bool(e["final_success"]) for e in E.values())
    lines = [f"# Robot memory ({len(E)} episodes, {done} finished; {len(rows)} recoveries; measured counts)",
             "Format: failure on object: pattern recovered k/n (median seconds).", ""]
    agg = defaultdict(lambda: [0, 0, []])
    for ep, v, r in rows:
        a = agg[(ep["task"], v["failure_type"], v.get("target"), r["pattern"])]
        a[0] += bool(r["recovered"])
        a[1] += 1
        if r["recovered"] and r.get("seconds_to_recover") is not None:
            a[2].append(r["seconds_to_recover"])
    for task in sorted({k[0] for k in agg}):
        lines.append(f"## {task}")
        for (t, ft, tgt, pat), a in sorted(agg.items(), key=lambda x: -x[1][1]):
            if t == task:
                med = f" ({statistics.median(a[2]):.0f}s)" if a[2] else ""
                lines.append(f"- {ft} on {tgt}: {pat} {a[0]}/{a[1]}{med}")
    best = defaultdict(Counter)
    for (t, ft, tgt, pat), a in agg.items():
        best[ft][pat] += a[0] - 0.5 * (a[1] - a[0])
    lines += ["", "Lessons:"] + [f"- {ft}: prefer {c.most_common(1)[0][0]}" for ft, c in sorted(best.items())]
    return "\n".join(lines)[:max_chars]
