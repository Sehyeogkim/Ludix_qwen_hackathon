"""Pinhole RGB-D geometry. Images are upright (row 0 = top). T maps camera coordinates (OpenCV axes: x right,
y down, z forward) to world coordinates."""
from dataclasses import dataclass

import numpy as np


@dataclass
class View:
    rgb: np.ndarray        # H x W x 3 uint8
    depth: np.ndarray      # H x W float32, metres along the optical axis
    K: np.ndarray          # 3 x 3 intrinsics
    T: np.ndarray          # 4 x 4 camera -> world

    @property
    def origin(self) -> np.ndarray:
        return np.asarray(self.T)[:3, 3]

    def to_world(self, u, v, z) -> np.ndarray:
        """Pixel arrays (u, v) with depth z -> N x 3 world points."""
        K = np.asarray(self.K)
        cam = np.stack([(np.asarray(u) - K[0, 2]) * z / K[0, 0], (np.asarray(v) - K[1, 2]) * z / K[1, 1], z], -1)
        R, t = np.asarray(self.T)[:3, :3], self.origin
        return cam.reshape(-1, 3) @ R.T + t

    def project(self, p) -> tuple[np.ndarray, float]:
        """World point -> ((u, v), depth)."""
        R, t = np.asarray(self.T)[:3, :3], self.origin
        c = R.T @ (np.asarray(p, float) - t)
        uvw = np.asarray(self.K) @ c
        return uvw[:2] / uvw[2], float(c[2])

    def mask_points(self, mask: np.ndarray, shrink: int = 2) -> np.ndarray:
        """World points under a boolean mask. The mask is shrunk a little first: depth at object edges mixes with
        the background. Invalid depth (<5 cm or >5 m) is dropped."""
        if shrink:
            from scipy.ndimage import binary_erosion
            inner = binary_erosion(mask, iterations=shrink)
            if inner.sum() >= 20:
                mask = inner
        v, u = np.nonzero(mask)
        z = np.asarray(self.depth)[v, u]
        keep = np.isfinite(z) & (z > 0.05) & (z < 5.0)
        return self.to_world(u[keep], v[keep], z[keep])

    def box_points(self, box) -> np.ndarray:
        """World points of every pixel inside box [x0, y0, x1, y1] (clipped to the image)."""
        H, W = np.asarray(self.depth).shape
        x0, y0, x1, y1 = [int(round(c)) for c in box]
        x0, x1 = max(0, min(x0, x1)), min(W - 1, max(x0, x1))
        y0, y1 = max(0, min(y0, y1)), min(H - 1, max(y0, y1))
        if x1 < x0 or y1 < y0:
            return np.zeros((0, 3))
        v, u = np.mgrid[y0:y1 + 1, x0:x1 + 1]
        return self.to_world(u.ravel(), v.ravel(), np.asarray(self.depth)[v, u].ravel())
