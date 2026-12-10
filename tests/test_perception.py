import numpy as np

from robomem.perception import Perceiver, View
from robomem.perception.detector import Detection


def look_down_view(H=100, W=100, f=100.0, height=1.0, depth_fn=None):
    """Camera at (0, 0, height) looking straight down; world x = image u, world y = -image v."""
    K = np.array([[f, 0, W / 2], [0, f, H / 2], [0, 0, 1.0]])
    T = np.eye(4)
    T[:3, :3] = np.diag([1.0, -1.0, -1.0])
    T[:3, 3] = [0, 0, height]
    depth = np.full((H, W), height, np.float32) if depth_fn is None else depth_fn(H, W)
    return View(np.zeros((H, W, 3), np.uint8), depth, K, T)


def test_project_roundtrip():
    v = look_down_view()
    p = np.array([0.1, -0.2, 0.3])
    (u, w), z = v.project(p)
    assert abs(z - 0.7) < 1e-9
    assert np.allclose(v.to_world([u], [w], np.array([z]))[0], p)


def test_mask_points_on_table():
    v = look_down_view()
    mask = np.zeros((100, 100), bool)
    mask[40:60, 40:60] = True
    pts = v.mask_points(mask)
    assert len(pts) > 100 and np.allclose(pts[:, 2], 0.0)
    assert np.allclose(np.median(pts[:, :2], 0), [0, 0], atol=0.01)


class FakeDetector:
    """Returns fixed boxes per view; the mask is the box."""
    def __init__(self, front, wrist):
        self.front, self.wrist = front, wrist

    def find(self, rgb, names, held=False):
        table = self.front if rgb is FRONT_RGB else self.wrist
        return {n: table.get(n) for n in names}

    def can_boxes(self, rgb, top_view=True):
        return []

    def mask(self, rgb, box):
        m = np.zeros(rgb.shape[:2], bool)
        x0, y0, x1, y1 = [int(c) for c in box]
        m[y0:y1, x0:x1] = True
        return m


FRONT_RGB = np.zeros((100, 100, 3), np.uint8)



def test_wrist_gate_rejects_far_hit_and_keeps_front():
    front = look_down_view(); front.rgb = FRONT_RGB
    wrist = look_down_view()
    box = [49, 45, 51, 55]          # 2 px wide: the view-ray push is only 1 cm
    det = FakeDetector({"basket": Detection(box, 0.9, "basket")}, {})
    p = Perceiver(det)
    first = p.perceive({"front": front, "wrist": wrist}, ["basket"], step=0)["basket"]
    assert first.source == "front"
    # front now misses; the wrist sees it 20 px = 20 cm away -> rejected, front estimate kept
    det.front, det.wrist = {}, {"basket": Detection([69, 45, 71, 55], 0.9, "basket")}
    s = p.perceive({"front": front, "wrist": wrist}, ["basket"], step=10)["basket"]
    assert s.source == "front_kept" and s.stale and s.age_steps == 10
    assert np.allclose(s.pos, first.pos) and s.note["rejected_wrist"]["gap_m"] > 0.05
    # a near wrist hit (2 cm) is accepted
    det.wrist = {"basket": Detection([51, 45, 53, 55], 0.9, "basket")}
    s = p.perceive({"front": front, "wrist": wrist}, ["basket"], step=20)["basket"]
    assert s.source == "wrist" and s.note["gap_to_front_m"] < 0.05


def test_last_seen_when_nothing_detects():
    front = look_down_view(); front.rgb = FRONT_RGB
    det = FakeDetector({"basket": Detection([45, 45, 55, 55], 0.9, "basket")}, {})
    p = Perceiver(det)
    p.perceive({"front": front}, ["basket"], step=0)
    det.front = {}
    s = p.perceive({"front": front}, ["basket"], step=5)["basket"]
    assert s.source == "last_seen" and s.stale and not s.found and s.age_steps == 5


def test_box_points_outside_image_is_empty():
    v = look_down_view()                                   # 100 x 100
    assert v.box_points([40, 102, 60, 110]).shape == (0, 3)   # table band fully below the image
    assert v.box_points([40, 95, 60, 110]).shape == (5 * 21, 3)  # partly below: clipped to rows 95-99
    assert v.box_points([-30, 10, -5, 20]).shape == (0, 3)    # left of the image
    assert v.box_points([120, 10, 140, 20]).shape == (0, 3)   # right of the image
    assert v.box_points([60, 20, 40, 10]).shape == (11 * 21, 3)  # reversed corners are ordered


def test_perceive_box_at_bottom_edge():
    front = look_down_view(); front.rgb = FRONT_RGB
    det = FakeDetector({"tomato sauce": Detection([45, 90, 55, 100], 0.9, "can")}, {})
    s = Perceiver(det).perceive({"front": front}, ["tomato sauce"], step=0)["tomato sauce"]
    assert s.found and s.pos is not None                   # no error; the table band is simply empty
