"""RGB-D views from a robosuite/LIBERO MuJoCo sim, in the form perception expects (upright images, metric depth,
K, camera->world T with OpenCV axes). This is the information a calibrated real RGB-D camera would give."""
import numpy as np

from robomem.perception.camera import View

CAMERAS = {"front": "agentview", "wrist": "robot0_eye_in_hand"}


def intrinsics(sim, cam: str, H: int, W: int) -> np.ndarray:
    cid = sim.model.camera_name2id(cam)
    f = 0.5 * H / np.tan(np.deg2rad(sim.model.cam_fovy[cid]) / 2)
    return np.array([[f, 0, W / 2], [0, f, H / 2], [0, 0, 1.0]])


def extrinsics(sim, cam: str) -> np.ndarray:
    """MuJoCo cameras look down their -z with y up; flip y and z to get OpenCV axes."""
    cid = sim.model.camera_name2id(cam)
    T = np.eye(4)
    T[:3, :3] = np.asarray(sim.data.cam_xmat[cid]).reshape(3, 3) @ np.diag([1.0, -1.0, -1.0])
    T[:3, 3] = sim.data.cam_xpos[cid]
    return T


def render_view(sim, cam: str, H: int = 360, W: int = 360) -> View:
    rgb, d = sim.render(width=W, height=H, camera_name=cam, depth=True)
    ext = sim.model.stat.extent
    near, far = sim.model.vis.map.znear * ext, sim.model.vis.map.zfar * ext
    depth = near / (1.0 - d * (1.0 - near / far))            # OpenGL z-buffer -> metres
    return View(np.ascontiguousarray(rgb[::-1]), np.ascontiguousarray(depth[::-1]).astype(np.float32),
                intrinsics(sim, cam, H, W), extrinsics(sim, cam))


def views(sim, which=("front", "wrist"), H: int = 360, W: int = 360) -> dict:
    return {k: render_view(sim, CAMERAS[k], H, W) for k in which}
