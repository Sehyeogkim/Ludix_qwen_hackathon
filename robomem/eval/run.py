"""Run episodes for one condition and mode.

Conditions: B = no memory, C = memory.md, D = AutoRAG cards + advisor.
Modes:
  learn  start from an empty store (or --store), add every finished episode to it, snapshot after 5/10/15/20
  eval   use --store as it is (frozen: nothing is added), on start states not used for learning

    MUJOCO_GL=cgl PYTHONPATH=. python -m robomem.eval.run --condition D --mode learn --task 0 --inits 0-19 \
        --store runs/memD --out runs/D_learn
    ... --condition D --mode eval --task 0 --inits 30-49 --store runs/memD/snap_ep20 --out runs/D_eval

Outputs in --out: episodes.jsonl, events.jsonl, recoveries.jsonl, calls.jsonl (every orchestrator call with code,
memory ids and advice), summary.json, states/<episode>.npz with --save-states. Finished episodes are skipped on
restart. Episodes that end on an LLM error are marked infra_error and not added to memory.
"""
import argparse
import json
import subprocess
import time
from pathlib import Path

CONDITION_MEMORY = {"B": "none", "C": "md", "D": "autorag"}


def parse_inits(spec: str) -> list:
    out = []
    for part in spec.split(","):
        a, _, b = part.partition("-")
        out += list(range(int(a), int(b) + 1)) if b else [int(a)]
    return out


def free_memory_pct() -> int | None:
    try:
        out = subprocess.run(["memory_pressure"], capture_output=True, text=True, timeout=20).stdout
        return int(out.strip().splitlines()[-1].split(":")[-1].strip().rstrip("%"))
    except Exception:  # noqa: BLE001 - not macOS
        return None


def append(path: Path, rows):
    with path.open("a") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False, default=str) + "\n")


def read(path: Path):
    return [json.loads(l) for l in path.read_text().splitlines() if l.strip()] if path.exists() else []


def summarize(out: Path, args) -> dict:
    eps = [e for e in read(out / "episodes.jsonl") if not e.get("infra_error")]
    n_ok = sum(bool(e["final_success"]) for e in eps)
    recs = read(out / "recoveries.jsonl")
    s = {"condition": args.condition, "memory": CONDITION_MEMORY[args.condition], "mode": args.mode, "task": args.task,
         "store": args.store, "episodes": len(eps), "success": n_ok,
         "success_rate": round(n_ok / len(eps), 3) if eps else None,
         "infra_errors": len(read(out / "episodes.jsonl")) - len(eps),
         "failures": sum(e.get("n_failures", 0) for e in eps),
         "recoveries": len(recs), "recovered": sum(bool(r["recovered"]) for r in recs),
         "orchestrator_usd": round(sum(e.get("llm_usd", 0) for e in eps), 4),
         "advisor_usd": round(sum(e.get("advisor_usd", 0) for e in eps), 4),
         "wall_min": round(sum(e.get("wall_s", 0) for e in eps) / 60, 1),
         "per_episode": [{"init": e["init_id"], "ok": e["final_success"], "steps": e["steps_used"],
                          "calls": e["n_calls"], "failures": e["n_failures"]} for e in eps],
         "perception": "Grounding DINO tiny + SAM 2.1 small + depth (no simulator coordinates)",
         "orchestrator_model": "qwen4-max (thinking, budget 1500)", "advisor_model": "qwen3.8-flash (no thinking)"}
    (out / "summary.json").write_text(json.dumps(s, indent=1))
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--condition", choices=list(CONDITION_MEMORY), required=True)
    ap.add_argument("--mode", choices=["learn", "eval"], required=True)
    ap.add_argument("--task", type=int, default=0)
    ap.add_argument("--inits", default="0-19")
    ap.add_argument("--store", help="memory store (learn: grows here; eval: frozen input)")
    ap.add_argument("--out", required=True)
    ap.add_argument("--snapshots", default="5,10,15,20", help="learn: snapshot the store after these episode counts")
    ap.add_argument("--save-states", action="store_true", help="save sim states per episode (for replay)")
    ap.add_argument("--min-free", type=int, default=30, help="do not start below this free-memory percentage")
    a = ap.parse_args()

    free = free_memory_pct()
    if free is not None and free < a.min_free:
        raise SystemExit(f"only {free}% memory free (< {a.min_free}%): not starting")

    from robomem.memory import MemoryStore
    from robomem.orchestrator import Orchestrator
    from robomem.perception import Perceiver
    from robomem.sim.libero_arm import LiberoArm

    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    mem_mode = CONDITION_MEMORY[a.condition]
    store = None
    if mem_mode != "none":
        if not a.store:
            raise SystemExit("--store is required for conditions C and D")
        if a.mode == "eval" and not Path(a.store, "records").exists():
            raise SystemExit(f"eval needs an existing store: {a.store}")
        store = MemoryStore(a.store)
    (out / "config.json").write_text(json.dumps({**vars(a), "started": time.strftime("%Y-%m-%d %H:%M:%S")}, indent=1))

    done = {e["init_id"] for e in read(out / "episodes.jsonl") if not e.get("infra_error")}
    snaps = {int(x) for x in a.snapshots.split(",") if x}
    arm = LiberoArm(keep_states=a.save_states)
    orch = Orchestrator(arm, Perceiver(), mem_mode, store, run_id=f"{a.condition}{a.mode}")
    for init in parse_inits(a.inits):
        if init in done:
            continue
        res = orch.run_episode(a.task, init, a.mode)
        ep = res.episode
        if a.save_states:
            (out / "states").mkdir(exist_ok=True)
            ep["states"] = arm.save_states(out / "states" / f"{ep['episode_id']}.npz")
        append(out / "episodes.jsonl", [ep])
        append(out / "events.jsonl", res.events)
        append(out / "recoveries.jsonl", res.recoveries)
        append(out / "calls.jsonl", [{"episode_id": ep["episode_id"], **c} for c in res.calls])
        line = (f"init {init}: {'OK ' if ep['final_success'] else 'FAIL'} steps {ep['steps_used']} calls {ep['n_calls']} "
                f"failures {ep['n_failures']} ${ep['llm_usd'] + ep['advisor_usd']:.4f} {ep['wall_s']}s")
        if a.mode == "learn" and store is not None and not ep.get("infra_error"):
            b = store.add_episode(ep, res.events, res.recoveries, refresh_index=(mem_mode == "autorag"))
            line += f" | memory {b['cards']} cards"
            n = store.n_episodes()
            if n in snaps:
                store.snapshot(Path(a.store).with_name(Path(a.store).name + f"_ep{n:02d}")) if mem_mode == "autorag" \
                    else _copy(a.store, n)
                line += f" | snapshot ep{n:02d}"
        print(line + (f" | INFRA {ep['infra_error']}" if ep.get("infra_error") else ""), flush=True)
        free = free_memory_pct()
        if free is not None and free < 20:
            print(f"memory {free}% free: pausing until 30%", flush=True)
            while (free_memory_pct() or 100) < 30:
                time.sleep(30)
    s = summarize(out, a)
    print(json.dumps({k: v for k, v in s.items() if k != "per_episode"}, indent=1))


def _copy(store, n):
    import shutil
    dst = Path(store).with_name(Path(store).name + f"_ep{n:02d}")
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(store, dst)


if __name__ == "__main__":
    main()
