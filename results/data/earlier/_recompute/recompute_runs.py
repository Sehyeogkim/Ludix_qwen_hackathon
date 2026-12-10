"""Recompute n / successes / cost / wall from each run's index.jsonl (run from anywhere).
Usage: python3 recompute_runs.py <runs_root> > runs_recomputed.json
runs_root = ~/project/Qwen_hackathon/prototype/runs (original) or data/earlier (copies)."""
import json, glob, os, sys, statistics as st
root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}
for idx in sorted(glob.glob(root + '/**/index.jsonl', recursive=True)):
    rel = os.path.relpath(os.path.dirname(idx), root)
    if 'writeups' in rel or '/raw/' in idx: continue
    rows = [json.loads(l) for l in open(idx) if l.strip()]
    cfg = {}
    if os.path.exists(os.path.dirname(idx) + '/config.json'):
        cfg = json.load(open(os.path.dirname(idx) + '/config.json'))
    w = [r['wall_s'] for r in rows if r.get('wall_s') is not None]
    out[rel] = {"n": len(rows), "success": sum(1 for r in rows if r.get('success')),
                "cost_usd": round(sum(r.get('cost_usd') or 0 for r in rows), 4),
                "wall_s_mean": round(st.mean(w), 1) if w else None, "wall_s_median": round(st.median(w), 1) if w else None,
                "errors": sum(1 for r in rows if r.get('error')),
                "recovery_attempts": sum(r.get('anomaly_attempts') or 0 for r in rows),
                "recovered": sum(r.get('recovered_attempts') or 0 for r in rows),
                "config": {k: cfg.get(k) for k in ('cond', 'perception', 'perc_mode', 'orch', 'advisor', 'wrist_fix', 'vla_watch') if k in cfg}}
print(json.dumps(out, indent=1))
