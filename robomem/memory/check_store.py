"""Live check of the memory path: incremental adds with AutoRAG lite, retrieval, snapshot, advisor.

    PYTHONPATH=. python -m robomem.memory.check_store --records <dir with episodes/events/recoveries.jsonl> \
        --store runs/mem_check --n 10 [--advisor]
"""
import argparse
import json
import shutil
import time
from collections import defaultdict
from pathlib import Path

from robomem.memory import Advisor, MemoryStore, query_failure, query_start, to_prompt


def load(dir_):
    rd = lambda n: [json.loads(l) for l in (Path(dir_) / f"{n}.jsonl").read_text().splitlines() if l.strip()]
    return rd("episodes"), rd("events"), rd("recoveries")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--records", required=True)
    ap.add_argument("--store", default="runs/mem_check")
    ap.add_argument("--n", type=int, default=10)
    ap.add_argument("--advisor", action="store_true")
    a = ap.parse_args()
    eps, evs, recs = load(a.records)
    V, R = defaultdict(list), defaultdict(list)
    for v in evs:
        V[v["episode_id"]].append(v)
    for r in recs:
        R[r["episode_id"]].append(r)
    if Path(a.store).exists():
        shutil.rmtree(a.store)
    s = MemoryStore(a.store)
    log = []
    for e in [e for e in eps if V[e["episode_id"]]][: a.n]:
        e = {**e, "mode": "eval" if e.get("split") == "eval" else "learn"}
        out = s.add_episode(e, V[e["episode_id"]], R[e["episode_id"]])
        log.append(out)
        print(e["episode_id"], out)
    v = evs[0]
    task = eps[0]["task"]
    q = query_failure(task, v["failure_type"], v.get("target"), v.get("rel"), v.get("gripper"), v.get("phase"))
    b = s.bundle(q, "failure", v["failure_type"], v.get("target"), eps[0]["task_id"])
    print("\nquery:", q, "\ncandidates:", b["n_candidates"], "search ms:", b["latency_ms"]["search"])
    print(to_prompt(b))
    bs = s.bundle(query_start(task), "start", task_id=eps[0]["task_id"])
    print("\nstart items:", [c["memory_id"] for c in bs["items"]], "task card:", bool(bs["task"]))
    t0 = time.time()
    frozen = s.snapshot(a.store + "_frozen")
    b2 = frozen.bundle(q, "failure", v["failure_type"], v.get("target"), eps[0]["task_id"])
    same = [c["memory_id"] for c in b2["items"]] == [c["memory_id"] for c in b["items"]]
    print(f"\nsnapshot {time.time() - t0:.1f}s, same top-5 from the frozen copy: {same}")
    if a.advisor:
        adv = Advisor().advise(b)
        print("\nadvisor:", json.dumps(adv, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
