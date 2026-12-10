"""Export recorded runs into compact JSON for the demo UI (written 2026-12-10 for the hackathon).

Reads finished run folders (eval_t0 output: index.jsonl, raw/<rid>/{steps.npz,meta.json,llm.jsonl,events.jsonl,attempts.jsonl},
scenes/<hash>.xml) and writes:
  public/data/scenes/<scene>.json   MuJoCo XML with asset paths rewritten + asset list
  public/data/assets/<sha16>.<ext>  meshes / textures referenced by the XML (content-addressed)
  public/data/rollouts/<id>.json    qpos per frame + orchestrator calls + retrieved memory + detected failures
  public/data/results.json          per-condition success counts and per-episode rows
Only recorded data is exported; nothing is re-simulated.

usage: python export_data.py            (needs numpy; run with the LIBERO venv python)
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
from pathlib import Path

import numpy as np

UI = Path(__file__).resolve().parents[1]
OUT = UI / "public" / "data"
RUNS = Path.home() / "project/Qwen_hackathon/prototype/runs"

# (run key, folder, label shown in the UI)
SETS = {
    "q4_C": (RUNS / "nor190_q4max_think/C", "C · memory.md (orchestrator qwen4-max)"),
    "q4_D": (RUNS / "nor190_q4max_think/D_k300", "D · AutoRAG memory (orchestrator qwen4-max, advisor qwen3.8-flash)"),
    "bottle_B": (RUNS / "nor181/B", "B · no memory (orchestrator gpt-6-luna)"),
    "bottle_C": (RUNS / "nor181/C", "C · memory.md (orchestrator gpt-6-luna)"),
    "bottle_D": (RUNS / "nor181/D", "D · AutoRAG memory (orchestrator gpt-6-luna)"),
}
# rollouts exported for playback (all 40 of the main comparison + a few bottle episodes)
PLAY = {"q4_C": "all", "q4_D": "all", "bottle_D": ["D_j003_i19", "D_j005_i25"], "bottle_C": ["C_j003_i19"], "bottle_B": ["B_j001_i12"]}
STRIDE = 2           # keep every 2nd control step (20 Hz -> 10 Hz playback data)


def sha16(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()[:16]


def export_scene(xml_path: Path) -> str:
    xml = xml_path.read_text()
    key = hashlib.sha256(xml.encode()).hexdigest()[:16]
    dst = OUT / "scenes" / f"{key}.json"
    if dst.exists():
        return key
    m = re.search(r'<compiler[^>]*meshdir="([^"]*)"', xml)
    assets = {}

    def repl(mo):
        f = Path(mo.group(1))
        if not f.is_absolute():
            return mo.group(0)
        f = f.resolve()
        if not f.exists():
            raise FileNotFoundError(f)
        h = sha16(f)
        name = f"{h}{f.suffix.lower()}"
        (OUT / "assets").mkdir(parents=True, exist_ok=True)
        if not (OUT / "assets" / name).exists():
            shutil.copyfile(f, OUT / "assets" / name)
        assets[name] = f.name
        return f'file="assets/{name}"'

    xml2 = re.sub(r'file="([^"]+)"', repl, xml)
    if m:
        xml2 = xml2.replace(f'meshdir="{m.group(1)}"', 'meshdir="."')
    (OUT / "scenes").mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps({"xml": xml2, "assets": [{"path": f"assets/{n}", "url": f"data/assets/{n}", "orig": o} for n, o in assets.items()]}))
    return key


def short(s, n=420):
    s = (s or "").strip()
    return s if len(s) <= n else s[: n - 1] + "…"


def calls_of(d: Path):
    out = []
    for line in open(d / "llm.jsonl"):
        c = json.loads(line)
        p = c.get("parsed") or {}
        mem = c.get("memory") or {}
        b = mem.get("bundle") or {}
        cards = [{"id": it.get("memory_id"), "layer": it.get("layer"), "pattern": it.get("pattern"),
                  "recovered": it.get("recovered"), "utility": it.get("utility"), "text": short(it.get("text"), 520)}
                 for it in (b.get("items") or [])[:5]]
        out.append({
            "when": c["when"], "step": c.get("state_step"), "subtask": c.get("subtask"),
            "seen": short(p.get("seen")), "reason": short(p.get("reason")),
            "code": short(p.get("full_code") or p.get("code") or "", 900),
            "used_memory": p.get("used_memory"),
            "query": short(mem.get("query"), 300) if mem else None,
            "n_retrieved": len(b.get("retrieved") or []) if b else 0,
            "cards": cards,
            "lesson": short((b.get("lesson") or {}).get("text"), 400) if b else None,
            "advice": short((mem.get("advisor") or {}).get("answer"), 600) if mem else None,
            "latency_s": c.get("latency_s"), "cost_usd": c.get("cost_usd"),
            "model": (c.get("model_cfg") or {}).get("model"),
        })
    return out


def export_rollout(key, run: Path, rid: str, label: str):
    d = run / "raw" / rid
    meta = json.loads((d / "meta.json").read_text())
    scene = export_scene(run / meta["scene_xml"])
    z = np.load(d / "steps.npz")
    st = z["sim_state"]
    nq = int((st.shape[1] - 1) // 2) if False else None
    xml = (run / meta["scene_xml"]).read_text()
    # qpos length: sim_state = [time, qpos(nq), qvel(nv), ...]; get nq from the frozen 'nq' of the model via joint count
    nq = qpos_len(xml, st.shape[1])
    q = np.round(st[::STRIDE, 1:1 + nq], 4)
    events = [json.loads(l) for l in open(d / "events.jsonl")] if (d / "events.jsonl").exists() else []
    goal = z["goal_true"][::STRIDE].astype(int).tolist() if "goal_true" in z.files else None
    r = {"format": "ludix.rollout.v1", "id": f"{key}__{rid}", "set": key, "label": label, "rid": rid,
         "task": meta.get("language"), "task_id": meta.get("task_id"), "init": meta.get("init_id"), "seed": meta.get("seed"),
         "cond": meta.get("cond"), "success": bool(meta.get("success")), "success_step": meta.get("success_step"),
         "steps": meta.get("steps"), "scene": scene, "nq": nq, "fps": 20 / STRIDE, "stride": STRIDE,
         "qpos": q.tolist(), "goal": goal, "goal_predicates": [str(x) for x in z["goal_predicates"]] if "goal_predicates" in z.files else None,
         "failures": [{"step": e.get("at_step") or e.get("k"), "type": e.get("failure_type"), "target": e.get("target"), "why": e.get("why")} for e in events],
         "calls": calls_of(d), "cost_usd": meta.get("cost_usd"), "perception": meta.get("perception"), "lib": meta.get("lib")}
    (OUT / "rollouts").mkdir(parents=True, exist_ok=True)
    (OUT / "rollouts" / f"{r['id']}.json").write_text(json.dumps(r, separators=(",", ":"), ensure_ascii=False))
    return r


_NQ = {}


def qpos_len(xml: str, width: int) -> int:
    """nq from the MJCF (free joint 7, ball 4, hinge/slide 1); checked against the sim_state width 1+nq+nv(+act)."""
    if xml in _NQ:
        return _NQ[xml]
    nq = nv = 0
    for m in re.finditer(r"<(freejoint|joint)\b([^>]*)>", xml):
        tag, attrs = m.group(1), m.group(2)
        t = "free" if tag == "freejoint" else (re.search(r'type="(\w+)"', attrs) or [None, "hinge"])[1]
        nq += {"free": 7, "ball": 4}.get(t, 1); nv += {"free": 6, "ball": 3}.get(t, 1)
    assert width >= 1 + nq + nv, (width, nq, nv)
    _NQ[xml] = nq
    return nq


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    results = {"generated": "export_data.py", "sets": {}}
    for key, (run, label) in SETS.items():
        rows = [json.loads(l) for l in open(run / "index.jsonl")]
        cfg = json.loads((run / "config.json").read_text())
        eps = []
        want = PLAY.get(key, [])
        for r in rows:
            row = {k: r.get(k) for k in ("rid", "job", "init", "success", "steps", "n_calls", "n_anomaly_calls", "recovered_attempts",
                                         "anomaly_attempts", "cost_usd", "wall_s")}
            if want == "all" or r["rid"] in want:
                ro = export_rollout(key, run, r["rid"], label)
                row["rollout"] = f"data/rollouts/{ro['id']}.json"
            eps.append(row)
        results["sets"][key] = {"label": label, "run": str(run.relative_to(RUNS)), "config": cfg, "n": len(eps),
                                "success": sum(e["success"] for e in eps), "episodes": eps}
        print(key, results["sets"][key]["success"], "/", len(eps), flush=True)
    (OUT / "results.json").write_text(json.dumps(results, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main()
