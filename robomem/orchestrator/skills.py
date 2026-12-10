"""Skill API the orchestrator's code calls. Every motion runs through the failure guard. Coordinates come from
perception: the scene perceived at the orchestrator call, refreshed by locate() and by grasp()."""
import json
import re
from pathlib import Path

import numpy as np

from robomem.perception import CONTAINERS

from .guard import Failure

DATA = Path(__file__).parent / "data"
GRASP = json.loads((DATA / "grasp_offsets.json").read_text())["offsets"]
SENTENCES = json.loads((DATA / "vla_sentences.json").read_text())["sentences"]


def _norm(s):
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", s.lower()).split())


class SkillAPI:
    def __init__(self, arm, perceiver, guard, names, task):
        self.arm, self.per, self.guard, self.names, self.task = arm, perceiver, guard, list(names), task
        self.seen = {}
        self.trace = []
        self.frames = []             # (step, front rgb) every 15 steps, for "before the failure" images
        self._allowed_text = {_norm(s): s for s in SENTENCES + [task]}

    # ------------------------------------------------------------ internals
    def _tick(self, in_vla=False):
        if self.arm.steps % 15 == 0:
            self.frames.append((self.arm.steps, self.arm.views(("front",))["front"].rgb))
            self.frames = self.frames[-6:]
        self.guard.on_step(in_vla)

    def resolve(self, name: str) -> str:
        want = set(_norm(name).split()) - {"the", "a"}
        best = max(self.names, key=lambda n: (len(want & set(n.split())), -len(n)))
        if not want & set(best.split()):
            raise KeyError(f"unknown object {name!r}; known: {self.names}")
        return best

    def perceive(self, names=None) -> dict:
        names = names or self.names
        out = self.per.perceive(self.arm.views(), names, self.arm.steps, gripper_closed=self.arm.grip_cmd > 0)
        self.seen.update(out)
        return out

    def _pos(self, name, fresh=False):
        n = self.resolve(name)
        s = self.perceive([n])[n] if fresh or n not in self.seen else self.seen[n]
        if s.pos is None:
            raise KeyError(f"{n} is not visible to the front or wrist camera")
        return n, np.asarray(s.pos, float), s.top_z

    def _log(self, skill, args, result):
        self.trace.append({"step": self.arm.steps, "skill": skill, "args": args, "result": result})
        return result

    def _move(self, target, max_steps=100):
        r = self.arm.servo(target, max_steps, on_step=self._tick)
        if r["blocked"]:
            raise Failure(self.guard.event("blocked", self.guard.held_name,
                                           f"move stopped {r['err_m'] * 100:.1f} cm short: the arm is blocked", "grasp"))
        return r

    # ------------------------------------------------------------ API
    def locate(self, name):
        n, p, top = self._pos(name, fresh=True)
        s = self.seen[n]
        return self._log("locate", [name], {"name": n, "pos": np.round(p, 4).tolist(), "top_z": round(float(top), 4),
                                            "rel_to_gripper": np.round(p - self.arm.eef(), 4).tolist(),
                                            "source": s.source, "stale": s.stale})

    def move_above(self, name, height=0.08, offset=(0, 0, 0), from_top=False, max_steps=100):
        n, p, top = self._pos(name)
        tgt = p.copy()
        if from_top:
            tgt[2] = top
        tgt = tgt + np.array([0, 0, height]) + np.asarray(offset, float)
        return self._log("move_above", [n, height], self._move(tgt, max_steps))

    def move_to(self, pos, max_steps=100):
        return self._log("move_to", [list(pos)], self._move(np.asarray(pos, float), max_steps))

    def open_gripper(self):
        self.arm.gripper(-1.0, 15, on_step=self._tick)
        self.guard.held_name = None
        return self._log("open_gripper", [], {"gripper": "open"})

    def close_gripper(self):
        self.arm.gripper(1.0, 15, on_step=self._tick)
        return self._log("close_gripper", [], {"gripper": self.guard.gripper_word()})

    def holding(self) -> bool:
        return self.guard.holding_now()

    def grasp(self, name):
        """Open, go 8 cm above the grasp point (fresh perception), descend, close, check the gripper width."""
        n, p, _ = self._pos(name, fresh=True)
        dx, dy, dz = GRASP.get(n.replace(" ", "_"), GRASP["_default"])
        self.open_gripper()
        self._move(p + np.array([dx, dy, dz + 0.08]))
        self._move(p + np.array([dx, dy, dz]), 60)
        self.guard.held_name = n
        self.close_gripper()
        self.arm.gripper(1.0, 5, on_step=self._tick)      # let the guard see an empty close
        if not self.guard.holding_now():
            raise Failure(self.guard.event("grasp_miss", n, "gripper closed on nothing", "grasp"))
        return self._log("grasp", [n], {"holding": True})

    def place_in(self, target, height=0.10):
        """Carry what is held above the target's top surface and open the gripper."""
        n, p, top = self._pos(target, fresh=n_in(target, CONTAINERS))
        dst = np.array([p[0], p[1], (top if top is not None else p[2]) + height])
        self._move(dst)
        self.guard.armed = False                       # opening on purpose is not a drop
        try:
            self.open_gripper()
        finally:
            self.guard.armed = True
            self.guard.was_holding = False
        return self._log("place_in", [n, height], {"placed": True})

    def lift(self, dz=0.1):
        return self._log("lift", [dz], self._move(self.arm.eef() + np.array([0, 0, dz]), 60))

    def vla(self, text, max_steps=150):
        t = self._allowed_text.get(_norm(text))
        if t is None:
            raise ValueError("vla text must be a trained sentence or the task sentence, copied exactly")
        self.guard.vla_track = []
        r = self.arm.vla(t, max(20, min(300, int(max_steps))), stop=self.arm.success,
                         on_step=lambda: self._tick(in_vla=True))
        return self._log("vla", [t, max_steps], r)

    def in_container(self, name, container=None) -> bool:
        """Perceived: object inside the container footprint, below its rim + 2 cm, not held."""
        n = self.resolve(name)
        c = self.resolve(container) if container else next((x for x in self.names if x in CONTAINERS), None)
        a, b = self.seen.get(n), self.seen.get(c)
        if not a or not b or a.pos is None or b.pos is None or b.top_z is None:
            return False
        if self.guard.held_name == n and self.guard.holding_now():
            return False
        dx, dy = abs(a.pos[0] - b.pos[0]), abs(a.pos[1] - b.pos[1])
        return bool(dx < 0.08 and dy < 0.10 and a.pos[2] < b.top_z + 0.02)

    def namespace(self) -> dict:
        return {k: getattr(self, k) for k in ("locate", "move_above", "move_to", "open_gripper", "close_gripper",
                                               "grasp", "place_in", "lift", "vla", "holding", "in_container")}


def n_in(name, group) -> bool:
    return any(g in _norm(name) for g in group)
