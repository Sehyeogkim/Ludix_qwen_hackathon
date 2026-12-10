"""Package a real task-105 recording for Ludix. Written 2026-12-10.

Run on the simulator host, where the frozen scene's referenced assets exist.
No models, physics integration, inference or invented motion run here.
Required inputs: scene.xml, states.npz, episode.json, conditions.json.
Goal flags must come from the recorded simulator scoring, in states.npz
(goal_true) or goals.json. Optional calls.jsonl/events.jsonl preserve traces.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np

PREDICATES = ["in cola_can_1 basket_1_contain_region", "in autorag_bag_1 basket_1_contain_region"]


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def read_json(path):
    return json.loads(Path(path).read_text())


def read_lines(path):
    return [json.loads(x) for x in path.read_text().splitlines() if x.strip()] if path.exists() else []


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")))


def package_scene(scene_path, out):
    """Resolve MJCF assets without changing geometry, mass, joints or contact."""
    root = ET.parse(scene_path).getroot()
    names = [e.get("name", "") for e in root.iter("body")]
    if not all(any(n.startswith(k + "_1") for n in names) for k in ("cola_can", "autorag_bag", "basket")):
        raise ValueError("Frozen scene must contain the actual cola, bag and basket bodies")
    if any(n.startswith(("water_bottle_", "burger_bag_")) for n in names):
        raise ValueError("Task105 scene cannot contain substituted bottle/burger bodies")
    compiler = root.find("compiler")
    common = compiler.get("assetdir", "") if compiler is not None else ""
    dirs = {"mesh": compiler.get("meshdir", common) if compiler is not None else "",
            "texture": compiler.get("texturedir", common) if compiler is not None else ""}
    references = []
    for element in root.iter():
        name = element.get("file")
        if not name:
            continue
        if element.tag == "include":
            raise ValueError("Freeze/expand scene includes on the simulator host before exporting")
        source = Path(name)
        if not source.is_absolute():
            directory = Path(dirs.get(element.tag, common))
            source = (directory if directory.is_absolute() else scene_path.parent / directory) / source
        source = source.resolve(strict=True)
        sha = digest(source)
        filename = sha[:20] + source.suffix.lower()
        target = out / "assets" / filename
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            shutil.copyfile(source, target)
        element.set("file", f"assets/{filename}")
        references.append({"path": f"assets/{filename}", "url": f"data/assets/{filename}",
                           "orig": source.name, "sha256": sha})
    if compiler is not None:
        for key in ("assetdir", "meshdir", "texturedir"):
            compiler.attrib.pop(key, None)
        compiler.set("meshdir", ".")
        compiler.set("texturedir", ".")
    xml = ET.tostring(root, encoding="unicode")
    key = hashlib.sha256(xml.encode()).hexdigest()[:16]
    write_json(out / "scenes" / f"{key}.json", {"xml": xml, "assets": references})
    return key


def normalize_calls(rows, model):
    calls = []
    for row in rows:
        memory = row.get("memory") or {}
        parsed = row.get("parsed") or row
        llm = row.get("llm") or {}
        kind = row.get("kind", row.get("when", "continue"))
        cards = memory.get("cards", [])
        calls.append({"when": {"failure": "anomaly", "continue": "subtask_start"}.get(kind, kind),
                      "step": row.get("step", row.get("state_step", 0)),
                      "seen": parsed.get("seen"), "reason": parsed.get("reason"), "code": parsed.get("code"),
                      "used_memory": parsed.get("used_memory", []), "query": memory.get("query"),
                      "n_retrieved": len(cards), "cards": [{"id": c} if isinstance(c, str) else c for c in cards],
                      "advice": memory.get("advice"), "model": row.get("model", model),
                      "latency_s": llm.get("seconds", row.get("latency_s")),
                      "cost_usd": llm.get("usd", row.get("cost_usd")),
                      "trace": row.get("trace", [])})
    return calls


def export(run, out, stride=1):
    scene_path, states_path = run / "scene.xml", run / "states.npz"
    episode_path, conditions_path = run / "episode.json", run / "conditions.json"
    episode, conditions = read_json(episode_path), read_json(conditions_path)
    if int(episode["task_id"]) != 105:
        raise ValueError("Only a real task105 recording is accepted")
    if episode.get("infra_error"):
        raise ValueError("Recording ended on infrastructure error")
    for field in ("model", "perception", "policy"):
        if not conditions.get(field):
            raise ValueError(f"Actual runtime conditions require {field}")
    with np.load(states_path, allow_pickle=False) as states:
        nq = int(states["nq"])
        nv = int(states["nv"]) if "nv" in states else None
        raw = states["sim_state"]
        if raw.ndim != 2 or len(raw) < 2 or raw.shape[1] < 1 + nq + (nv or 0):
            raise ValueError("Invalid recorded state matrix")
        qpos = raw[:, 1:1 + nq].copy()
        goal = states["goal_true"].copy() if "goal_true" in states else np.asarray(read_json(run / "goals.json"))
        if "goal_predicates" in states:
            predicates = [str(x).lower().replace("(", "").replace(")", "") for x in states["goal_predicates"]]
            if predicates != PREDICATES:
                raise ValueError(f"Expected two task105 goals in order, got {predicates}")
        fps = float(states["fps"]) if "fps" in states else 20.0
    if goal.shape != (len(qpos), 2) or not np.isin(goal, [0, 1, False, True]).all():
        raise ValueError("Two recorded goal flags required for every state")
    if not np.isfinite(qpos).all():
        raise ValueError("Nonfinite recorded pose")
    success = bool(episode["final_success"])
    if success != bool(np.all(goal[-1])):
        raise ValueError("Final episode result disagrees with recorded scoring flags")
    if episode.get("steps_used") != len(qpos) - 1:
        raise ValueError("Recording is not complete: expected one initial state and every control step")
    indices = list(range(0, len(qpos), stride))
    if indices[-1] != len(qpos) - 1:
        # Keep a uniform timeline: callers should export stride1 if last step is not divisible.
        raise ValueError("Stride must include final control step; use --stride 1")
    scene = package_scene(scene_path, out)
    calls = normalize_calls(read_lines(run / "calls.jsonl"), conditions["model"])
    events = read_lines(run / "events.jsonl")
    failures = [{"step": e.get("k", e.get("at_step", e.get("step"))),
                 "type": e.get("failure_type"), "target": e.get("target"), "why": e.get("why")} for e in events]
    first_success = np.flatnonzero(np.all(goal, axis=1))
    provenance = {p.name: {"sha256": digest(p), "bytes": p.stat().st_size}
                  for p in (scene_path, states_path, episode_path, conditions_path, run / "goals.json", run / "calls.jsonl", run / "events.jsonl") if p.exists()}
    rollout = {"format": "ludix.rollout.v1", "id": "two_object_demo", "set": "two_object_demo",
               "label": "가방·콜라 시뮬레이터 실행 기록", "rid": episode.get("episode_id", "task105"),
               "task": episode.get("task", conditions.get("task", "put both the Coca-Cola can and the AutoRAG Open-source 2026 bag in the basket")),
               "task_id": 105, "init": episode.get("init_id", 0), "seed": episode.get("seed"),
               "cond": conditions.get("condition", "recorded"), "success": success,
               "success_step": int(first_success[0]) if len(first_success) else None,
               "steps": len(qpos) - 1, "scene": scene, "nq": nq, "fps": fps / stride, "stride": stride,
               "qpos": qpos[indices].tolist(), "goal": goal[indices].astype(int).tolist(),
               "goal_predicates": PREDICATES, "failures": failures, "calls": calls,
               "model": conditions["model"], "perception": conditions["perception"], "conditions": conditions,
               "demo_initial_conditions": episode.get("demo_initial_conditions"),
               "cost_usd": episode.get("llm_usd", 0) + episode.get("advisor_usd", 0), "source": provenance}
    write_json(out / "rollouts" / "two_object_demo.json", rollout)
    manifest = {"status": "recorded", "rollout": "data/rollouts/two_object_demo.json", "task_id": 105,
                "task": rollout["task"], "success": success, "steps": rollout["steps"], "model": conditions["model"],
                "perception": conditions["perception"], "conditions": conditions, "source": provenance}
    write_json(out / "two-object-demo.json", manifest)
    return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path, help="UI public/data directory")
    parser.add_argument("--stride", type=int, default=1)
    args = parser.parse_args()
    if args.stride < 1:
        parser.error("stride must be positive")
    result = export(args.run.resolve(), args.out.resolve(), args.stride)
    print(json.dumps({k: result[k] for k in ("status", "success", "steps", "model", "perception")}, ensure_ascii=False))


if __name__ == "__main__":
    main()
