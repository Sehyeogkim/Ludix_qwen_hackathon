"""Sum cost_usd in prototype/runs/cost_ledger.jsonl, total and by model. The ledger itself (>2 MB) is not copied."""
import json, sys, os, time
from collections import defaultdict
p = sys.argv[1]
tot = 0.0; by = defaultdict(lambda: {"cost_usd": 0.0, "calls": 0}); n = 0
for l in open(p):
    if not l.strip(): continue
    r = json.loads(l); c = r.get('cost_usd') or 0; tot += c; n += 1
    by[r.get('model')]["cost_usd"] += c; by[r.get('model')]["calls"] += 1
for v in by.values(): v["cost_usd"] = round(v["cost_usd"], 4)
print(json.dumps({"ledger": "Qwen_hackathon/prototype/runs/cost_ledger.jsonl", "rows": n,
                  "ledger_mtime": time.strftime('%Y-%m-%d %H:%M', time.localtime(os.path.getmtime(p))),
                  "total_usd": round(tot, 4), "by_model": dict(sorted(by.items(), key=lambda x: -x[1]["cost_usd"]))}, indent=1))
