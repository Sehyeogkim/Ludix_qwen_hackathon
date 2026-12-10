"""Perception from RGB-D cameras only (no simulator ground truth).

Grounding DINO finds a box for each object name, SAM 2 turns the box into a mask, and the depth image turns the
mask into 3D points. `Perceiver` adds the rules that make the numbers usable for grasping:
front camera first and the wrist camera as fallback, a 5 cm gate on wrist hits, a view-ray correction for the
camera-facing surface, and a height correction from the table plane.

    from robomem.perception import Perceiver, View
    p = Perceiver()                       # loads the models on first use
    p.new_episode()
    seen = p.perceive({"front": View(...), "wrist": View(...)}, ["tomato sauce", "basket"], step=0)
    seen["basket"].pos, seen["basket"].top_z, seen["basket"].source
"""
from .camera import View
from .locator import Perceiver, Seen, CONTAINERS, WRIST_GATE_M

__all__ = ["View", "Perceiver", "Seen", "CONTAINERS", "WRIST_GATE_M"]
