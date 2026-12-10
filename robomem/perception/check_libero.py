"""Measure perception error against simulator ground truth on LIBERO scenes (ground truth used only to score).

    MUJOCO_GL=cgl python -m robomem.perception.check_libero --task 0 --inits 0-19 --out runs/perception_check.json
"""
import argparse
import json
import os
import re
import time
from pathlib import Path

import numpy as np

from robomem.perception import Perceiver
from robomem.sim.cameras import views


def make_env(task_id: int, suite: str = "libero_10"):
    from libero.libero import benchmark, get_libero_path
    from libero.libero.envs import OffScreenRenderEnv
    task = benchmark.get_benchmark_dict()[suite]().get_task(task_id)
    bddl = os.path.join(get_libero_path("bddl_files"), task.problem_folder, task.bddl_file)
    env = OffScreenRenderEnv(bddl_file_name=bddl, camera_heights=360, camera_widths=360)
    inits = benchmark.get_benchmark_dict()[suite]().get_task_init_states(task_id)
    return env, task, inits


def natural(obj: str) -> str:
    return re.sub(r"_\d+$", "", obj).replace("_", " ")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--task", type=int, default=0)
    ap.add_argument("--inits", nargs="+", default=["0-4"], help="numbers or ranges, e.g. 0-19 or 0 3 7")
    ap.add_argument("--out", default="runs/perception_check.json")
    a = ap.parse_args()
    from robomem.eval.run import parse_inits
    a.inits = parse_inits(",".join(a.inits))
    env, task, inits = make_env(a.task)
    per = Perceiver()
    rows = []
    for i in a.inits:
        env.reset()
        obs = env.set_init_state(inits[i])
        for _ in range(5):                                   # let objects settle
            obs, *_ = env.step([0.0] * 6 + [-1.0])
        sim = env.env.sim
        objs = [o for o in env.env.objects_dict] + [f for f in env.env.fixtures_dict if "basket" in f]
        goal = {a for g in env.env.parsed_problem["goal_state"] for a in g[1:]}
        names = sorted({natural(o) for o in objs})
        per.new_episode()
        t0 = time.time()
        seen = per.perceive(views(sim), names, step=0)
        dt = time.time() - t0
        for o in objs:
            n = natural(o)
            gt = np.asarray(sim.data.body_xpos[sim.model.body_name2id(env.env.objects_dict[o].root_body if o in env.env.objects_dict else env.env.fixtures_dict[o].root_body)])
            s = seen[n]
            row = {"init": i, "name": n, "task_object": any(g.startswith(o) for g in goal), "found": s.found, "source": s.source}
            if s.pos is not None:
                e = np.asarray(s.pos) - gt
                row.update(err_xy_cm=round(float(np.linalg.norm(e[:2])) * 100, 2), err_z_cm=round(float(e[2]) * 100, 2))
            rows.append(row)
        print(f"init {i}: {dt:.1f}s", {r["name"]: (r.get("err_xy_cm"), r.get("err_z_cm")) for r in rows if r["init"] == i})
    env.close()
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    summary = {}
    for n in sorted({r["name"] for r in rows}):
        rs = [r for r in rows if r["name"] == n]
        xy = [r["err_xy_cm"] for r in rs if "err_xy_cm" in r]
        summary[n] = {"task_object": rs[0]["task_object"], "found": sum(r["found"] for r in rs), "of": len(rs),
                      "median_xy_cm": round(float(np.median(xy)), 2) if xy else None,
                      "max_xy_cm": round(float(np.max(xy)), 2) if xy else None}
    json.dump({"task": a.task, "language": task.language, "rows": rows, "summary": summary}, open(a.out, "w"), indent=1)
    print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
