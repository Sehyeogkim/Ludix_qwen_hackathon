"""Object positions from detections, with the corrections that grasping needs.

Per object and call:
 1. front camera: box -> SAM mask -> depth points. xy = median, top_z = 97th percentile of z.
 2. view-ray correction: the points lie on the surface facing the camera, so the centre is pushed back along the
    horizontal camera ray by half the visible width.
 3. table plane: the lowest depth strip just under any front box (z between 0.3 and 0.6 m) is taken as the table.
    For small objects (not containers) the mask median z is biased upward by the visible top face, so
    z = (top_z + table_z) / 2.
 4. wrist fallback for objects the front camera missed. A wrist hit farther than 5 cm from the last front estimate
    is rejected and the front estimate is kept (marked stale). A wrong wrist hit was the main cause of reaching
    for the wrong place when the gripper hid the object.
 5. still missing: the last position seen this episode (stale, with its age in steps).
"""
from dataclasses import dataclass, field

import numpy as np

from .camera import View
from .detector import CANS, Detector

CONTAINERS = {"basket", "plate", "tray", "bowl"}
WRIST_GATE_M = 0.05
TABLE_Z_RANGE = (0.3, 0.6)


@dataclass
class Seen:
    name: str
    found: bool = False            # detected in this call
    pos: list | None = None        # world xyz (m), object centre
    top_z: float | None = None
    source: str | None = None      # front | wrist | front_kept | last_seen | None
    score: float | None = None
    box: list | None = None
    stale: bool = False            # an older estimate: fine as a motion target, not as evidence for failure checks
    age_steps: int | None = None
    note: dict = field(default_factory=dict)

    def as_dict(self):
        r = lambda x: None if x is None else round(float(x), 4)
        return {"name": self.name, "found": self.found, "pos": None if self.pos is None else [r(c) for c in self.pos],
                "top_z": r(self.top_z), "source": self.source, "score": r(self.score), "stale": self.stale,
                "age_steps": self.age_steps, **({"note": self.note} if self.note else {})}


class Perceiver:
    def __init__(self, detector: Detector | None = None, use_wrist: bool = True, wrist_gate_m: float = WRIST_GATE_M):
        self.det = detector or Detector()
        self.use_wrist = use_wrist
        self.wrist_gate_m = wrist_gate_m
        self.new_episode()

    def new_episode(self):
        self.table_z = None
        self.front = {}        # name -> (Seen, step): last front estimate
        self.last = {}         # name -> (Seen, step): last estimate from any source
        self.log = []

    # ---------------------------------------------------------------- one view
    def _measure(self, view: View, d, name, source) -> Seen | None:
        mask = self.det.mask(view.rgb, d.box)
        pts = view.mask_points(mask)
        if len(pts) < 10:
            return None
        xy = np.median(pts[:, :2], 0)
        z = float(np.median(pts[:, 2]))
        top = float(np.percentile(pts[:, 2], 97))
        s = Seen(name, True, [float(xy[0]), float(xy[1]), z], top, source, d.score, [round(c, 1) for c in d.box])
        if source == "front":
            # 2. push back from the camera-facing surface
            cam = view.origin
            dist = float(np.linalg.norm(np.asarray(s.pos) - cam))
            half_w = (d.box[2] - d.box[0]) * dist / float(np.asarray(view.K)[0, 0]) / 2
            ray = xy - cam[:2]
            ray = ray / (np.linalg.norm(ray) + 1e-9)
            s.note["raw_pos"] = [round(c, 4) for c in s.pos]
            s.pos = [float(xy[0] + ray[0] * half_w), float(xy[1] + ray[1] * half_w), z]
            # 3a. table plane from the strip just under the box
            x0, y0, x1, y1 = d.box
            w = x1 - x0
            strip = view.box_points([x0 - 0.3 * w, y1 + 2, x1 + 0.3 * w, y1 + 10])
            if len(strip):
                tz = float(np.median(strip[:, 2]))
                if TABLE_Z_RANGE[0] < tz < TABLE_Z_RANGE[1]:
                    self.table_z = tz if self.table_z is None else min(self.table_z, tz)
        return s

    def _wrist(self, wrist: View, missing, gripper_closed, out) -> dict:
        """Measurements from the wrist camera for names the front camera missed."""
        found = {}
        cans = [n for n in missing if " ".join(n.lower().split()) in CANS]
        for n, d in self.det.find(wrist.rgb, [n for n in missing if n not in cans or gripper_closed],
                                  held=gripper_closed).items():
            if d is not None:
                s = self._measure(wrist, d, n, "wrist")
                if s:
                    found[n] = s
        if cans and not gripper_closed:
            # Seen from above, the two cans look alike (round lids). Name them by exclusion: drop boxes that sit
            # within the gate distance of another object located this call or earlier, keep the best remaining.
            known = [np.asarray(x.pos) for k, x in out.items() if x.found and x.pos is not None]
            known += [np.asarray(x.pos) for k, (x, _) in self.last.items() if k not in cans]
            boxes = self.det.can_boxes(wrist.rgb)
            used = []
            for n in cans:
                for d in boxes:
                    if any(d is u for u in used):
                        continue
                    s = self._measure(wrist, d, n, "wrist")
                    if s is None or any(np.linalg.norm(np.asarray(s.pos) - k) < self.wrist_gate_m for k in known):
                        continue
                    s.note["named_by"] = "exclusion"
                    found[n] = s
                    used.append(d)
                    known.append(np.asarray(s.pos))
                    break
        return found

    def _height_fix(self, s: Seen):
        # 3b. small object standing on the table: centre halfway between its top and the table (front: the mask median
        # is biased up by the visible top face; wrist: the camera looks down and sees only the top)
        if (s.source in ("front", "wrist") and s.name not in CONTAINERS and self.table_z is not None
                and s.top_z - self.table_z < 0.25 and s.pos[2] - self.table_z < 0.15):
            s.note["z_before_fix"] = round(s.pos[2], 4)
            s.pos[2] = (s.top_z + self.table_z) / 2

    # ---------------------------------------------------------------- public
    def perceive(self, views: dict, names: list, step: int = 0, gripper_closed: bool = False) -> dict:
        """views: {"front": View, "wrist": View (optional)}. gripper_closed: from proprioception; the wrist image then
        shows the held object between the fingers. Returns {name: Seen}."""
        out = {n: Seen(n) for n in names}
        front = views["front"]
        for n, d in self.det.find(front.rgb, names).items():
            if d is not None:
                s = self._measure(front, d, n, "front")
                if s:
                    out[n] = s
        for s in out.values():
            if s.found:
                self._height_fix(s)
                self.front[s.name] = (s, step)

        missing = [n for n in names if not out[n].found]
        if missing and self.use_wrist and views.get("wrist") is not None:
            wrist = views["wrist"]
            for n, s in self._wrist(wrist, missing, gripper_closed, out).items():
                if not gripper_closed:
                    self._height_fix(s)
                if n in self.front:
                    ref, ref_step = self.front[n]
                    gap = float(np.linalg.norm(np.asarray(s.pos) - np.asarray(ref.pos)))
                    if gap > self.wrist_gate_m:
                        s = Seen(n, False, list(ref.pos), ref.top_z, "front_kept", ref.score, ref.box, True,
                                 step - ref_step, {"rejected_wrist": {"pos": [round(c, 4) for c in s.pos], "gap_m": round(gap, 4)}})
                    else:
                        s.note["gap_to_front_m"] = round(gap, 4)
                out[n] = s

        for n in names:
            s = out[n]
            if s.pos is None and n in self.last:
                ref, ref_step = self.last[n]
                out[n] = Seen(n, False, list(ref.pos), ref.top_z, "last_seen", ref.score, ref.box, True, step - ref_step)
            elif s.pos is not None and not s.stale:
                self.last[n] = (s, step)
            self.log.append({"step": step, **out[n].as_dict()})
        return out

    def locate(self, views: dict, name: str, eef=None, step: int = 0, gripper_closed: bool = False) -> dict:
        s = self.perceive(views, [name], step, gripper_closed)[name]
        if s.pos is None:
            return {"ok": False, "name": name, "error": "not seen by the front or wrist camera"}
        d = s.as_dict()
        if eef is not None:
            d["rel_to_gripper"] = [round(float(a - b), 4) for a, b in zip(s.pos, eef)]
        return {"ok": True, **d}
