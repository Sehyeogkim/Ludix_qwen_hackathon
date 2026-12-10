"""Shrink exported assets for a static deploy (written 2026-12-10). Display-only changes:
- robot visual meshes (robot0_link*_vis*.obj, untextured) -> binary STL (same triangles)
- meshes/textures the factory stage hides (living room walls, wall decoration) -> tiny placeholders
- remaining PNG textures -> at most 1024 px
Rewrites public/data/scenes/*.json to the new files and deletes unreferenced assets. qpos layout is unchanged."""
import hashlib, io, json, re, struct
from pathlib import Path
import numpy as np
from PIL import Image

D = Path(__file__).resolve().parents[1] / "public" / "data"
A = D / "assets"
HIDE_MESH = {"living_room_vis.msh", "wall_decoration_vis.msh"}
HIDE_TEX = {"living_room_wall_unit.png", "light-gray-plaster.png", "wall_decoration_texture.png"}


def put(data: bytes, ext: str) -> str:
    n = hashlib.sha256(data).hexdigest()[:16] + ext
    (A / n).write_bytes(data)
    return n


def obj_to_stl(p: Path) -> bytes:
    V, F = [], []
    for line in p.read_text(errors="ignore").splitlines():
        if line.startswith("v "):
            V.append([float(x) for x in line.split()[1:4]])
        elif line.startswith("f "):
            idx = [int(t.split("/")[0]) for t in line.split()[1:]]
            idx = [i - 1 if i > 0 else len(V) + i for i in idx]
            for k in range(1, len(idx) - 1):
                F.append((idx[0], idx[k], idx[k + 1]))
    V = np.asarray(V, np.float32); F = np.asarray(F, np.int64)
    tri = V[F]; n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    rec = np.zeros(len(F), dtype=[("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")])
    rec["n"] = n; rec["v"] = tri
    return b"\0" * 80 + struct.pack("<I", len(F)) + rec.tobytes()


def tiny_stl() -> bytes:
    tri = np.array([[[0, 0, 0], [0.001, 0, 0], [0, 0.001, 0]], [[0, 0, 0], [0, 0, 0.001], [0.001, 0, 0]],
                    [[0, 0, 0], [0, 0.001, 0], [0, 0, 0.001]], [[0.001, 0, 0], [0, 0, 0.001], [0, 0.001, 0]]], np.float32)
    rec = np.zeros(4, dtype=[("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")]); rec["v"] = tri
    return b"\0" * 80 + struct.pack("<I", 4) + rec.tobytes()


def png(p: Path, size) -> bytes:
    im = Image.open(p)
    im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
    if size:
        im = im.resize((size, size))
    else:
        im.thumbnail((1024, 1024))
    b = io.BytesIO(); im.save(b, "PNG", optimize=True); return b.getvalue()


def main():
    used, memo = set(), {}
    for sp in sorted((D / "scenes").glob("*.json")):
        s = json.loads(sp.read_text()); xml = s["xml"]; new_assets = []
        for a in s["assets"]:
            old = a["path"].split("/")[-1]; orig = a.get("orig", ""); p = A / old
            if old not in memo:
                if orig in HIDE_MESH:
                    memo[old] = put(tiny_stl(), ".stl")
                elif orig in HIDE_TEX:
                    memo[old] = put(png(p, 4), ".png")
                elif p.suffix == ".obj" and re.match(r"link\d_vis", orig):
                    memo[old] = put(obj_to_stl(p), ".stl")
                elif p.suffix == ".png":
                    memo[old] = put(png(p, None), ".png")
                else:
                    memo[old] = old
            n = memo[old]
            xml = xml.replace(f'file="assets/{old}"', f'file="assets/{n}"')
            new_assets.append({"path": f"assets/{n}", "url": f"data/assets/{n}", "orig": orig})
            used.add(n)
        s["xml"] = xml
        s["assets"] = list({a["path"]: a for a in new_assets}.values())
        sp.write_text(json.dumps(s))
    for f in A.iterdir():
        if f.name not in used:
            f.unlink()
    print("assets", len(used), "MB", round(sum((A / n).stat().st_size for n in used) / 1e6, 1))


if __name__ == "__main__":
    main()
