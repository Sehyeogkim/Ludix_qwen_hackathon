// Factory workcell dressing (visual only, written 2026-12-10): one conveyor along +Y that ends at the robot's work zone,
// red bin A replacing the task basket visually, dark-green bin B on the +X side, and a pusher plate that sweeps the work zone into B.
// Sizes are in meters in the MuJoCo frame (x, y) with display z (the native scene is lifted so the table top is at WORK_TOP).
import * as THREE from "three";

export const WORK_TOP = 0.87;
export const FEED_DIST = 1.15;

function stripeTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#1d2226";
  g.fillRect(0, 0, 64, 256);
  g.fillStyle = "#2b3237";
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 64, 5);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function plate(text, bg, w, h) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = Math.round((256 * h) / w);
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = bg;
  g.fillRect(6, 6, c.width - 12, c.height - 12);
  g.fillStyle = "#fff";
  g.font = `bold ${Math.round(c.height * 0.7)}px sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, c.width / 2, c.height / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: t,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
}

// layout from the free bodies at frame 0: { robot:[x,y], supply:Box3, basket:Box3|null }
export function makeLayout({ robot, supply, basket }) {
  const table = {
    x0: robot[0] + 0.15,
    x1: Math.max(supply.max.x + 0.14, robot[0] + 0.83),
    y0: supply.min.y - 0.1,
    y1: supply.max.y + 0.1,
  };
  if (basket)
    table.y1 = Math.max(
      Math.min(table.y1, basket.min.y - 0.03),
      supply.max.y + 0.02,
    );
  if (table.y1 - table.y0 < 0.62) {
    const c = (table.y0 + table.y1) / 2;
    table.y0 = Math.min(table.y0, c - 0.31);
    if (!basket) table.y1 = Math.max(table.y1, c + 0.31);
  }
  const belt = { x0: table.x0, x1: table.x1, y0: table.y0 - 1.5, y1: table.y1 };
  const B = { w: 0.46, d: Math.max(0.44, table.y1 - table.y0 + 0.06), h: 0.32 };
  B.x = belt.x1 + 0.025 + B.w / 2;
  B.y = (table.y0 + table.y1) / 2;
  B.z0 = WORK_TOP - 0.43;
  const bc = basket
    ? basket.getCenter(new THREE.Vector3())
    : new THREE.Vector3((belt.x0 + belt.x1) / 2, belt.y1 + 0.25, 0);
  const A = {
    w: basket ? basket.max.x - basket.min.x : 0.3,
    d: basket ? basket.max.y - basket.min.y : 0.3,
    h: basket ? Math.max(0.08, basket.max.z - basket.min.z) : 0.15,
  };
  A.x = bc.x;
  A.y = bc.y;
  A.z0 = basket ? basket.min.z : WORK_TOP;
  const pusher = {
    park: table.x0 - 0.04,
    end: belt.x1 + 0.1,
    y0: table.y0 - 0.01,
    y1: table.y1 + 0.01,
    h: 0.085,
  };
  return { table, belt, A, B, pusher };
}

export function buildWorkcell(L) {
  const root = new THREE.Group();
  root.name = "workcell";
  const M = (color, metal = 0.1, rough = 0.6) =>
    new THREE.MeshStandardMaterial({
      color,
      metalness: metal,
      roughness: rough,
    });
  const steel = M(0xa9b5bc, 0.75, 0.32),
    dark = M(0x232b31, 0.45, 0.5),
    red = M(0xb23b35, 0, 0.7),
    green = M(0x41584c, 0, 0.72),
    yellow = M(0xedbc39, 0.2, 0.55);
  const box = (sx, sy, sz, x, y, z, mat, parent = root) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const legs = (x0, x1, y0, y1, top) => {
    for (const x of [x0 + 0.04, x1 - 0.04])
      for (const y of [y0 + 0.04, y1 - 0.04])
        box(0.04, 0.04, top, x, y, top / 2, dark);
  };
  const { belt: b, A, B, pusher: P } = L;
  const bw = b.x1 - b.x0,
    bl = b.y1 - b.y0,
    cx = (b.x0 + b.x1) / 2,
    cy = (b.y0 + b.y1) / 2;
  // conveyor: frame, moving belt surface, side rails, legs
  box(bw + 0.06, bl + 0.03, 0.08, cx, cy, WORK_TOP - 0.048, steel);
  const tex = stripeTexture();
  tex.repeat.set(1, bl / 0.25);
  const beltMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.85,
    metalness: 0.05,
  });
  box(bw, bl, 0.008, cx, cy, WORK_TOP - 0.004, beltMat);
  box(0.02, bl - 0.6, 0.05, b.x0 - 0.02, cy - 0.3, WORK_TOP + 0.02, steel); // rail on the -X side of the infeed only
  for (let y = b.y0 + 0.05; y < b.y1; y += 0.5)
    legs(
      b.x0 - 0.03,
      b.x1 + 0.03,
      y,
      Math.min(b.y1 + 0.015, y + 0.5),
      WORK_TOP - 0.08,
    );
  // yellow hazard strip on the work-zone edge
  box(bw, 0.02, 0.004, cx, L.table.y0 - 0.02, WORK_TOP + 0.001, yellow);
  // Bin A is the small target basket itself: no wicker basket or extra red tray.
  const a = new THREE.Group();
  a.name = "target-bin-A";
  a.matrixAutoUpdate = false;
  root.add(a);
  box(A.w, A.d, 0.008, A.x, A.y, A.z0 + 0.004, red, a);
  for (const s of [-1, 1]) {
    box(
      A.w,
      0.008,
      A.h,
      A.x,
      A.y + (s * (A.d - 0.008)) / 2,
      A.z0 + A.h / 2,
      red,
      a,
    );
    box(
      0.008,
      A.d,
      A.h,
      A.x + (s * (A.w - 0.008)) / 2,
      A.y,
      A.z0 + A.h / 2,
      red,
      a,
    );
  }
  legs(
    A.x - A.w / 2,
    A.x + A.w / 2,
    A.y - A.d / 2,
    A.y + A.d / 2,
    A.z0 - 0.012,
  );
  const pa = plate(
    "A",
    "#b23b35",
    Math.min(0.1, A.d * 0.55),
    Math.min(0.065, A.h * 0.65),
  );
  pa.position.set(A.x + A.w / 2 + 0.002, A.y, A.z0 + A.h / 2);
  pa.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  a.add(pa);
  const paFront = plate(
    "A",
    "#b23b35",
    Math.min(0.1, A.w * 0.55),
    Math.min(0.065, A.h * 0.65),
  );
  paFront.position.set(A.x, A.y - A.d / 2 - 0.002, A.z0 + A.h / 2);
  paFront.rotation.x = Math.PI / 2;
  a.add(paFront);
  // bin B (dark green, below the belt edge on +X)
  box(B.w, B.d, 0.02, B.x, B.y, B.z0 + 0.01, green);
  for (const s of [-1, 1]) {
    box(B.w, 0.02, B.h, B.x, B.y + (s * B.d) / 2, B.z0 + B.h / 2, green);
    box(0.02, B.d, B.h, B.x + (s * B.w) / 2, B.y, B.z0 + B.h / 2, green);
  }
  legs(B.x - B.w / 2, B.x + B.w / 2, B.y - B.d / 2, B.y + B.d / 2, B.z0);
  const pb = plate("B", "#41584c", 0.16, 0.1);
  pb.position.set(B.x + B.w / 2 + 0.012, B.y, B.z0 + B.h * 0.6);
  pb.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  root.add(pb);
  // pusher: plate spanning the work zone in Y, guided along X
  const pusher = new THREE.Group();
  root.add(pusher);
  box(
    0.03,
    P.y1 - P.y0,
    P.h,
    0,
    (P.y0 + P.y1) / 2,
    WORK_TOP + P.h / 2 + 0.002,
    yellow,
    pusher,
  );
  box(
    0.4,
    0.035,
    0.035,
    -0.2,
    (P.y0 + P.y1) / 2,
    WORK_TOP + P.h / 2 + 0.002,
    steel,
    pusher,
  );
  pusher.position.x = P.park;
  root.userData = { tex, pusher, targetBin: a, layout: L };
  return root;
}

export function setBelt(root, travel) {
  root.userData.tex.offset.y = -travel / 0.25;
}
export function setPusher(root, p) {
  const P = root.userData.layout.pusher;
  root.userData.pusher.position.x = P.park + (P.end - P.park) * p;
  return root.userData.pusher.position.x + 0.015;
}
