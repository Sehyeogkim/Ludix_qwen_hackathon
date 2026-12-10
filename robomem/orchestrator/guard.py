"""Failure detection from what the robot can sense: gripper width, arm motion and the cameras (no simulator truth).

Per control step (proprioception):
  grasp_miss  gripper commanded closed and the fingers closed on nothing (width <= 1 cm) for 8 steps, nothing held before
  drop        the same, but the gripper was holding something just before
  stall       during SmolVLA, the end-effector moved less than 1.5 cm in 80 steps
From a skill result:
  blocked     a commanded move stopped short with no progress (the arm hit something)
From perception at each orchestrator call (scene check):
  knock_over  a goal object's perceived height fell below 60 % of its height at the start
  collision   a goal object moved more than 4 cm without being grasped and is not in its container
"""
import numpy as np

W_EMPTY, W_OPEN = 0.01, 0.07
EMPTY_STEPS = 8
HOLD_STEPS = 6            # width must stay in the holding band this long (closing passes through it on the way to empty)
STALL_STEPS, STALL_M = 80, 0.015


class Failure(BaseException):
    """Stops the orchestrator's code. BaseException so `except Exception` in generated code cannot swallow it."""

    def __init__(self, event: dict):
        super().__init__(event["failure_type"])
        self.event = event


class FailureGuard:
    def __init__(self, arm):
        self.arm = arm
        self.reset()

    def reset(self):
        self.held_name = None        # what we believe is in the gripper (set by grasp)
        self.was_holding = False
        self.empty_run = 0
        self.hold_run = 0
        self.vla_track = []
        self.armed = True

    def holding_now(self) -> bool:
        w = self.arm.gripper_width()
        return self.arm.grip_cmd > 0 and W_EMPTY < w < W_OPEN

    def event(self, failure_type, target=None, why="", phase=None) -> dict:
        return {"failure_type": failure_type, "target": target, "why": why, "phase": phase, "k": self.arm.steps,
                "gripper": self.gripper_word()}

    def gripper_word(self) -> str:
        w = self.arm.gripper_width()
        return "open" if w > W_OPEN else "closed_empty" if w <= W_EMPTY else "closed"

    def on_step(self, in_vla=False):
        if not self.armed:
            return
        closed = self.arm.grip_cmd > 0
        w = self.arm.gripper_width()
        if closed and w <= W_EMPTY:
            self.empty_run += 1
            if self.empty_run == EMPTY_STEPS:
                kind = "drop" if self.was_holding else "grasp_miss"
                self.hold_run = 0
                tgt = self.held_name
                self.was_holding, self.held_name = False, None
                raise Failure(self.event(kind, tgt, f"gripper closed to {w * 100:.1f} cm: nothing between the fingers",
                                         "transport" if kind == "drop" else "grasp"))
        else:
            self.empty_run = 0
            if closed and W_EMPTY < w < W_OPEN:
                self.hold_run += 1
                if self.hold_run >= HOLD_STEPS:
                    self.was_holding = True
            elif not closed:
                self.hold_run = 0
                self.was_holding = False
        if in_vla:
            self.vla_track.append(self.arm.eef().copy())
            if len(self.vla_track) > STALL_STEPS:
                self.vla_track.pop(0)
                moved = float(np.linalg.norm(self.vla_track[-1] - self.vla_track[0]))
                if moved < STALL_M:
                    self.vla_track.clear()
                    raise Failure(self.event("stall", self.held_name, f"arm moved {moved * 100:.1f} cm in {STALL_STEPS} steps",
                                             "stall"))

    def scene_flags(self, seen: dict, start: dict, held: str | None, in_container) -> list:
        """Perceived knock-over / displacement of goal objects since the start (called once per orchestrator call)."""
        out = []
        for name, s in seen.items():
            s0 = start.get(name)
            if not s0 or s.pos is None or s.stale or s0.pos is None or name == held or s0.top_z is None or s.top_z is None:
                continue
            h0, h1 = 2 * (s0.top_z - s0.pos[2]), 2 * (s.top_z - s.pos[2])
            moved = float(np.linalg.norm(np.asarray(s.pos[:2]) - np.asarray(s0.pos[:2])))
            if in_container(name):
                continue                       # lying in its container is fine (the goal only needs "in")
            if h0 > 0.05 and h1 < 0.6 * h0:
                out.append(self.event("knock_over", name, f"perceived height of {name} fell from {h0:.2f} to {h1:.2f} m", "place"))
            elif moved > 0.04:
                out.append(self.event("collision", name, f"{name} moved {moved * 100:.0f} cm without being grasped", "place"))
        return out
