// Stage: MuJoCo (wasm) forward kinematics of recorded qpos, drawn with three.js, factory splat backdrop via Spark.
// Written 2026-12-10 for the hackathon. Playback only: no physics step, recorded qpos is shown as-is.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  WORK_TOP,
  FEED_DIST,
  makeLayout,
  buildWorkcell,
  setBelt,
  setPusher,
} from "./workcell.js";

// Tripo objects made 2026-12-10 (repo assets/objects, heights from its README). Used only by the visual swap below:
// no recorded robot run uses them.
const NEW_OBJECTS = [
  ["cola_can", 0.083],
  ["autorag_bag", 0.143],
  ["burger_bag", 0.143],
];
let newObjectsP = null;
// Visual-only swap of the task object (the water bottle) for a chosen Tripo model; motion and scoring stay the bottle's.
const SWAP_TARGET = /^water_bottle_/;
function loadNewObjects() {
  const loader = new GLTFLoader();
  return (newObjectsP ||= Promise.all(
    NEW_OBJECTS.map(([name, h]) =>
      loader.loadAsync(`objects/${name}.glb`).then((g) => {
        const m = g.scene;
        m.rotation.x = Math.PI / 2; // glTF is Y-up; this scene is Z-up
        let b = new THREE.Box3().setFromObject(m);
        m.scale.setScalar(h / (b.max.z - b.min.z));
        b = new THREE.Box3().setFromObject(m);
        const c = b.getCenter(new THREE.Vector3());
        m.position.set(-c.x, -c.y, -b.min.z);
        const holder = new THREE.Group();
        holder.name = name;
        holder.add(m);
        return holder;
      }),
    ),
  ));
}

// Near-side viewing direction from the earlier factory UI, re-framed for this workcell.
export const DEFAULT_VIEW = {
  position: [1.35, -2.0, 2.5],
  target: [0.15, -0.25, 0.9],
  fov: 40,
};
const HIDE_BODY = /^(floor|wall|living_room|wall_decoration)|table/;
const HIDE_GEOM = /^(wall|floor|living_room_vis|wall_decoration)/;

let mujocoP = null;
const sceneCache = new Map();
const bytesCache = new Map();

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}
async function getBytes(url) {
  if (!bytesCache.has(url))
    bytesCache.set(
      url,
      fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
          return r.arrayBuffer();
        })
        .then((b) => new Uint8Array(b))
        .catch((error) => {
          bytesCache.delete(url);
          throw error;
        }),
    );
  return bytesCache.get(url);
}

function meshGeometry(model, id) {
  const fa = model.mesh_faceadr[id],
    fn = model.mesh_facenum[id];
  const va = model.mesh_vertadr[id],
    na = model.mesh_normaladr[id],
    ta = model.mesh_texcoordadr[id];
  const hasUV = ta >= 0 && model.mesh_texcoordnum[id] > 0;
  const pos = new Float32Array(fn * 9),
    nor = new Float32Array(fn * 9),
    uv = hasUV ? new Float32Array(fn * 6) : null;
  for (let c = 0; c < fn * 3; c++) {
    const f = fa * 3 + c;
    const v = va + model.mesh_face[f];
    const n = na + model.mesh_facenormal[f];
    for (let k = 0; k < 3; k++) {
      pos[c * 3 + k] = model.mesh_vert[v * 3 + k];
      nor[c * 3 + k] = model.mesh_normal[n * 3 + k];
    }
    if (uv) {
      const t = ta + model.mesh_facetexcoord[f];
      uv[c * 2] = model.mesh_texcoord[t * 2];
      uv[c * 2 + 1] = model.mesh_texcoord[t * 2 + 1];
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

function primitive(type, s) {
  // mjtGeom: 0 plane, 2 sphere, 3 capsule, 4 ellipsoid, 5 cylinder, 6 box, 7 mesh
  switch (type) {
    case 2:
      return new THREE.SphereGeometry(s[0], 24, 16);
    case 3: {
      const g = new THREE.CapsuleGeometry(s[0], s[1] * 2, 8, 20);
      g.rotateX(Math.PI / 2);
      return g;
    }
    case 4: {
      const g = new THREE.SphereGeometry(1, 24, 16);
      g.scale(s[0], s[1], s[2]);
      return g;
    }
    case 5: {
      const g = new THREE.CylinderGeometry(s[0], s[0], s[1] * 2, 28);
      g.rotateX(Math.PI / 2);
      return g;
    }
    case 6:
      return new THREE.BoxGeometry(s[0] * 2, s[1] * 2, s[2] * 2);
    default:
      return null;
  }
}

// world-space bounding box of one geom, from its local AABB and current pose
function geomBox(model, data, g) {
  const a = model.geom_aabb,
    R = data.geom_xmat,
    P = data.geom_xpos,
    o = g * 9;
  const c = [a[g * 6], a[g * 6 + 1], a[g * 6 + 2]],
    h = [a[g * 6 + 3], a[g * 6 + 4], a[g * 6 + 5]];
  const lo = new THREE.Vector3(),
    hi = new THREE.Vector3();
  for (let i = 0; i < 3; i++) {
    const w =
      P[g * 3 + i] +
      R[o + i * 3] * c[0] +
      R[o + i * 3 + 1] * c[1] +
      R[o + i * 3 + 2] * c[2];
    const e =
      Math.abs(R[o + i * 3]) * h[0] +
      Math.abs(R[o + i * 3 + 1]) * h[1] +
      Math.abs(R[o + i * 3 + 2]) * h[2];
    lo.setComponent(i, w - e);
    hi.setComponent(i, w + e);
  }
  return new THREE.Box3(lo, hi);
}

// Basket dressing is authored in lifted world coordinates. Track the recorded
// rigid-body delta from that exact build pose, including when reusing a scene.
function bodyMatrix(data, body, lift) {
  const R = data.xmat,
    P = data.xpos,
    r = body * 9,
    p = body * 3;
  return new THREE.Matrix4().set(
    R[r],
    R[r + 1],
    R[r + 2],
    P[p],
    R[r + 3],
    R[r + 4],
    R[r + 5],
    P[p + 1],
    R[r + 6],
    R[r + 7],
    R[r + 8],
    P[p + 2] + lift,
    0,
    0,
    0,
    1,
  );
}

export class Stage {
  constructor(container, { onStatus = () => {} } = {}) {
    this.container = container;
    this.onStatus = onStatus;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1d2227);
    this.camera = new THREE.PerspectiveCamera(DEFAULT_VIEW.fov, 1, 0.02, 200);
    this.camera.up.set(0, 0, 1);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x404850, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(2, 1.5, 4);
    this.scene.add(sun);
    const fill = new THREE.DirectionalLight(0xcfe0ff, 0.8);
    fill.position.set(-2, -2, 2);
    this.scene.add(fill);
    this.world = new THREE.Group();
    this.scene.add(this.world);
    this.objects = [];
    this.current = null;
    this.frame = 0;
    this.view(DEFAULT_VIEW);
    new ResizeObserver(() => this.resize()).observe(container);
    this.resize();
    const loop = () => {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(loop);
    };
    loop();
  }

  resize() {
    const w = this.container.clientWidth || 1,
      h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  view(v) {
    this.camera.position.set(...v.position);
    this.controls.target.set(...v.target);
    this.camera.fov = v.fov;
    this.camera.updateProjectionMatrix();
    this.controls.update();
  }

  async loadBackdrop(base = "worlds/factory") {
    try {
      const spark = await import("@sparkjsdev/spark");
      const w = await getJSON(`${base}/world.json`);
      if (!this.sparkRenderer) {
        this.sparkRenderer = new spark.SparkRenderer({
          renderer: this.renderer,
          maxStdDev: 2.8,
        });
        this.scene.add(this.sparkRenderer);
      }
      const mesh = new spark.SplatMesh({ url: `${base}/${w.file}` });
      const m = new THREE.Matrix4().set(...w.rawToWorld.flat());
      m.premultiply(new THREE.Matrix4().makeTranslation(...w.offset));
      m.decompose(mesh.position, mesh.quaternion, mesh.scale);
      this.scene.add(mesh);
      await mesh.initialized;
      console.log(
        "[stage] backdrop ready",
        mesh.numSplats ?? mesh.packedSplats?.numSplats,
        mesh.visible,
        this.scene.children.length,
      );
      this.scene.background = new THREE.Color(0x3a3f44);
      return true;
    } catch (e) {
      console.warn("backdrop", e);
      return false;
    }
  }

  async load(rollout) {
    // Keep the large embedded WASM runtime out of the initial UI bundle.
    const mujoco = await (mujocoP ||= import("mujoco-js")
      .then(({ default: load }) => load())
      .catch((error) => {
        mujocoP = null;
        throw error;
      }));
    if (this.current?.scene === rollout.scene) {
      this.current.rollout = rollout;
      this.prepareRollout();
      this.seek(0);
      this.buildSwap();
      return;
    }
    this.onStatus("Loading scene…");
    const payload =
      sceneCache.get(rollout.scene) ||
      (await getJSON(`data/scenes/${rollout.scene}.json`));
    sceneCache.set(rollout.scene, payload);
    const dir = `/s_${rollout.scene}`;
    try {
      mujoco.FS.mkdir(dir);
      mujoco.FS.mkdir(`${dir}/assets`);
    } catch {
      /* exists */
    }
    let done = 0;
    await Promise.all(
      payload.assets.map(async (a) => {
        mujoco.FS.writeFile(`${dir}/${a.path}`, await getBytes(a.url));
        if (++done % 15 === 0)
          this.onStatus(`Loading assets ${done}/${payload.assets.length}`);
      }),
    );
    const dom = new DOMParser().parseFromString(payload.xml, "text/xml");
    const size = dom.querySelector("mujoco > size");
    if (size) {
      size.removeAttribute("njmax");
      size.removeAttribute("nconmax");
      size.setAttribute("memory", "64M");
    }
    mujoco.FS.writeFile(
      `${dir}/scene.xml`,
      new XMLSerializer().serializeToString(dom),
    );
    this.onStatus("Compiling MuJoCo model…");
    this.clear();
    const model = mujoco.MjModel.loadFromXML(`${dir}/scene.xml`);
    if (model.nq !== rollout.nq) {
      const nq = model.nq;
      model.delete();
      throw new Error(`model nq ${nq} != recording ${rollout.nq}`);
    }
    let data;
    try {
      data = new mujoco.MjData(model);
    } catch (e) {
      model.delete();
      throw e;
    }
    const texFile = new Map(),
      matTex = new Map();
    dom
      .querySelectorAll("texture")
      .forEach(
        (t) =>
          t.getAttribute("file") &&
          texFile.set(t.getAttribute("name"), t.getAttribute("file")),
      );
    dom
      .querySelectorAll("material")
      .forEach(
        (m) =>
          m.getAttribute("texture") &&
          matTex.set(m.getAttribute("name"), m.getAttribute("texture")),
      );
    const url = new Map(payload.assets.map((a) => [a.path, a.url]));
    const name = (type, id) => mujoco.mj_id2name(model, type, id) || "";
    const OBJ = mujoco.mjtObj;
    const visBodies = new Set();
    for (let g = 0; g < model.ngeom; g++)
      if (model.geom_group[g] === 1) visBodies.add(model.geom_bodyid[g]);
    const geoCache = new Map(),
      texCache = new Map(),
      loader = new THREE.TextureLoader();
    // free-body root of each body (-1 for the static scene and the robot)
    const rootOf = new Int32Array(model.nbody).fill(-1);
    for (let b = 1; b < model.nbody; b++) {
      for (let x = b; x > 0; x = model.body_parentid[x])
        if (
          model.body_jntnum[x] > 0 &&
          model.jnt_type[model.body_jntadr[x]] === 0
        ) {
          rootOf[b] = x;
          break;
        }
    }
    data.qpos.set(rollout.qpos[0]);
    mujoco.mj_forward(model, data);
    let tableTop = -Infinity,
      lowest = Infinity;
    const frame0 = new Map();
    for (let g = 0; g < model.ngeom; g++) {
      const b = model.geom_bodyid[g],
        r = rootOf[b],
        bx = geomBox(model, data, g);
      if (r >= 0) {
        if (!frame0.has(r)) frame0.set(r, new THREE.Box3());
        frame0.get(r).union(bx);
        if (!/^basket/.test(name(OBJ.mjOBJ_BODY.value, r)))
          lowest = Math.min(lowest, bx.min.z);
      }
    }
    for (let g = 0; g < model.ngeom; g++) {
      const b = model.geom_bodyid[g];
      if (rootOf[b] < 0 && /table/.test(name(OBJ.mjOBJ_BODY.value, b))) {
        const z = geomBox(model, data, g).max.z;
        if (z <= lowest + 0.03) tableTop = Math.max(tableTop, z);
      }
    }
    if (!Number.isFinite(tableTop)) tableTop = lowest;
    for (let g = 0; g < model.ngeom; g++) {
      const b = model.geom_bodyid[g],
        bname = name(OBJ.mjOBJ_BODY.value, b),
        gname = name(OBJ.mjOBJ_GEOM.value, g);
      // Replace the native wicker basket visually with bin A at its recorded bounds.
      // Its MuJoCo body remains intact for recorded poses and goal scoring.
      if (
        rootOf[b] >= 0 &&
        /^basket/.test(name(OBJ.mjOBJ_BODY.value, rootOf[b]))
      )
        continue;
      if (rootOf[b] < 0 && (HIDE_BODY.test(bname) || HIDE_GEOM.test(gname)))
        continue;
      if (model.geom_group[g] !== 1 && visBodies.has(b)) continue; // collision duplicate of a visual body
      if (model.geom_group[g] > 2) continue;
      if (model.geom_rgba[g * 4 + 3] <= 0.01) continue;
      const type = model.geom_type[g];
      let geo;
      if (type === 7) {
        const id = model.geom_dataid[g];
        if (!geoCache.has(id)) geoCache.set(id, meshGeometry(model, id));
        geo = geoCache.get(id);
      } else
        geo = primitive(
          type,
          Array.from(model.geom_size.slice(g * 3, g * 3 + 3)),
        );
      if (!geo) continue;
      const mid = model.geom_matid[g];
      const c =
        mid >= 0
          ? model.mat_rgba.slice(mid * 4, mid * 4 + 4)
          : model.geom_rgba.slice(g * 4, g * 4 + 4);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(c[0], c[1], c[2]),
        opacity: c[3],
        transparent: c[3] < 0.99,
        roughness: 0.6,
        metalness: /robot|gripper/.test(bname) ? 0.15 : 0,
        side: THREE.DoubleSide,
      });
      if (mid >= 0) {
        const f = texFile.get(matTex.get(name(OBJ.mjOBJ_MATERIAL.value, mid)));
        const u = f && url.get(f);
        if (u) {
          if (!texCache.has(u)) {
            const t = loader.load(u);
            t.colorSpace = THREE.SRGBColorSpace;
            t.flipY = false;
            t.wrapS = t.wrapT = THREE.RepeatWrapping;
            texCache.set(u, t);
          }
          mat.map = texCache.get(u);
          mat.color.set(0xffffff);
        }
      }
      const o = new THREE.Mesh(geo, mat);
      o.matrixAutoUpdate = false;
      o.userData = { g, body: bname, root: rootOf[b] };
      this.world.add(o);
      this.objects.push(o);
    }
    // lift the native scene so its table top sits at the workcell surface, then dress the cell around it
    this.world.position.z = WORK_TOP - tableTop;
    const lift = this.world.position.z,
      supply = new THREE.Box3();
    let basket = null,
      basketBody = -1;
    this.roots = new Map();
    for (const [r, bx] of frame0) {
      const nm = name(OBJ.mjOBJ_BODY.value, r),
        lb = bx.clone().translate(new THREE.Vector3(0, 0, lift));
      if (/^basket/.test(nm)) {
        basket = lb;
        basketBody = r;
      } else supply.union(lb);
      this.roots.set(r, {
        name: nm,
        basket: /^basket/.test(nm),
        off: new THREE.Vector3(),
      });
    }
    const rb = mujoco.mj_name2id(model, OBJ.mjOBJ_BODY.value, "robot0_base");
    const robot =
      rb >= 0 ? [data.xpos[rb * 3], data.xpos[rb * 3 + 1]] : [-0.6, 0];
    this.cell = buildWorkcell(makeLayout({ robot, supply, basket }));
    this.scene.add(this.cell);
    this.current = {
      scene: rollout.scene,
      model,
      data,
      mujoco,
      rollout,
      rootOf,
      basketBody,
      basketInverse:
        basketBody >= 0 ? bodyMatrix(data, basketBody, lift).invert() : null,
    };
    this.prepareRollout();
    this.seek(0);
    this.buildSwap();
    this.onStatus("");
  }

  clear() {
    // A mesh/texture/material may be shared by several geoms or workcell parts.
    const geometries = new Set(),
      materials = new Set(),
      textures = new Set();
    const collect = (o) => {
      if (o.geometry) geometries.add(o.geometry);
      for (const mat of Array.isArray(o.material)
        ? o.material
        : o.material
          ? [o.material]
          : []) {
        materials.add(mat);
        for (const value of Object.values(mat))
          if (value?.isTexture) textures.add(value);
      }
    };
    for (const o of this.objects) {
      collect(o);
      this.world.remove(o);
    }
    if (this.cell) {
      this.cell.traverse(collect);
      this.scene.remove(this.cell);
    }
    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    for (const geometry of geometries) geometry.dispose();
    this.objects = [];
    this.swaps = [];
    this.swapGroup?.clear();
    this.cell = null;
    this.roots = new Map();
    this.leftovers = 0;
    this.frame = 0;
    if (this.current) {
      this.current.data.delete();
      this.current.model.delete();
      this.current = null;
    }
  }

  seek(i) {
    const c = this.current;
    if (!c) return;
    const q = c.rollout.qpos;
    i = Math.max(0, Math.min(q.length - 1, i | 0));
    this.frame = i;
    c.data.qpos.set(q[i]);
    c.mujoco.mj_forward(c.model, c.data);
    const P = c.data.geom_xpos,
      R = c.data.geom_xmat,
      m = new THREE.Matrix4();
    for (const o of this.objects) {
      const g = o.userData.g;
      m.set(
        R[g * 9],
        R[g * 9 + 1],
        R[g * 9 + 2],
        P[g * 3],
        R[g * 9 + 3],
        R[g * 9 + 4],
        R[g * 9 + 5],
        P[g * 3 + 1],
        R[g * 9 + 6],
        R[g * 9 + 7],
        R[g * 9 + 8],
        P[g * 3 + 2],
        0,
        0,
        0,
        1,
      );
      const fx = this.roots?.get(o.userData.root);
      if (fx && (fx.off.x || fx.off.y || fx.off.z)) {
        m.elements[12] += fx.off.x;
        m.elements[13] += fx.off.y;
        m.elements[14] += fx.off.z;
      }
      o.matrix.copy(m);
      o.matrixWorldNeedsUpdate = true;
    }
    for (const w of this.swaps || []) {
      w.proxy.matrix
        .copy(bodyMatrix(c.data, w.r, this.world.position.z))
        .multiply(w.rel);
      w.proxy.matrix.elements[12] += w.fx.off.x;
      w.proxy.matrix.elements[13] += w.fx.off.y;
      w.proxy.matrix.elements[14] += w.fx.off.z;
      w.proxy.matrixWorldNeedsUpdate = true;
    }
    if (c.basketInverse && this.cell?.userData.targetBin) {
      const bin = this.cell.userData.targetBin;
      bin.matrix
        .copy(bodyMatrix(c.data, c.basketBody, this.world.position.z))
        .multiply(c.basketInverse);
      bin.matrixWorldNeedsUpdate = true;
    }
  }

  async setSwap(model) {
    this.swapModel = model;
    if (model) this.swapModels ||= await loadNewObjects();
    this.buildSwap();
  }

  // Tripo model sits on the object's frame-0 footprint, then follows that body's recorded pose
  buildSwap() {
    if (!this.swapGroup) this.scene.add((this.swapGroup = new THREE.Group()));
    this.swapGroup.clear();
    this.swaps = [];
    const c = this.current;
    if (!c) return;
    if (this.swapModel && this.swapModels) {
      const models = new Map(this.swapModels.map((m) => [m.name, m])),
        lift = this.world.position.z;
      c.data.qpos.set(c.rollout.qpos[0]);
      c.mujoco.mj_forward(c.model, c.data);
      for (const [r, fx] of this.roots) {
        if (!SWAP_TARGET.test(fx.name)) continue;
        // frame-0 footprint of this rollout (fx.box0 is from the rollout the scene was built for)
        const box = new THREE.Box3();
        for (let g = 0; g < c.model.ngeom; g++)
          if (c.rootOf[c.model.geom_bodyid[g]] === r) box.union(geomBox(c.model, c.data, g));
        box.translate(new THREE.Vector3(0, 0, lift));
        const ctr = box.getCenter(new THREE.Vector3()),
          proxy = models.get(this.swapModel).clone();
        proxy.matrixAutoUpdate = false;
        const rel = bodyMatrix(c.data, r, lift)
          .invert()
          .multiply(new THREE.Matrix4().makeTranslation(ctr.x, ctr.y, box.min.z));
        this.swaps.push({ r, fx, proxy, rel });
        this.swapGroup.add(proxy);
      }
    }
    const hidden = new Set(this.swaps.map((w) => w.r));
    for (const o of this.objects) o.visible = !hidden.has(o.userData.root);
    this.seek(this.frame);
  }

  // which objects end up outside the basket (the pusher sweeps those into B), from the last recorded frame
  prepareRollout() {
    const c = this.current,
      q = c.rollout.qpos,
      { model, data } = c;
    data.qpos.set(q[q.length - 1]);
    c.mujoco.mj_forward(model, data);
    const last = new Map();
    for (let g = 0; g < model.ngeom; g++) {
      const r = c.rootOf[model.geom_bodyid[g]];
      if (r < 0) continue;
      if (!last.has(r)) last.set(r, new THREE.Box3());
      last.get(r).union(geomBox(model, data, g));
    }
    let basket = null;
    for (const [r, fx] of this.roots) if (fx.basket) basket = last.get(r);
    for (const [r, fx] of this.roots) {
      const bx = last.get(r),
        ctr = bx.getCenter(new THREE.Vector3());
      const inBasket =
        basket &&
        ctr.x > basket.min.x - 0.02 &&
        ctr.x < basket.max.x + 0.02 &&
        ctr.y > basket.min.y - 0.02 &&
        ctr.y < basket.max.y + 0.02;
      fx.leftover = !fx.basket && !inBasket;
      fx.minX = bx.min.x;
      fx.cx = ctr.x;
      fx.off.set(0, 0, 0);
    }
    this.leftovers = [...this.roots.values()].filter((f) => f.leftover).length;
    this.fxMode = "none";
    setBelt(this.cell, 0);
    setPusher(this.cell, 0);
  }

  // feed: objects ride in from the -Y end of the belt (p 0 -> 1); robot stays at frame 0
  feed(p) {
    const e = 1 - Math.pow(1 - p, 3);
    for (const fx of this.roots.values())
      fx.off.set(0, fx.basket ? 0 : -FEED_DIST * (1 - e), 0);
    setBelt(this.cell, FEED_DIST * e);
    setPusher(this.cell, 0);
    this.seek(0);
  }

  // push: the plate sweeps +X; leftovers in front of it move with it and drop into bin B past the belt edge
  push(p) {
    const L = this.cell.userData.layout,
      plateX = setPusher(
        this.cell,
        p < 0.75 ? p / 0.75 : 1 - (p - 0.75) / 0.25,
      );
    const sweepX =
      L.pusher.park +
      0.015 +
      (L.pusher.end - L.pusher.park) * Math.min(1, p / 0.75);
    for (const fx of this.roots.values()) {
      if (!fx.leftover) {
        fx.off.set(0, 0, 0);
        continue;
      }
      const dx = Math.max(0, sweepX - fx.minX),
        over = fx.cx + dx - L.belt.x1;
      fx.off.set(
        dx,
        0,
        over > 0 ? -Math.min(WORK_TOP - L.B.z0 - 0.1, over * 4) : 0,
      );
    }
    void plateX;
    this.seek(this.current.rollout.qpos.length - 1);
  }

  rest() {
    for (const fx of this.roots?.values() || []) fx.off.set(0, 0, 0);
    if (this.cell) {
      setBelt(this.cell, 0);
      setPusher(this.cell, 0);
    }
  }

  bodyPos(name) {
    const c = this.current;
    if (!c) return null;
    const id = c.mujoco.mj_name2id(
      c.model,
      c.mujoco.mjtObj.mjOBJ_BODY.value,
      name,
    );
    if (id < 0) return null;
    return new THREE.Vector3(
      c.data.xpos[id * 3],
      c.data.xpos[id * 3 + 1],
      c.data.xpos[id * 3 + 2],
    );
  }
}
