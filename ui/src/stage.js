// Stage: MuJoCo (wasm) forward kinematics of recorded qpos, drawn with three.js, factory splat backdrop via Spark.
// Written 2026-12-10 for the hackathon. Playback only: no physics step, recorded qpos is shown as-is.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import loadMujoco from "mujoco-js";

export const DEFAULT_VIEW = { position: [1.45, 0.95, 1.2], target: [-0.12, 0.02, 0.5], fov: 42 };
const HIDE_BODY = /^(floor|wall|living_room$|living_room_vis|wall_decoration)/;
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
  if (!bytesCache.has(url)) bytesCache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`); return r.arrayBuffer(); }).then((b) => new Uint8Array(b)));
  return bytesCache.get(url);
}

function meshGeometry(model, id) {
  const fa = model.mesh_faceadr[id], fn = model.mesh_facenum[id];
  const va = model.mesh_vertadr[id], na = model.mesh_normaladr[id], ta = model.mesh_texcoordadr[id];
  const hasUV = ta >= 0 && model.mesh_texcoordnum[id] > 0;
  const pos = new Float32Array(fn * 9), nor = new Float32Array(fn * 9), uv = hasUV ? new Float32Array(fn * 6) : null;
  for (let c = 0; c < fn * 3; c++) {
    const f = fa * 3 + c;
    const v = va + model.mesh_face[f];
    const n = na + model.mesh_facenormal[f];
    for (let k = 0; k < 3; k++) { pos[c * 3 + k] = model.mesh_vert[v * 3 + k]; nor[c * 3 + k] = model.mesh_normal[n * 3 + k]; }
    if (uv) { const t = ta + model.mesh_facetexcoord[f]; uv[c * 2] = model.mesh_texcoord[t * 2]; uv[c * 2 + 1] = model.mesh_texcoord[t * 2 + 1]; }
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
    case 2: return new THREE.SphereGeometry(s[0], 24, 16);
    case 3: { const g = new THREE.CapsuleGeometry(s[0], s[1] * 2, 8, 20); g.rotateX(Math.PI / 2); return g; }
    case 4: { const g = new THREE.SphereGeometry(1, 24, 16); g.scale(s[0], s[1], s[2]); return g; }
    case 5: { const g = new THREE.CylinderGeometry(s[0], s[0], s[1] * 2, 28); g.rotateX(Math.PI / 2); return g; }
    case 6: return new THREE.BoxGeometry(s[0] * 2, s[1] * 2, s[2] * 2);
    default: return null;
  }
}

export class Stage {
  constructor(container, { onStatus = () => {} } = {}) {
    this.container = container;
    this.onStatus = onStatus;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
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
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(2, 1.5, 4); this.scene.add(sun);
    const fill = new THREE.DirectionalLight(0xcfe0ff, 0.8); fill.position.set(-2, -2, 2); this.scene.add(fill);
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.objects = []; this.current = null; this.frame = 0;
    this.view(DEFAULT_VIEW);
    new ResizeObserver(() => this.resize()).observe(container);
    this.resize();
    const loop = () => { this.controls.update(); this.renderer.render(this.scene, this.camera); requestAnimationFrame(loop); };
    loop();
  }

  resize() {
    const w = this.container.clientWidth || 1, h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  view(v) {
    this.camera.position.set(...v.position); this.controls.target.set(...v.target);
    this.camera.fov = v.fov; this.camera.updateProjectionMatrix(); this.controls.update();
  }

  async loadBackdrop(base = "worlds/factory") {
    try {
      const spark = await import("@sparkjsdev/spark");
      const w = await getJSON(`${base}/world.json`);
      if (!this.sparkRenderer) { this.sparkRenderer = new spark.SparkRenderer({ renderer: this.renderer, maxStdDev: 2.8 }); this.scene.add(this.sparkRenderer); }
      const mesh = new spark.SplatMesh({ url: `${base}/${w.file}` });
      const m = new THREE.Matrix4().set(...w.rawToWorld.flat());
      m.premultiply(new THREE.Matrix4().makeTranslation(...w.offset));
      m.decompose(mesh.position, mesh.quaternion, mesh.scale);
      this.scene.add(mesh);
      await mesh.initialized;
      console.log("[stage] backdrop ready", mesh.numSplats ?? mesh.packedSplats?.numSplats, mesh.visible, this.scene.children.length);
      this.scene.background = new THREE.Color(0x3a3f44);
      return true;
    } catch (e) { console.warn("backdrop", e); return false; }
  }

  async load(rollout) {
    const mujoco = await (mujocoP ||= loadMujoco());
    if (this.current?.scene === rollout.scene) { this.current.rollout = rollout; this.seek(0); return; }
    this.onStatus("Loading scene…");
    const payload = sceneCache.get(rollout.scene) || await getJSON(`data/scenes/${rollout.scene}.json`);
    sceneCache.set(rollout.scene, payload);
    const dir = `/s_${rollout.scene}`;
    try { mujoco.FS.mkdir(dir); mujoco.FS.mkdir(`${dir}/assets`); } catch { /* exists */ }
    let done = 0;
    await Promise.all(payload.assets.map(async (a) => {
      mujoco.FS.writeFile(`${dir}/${a.path}`, await getBytes(a.url));
      if (++done % 15 === 0) this.onStatus(`Loading assets ${done}/${payload.assets.length}`);
    }));
    const dom = new DOMParser().parseFromString(payload.xml, "text/xml");
    const size = dom.querySelector("mujoco > size");
    if (size) { size.removeAttribute("njmax"); size.removeAttribute("nconmax"); size.setAttribute("memory", "64M"); }
    mujoco.FS.writeFile(`${dir}/scene.xml`, new XMLSerializer().serializeToString(dom));
    this.onStatus("Compiling MuJoCo model…");
    this.clear();
    const model = mujoco.MjModel.loadFromXML(`${dir}/scene.xml`);
    if (model.nq !== rollout.nq) throw new Error(`model nq ${model.nq} != recording ${rollout.nq}`);
    const data = new mujoco.MjData(model);
    const texFile = new Map(), matTex = new Map();
    dom.querySelectorAll("texture").forEach((t) => t.getAttribute("file") && texFile.set(t.getAttribute("name"), t.getAttribute("file")));
    dom.querySelectorAll("material").forEach((m) => m.getAttribute("texture") && matTex.set(m.getAttribute("name"), m.getAttribute("texture")));
    const url = new Map(payload.assets.map((a) => [a.path, a.url]));
    const name = (type, id) => mujoco.mj_id2name(model, type, id) || "";
    const OBJ = mujoco.mjtObj;
    const visBodies = new Set();
    for (let g = 0; g < model.ngeom; g++) if (model.geom_group[g] === 1) visBodies.add(model.geom_bodyid[g]);
    const geoCache = new Map(), texCache = new Map(), loader = new THREE.TextureLoader();
    this.bodyOf = new Map();
    for (let g = 0; g < model.ngeom; g++) {
      const b = model.geom_bodyid[g], bname = name(OBJ.mjOBJ_BODY.value, b), gname = name(OBJ.mjOBJ_GEOM.value, g);
      if (HIDE_BODY.test(bname) || HIDE_GEOM.test(gname)) continue;
      if (model.geom_group[g] !== 1 && visBodies.has(b)) continue;      // collision duplicate of a visual body
      if (model.geom_group[g] > 2) continue;
      if (model.geom_rgba[g * 4 + 3] <= 0.01) continue;
      const type = model.geom_type[g];
      let geo;
      if (type === 7) { const id = model.geom_dataid[g]; if (!geoCache.has(id)) geoCache.set(id, meshGeometry(model, id)); geo = geoCache.get(id); }
      else geo = primitive(type, Array.from(model.geom_size.slice(g * 3, g * 3 + 3)));
      if (!geo) continue;
      const mid = model.geom_matid[g];
      const c = mid >= 0 ? model.mat_rgba.slice(mid * 4, mid * 4 + 4) : model.geom_rgba.slice(g * 4, g * 4 + 4);
      const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(c[0], c[1], c[2]), opacity: c[3], transparent: c[3] < 0.99,
        roughness: 0.6, metalness: /robot|gripper/.test(bname) ? 0.15 : 0, side: THREE.DoubleSide });
      if (mid >= 0) {
        const f = texFile.get(matTex.get(name(OBJ.mjOBJ_MATERIAL.value, mid)));
        const u = f && url.get(f);
        if (u) {
          if (!texCache.has(u)) { const t = loader.load(u); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; texCache.set(u, t); }
          mat.map = texCache.get(u); mat.color.set(0xffffff);
        }
      }
      const o = new THREE.Mesh(geo, mat); o.matrixAutoUpdate = false; o.userData = { g, body: bname };
      this.world.add(o); this.objects.push(o);
    }
    this.current = { scene: rollout.scene, model, data, mujoco, rollout };
    this.seek(0);
    this.onStatus("");
  }

  clear() {
    for (const o of this.objects) { this.world.remove(o); o.material.dispose(); }
    this.objects = [];
    if (this.current) { this.current.data.delete(); this.current.model.delete(); this.current = null; }
  }

  seek(i) {
    const c = this.current; if (!c) return;
    const q = c.rollout.qpos; i = Math.max(0, Math.min(q.length - 1, i | 0)); this.frame = i;
    c.data.qpos.set(q[i]);
    c.mujoco.mj_forward(c.model, c.data);
    const P = c.data.geom_xpos, R = c.data.geom_xmat, m = new THREE.Matrix4();
    for (const o of this.objects) {
      const g = o.userData.g;
      m.set(R[g * 9], R[g * 9 + 1], R[g * 9 + 2], P[g * 3], R[g * 9 + 3], R[g * 9 + 4], R[g * 9 + 5], P[g * 3 + 1],
        R[g * 9 + 6], R[g * 9 + 7], R[g * 9 + 8], P[g * 3 + 2], 0, 0, 0, 1);
      o.matrix.copy(m); o.matrixWorldNeedsUpdate = true;
    }
  }

  bodyPos(name) {
    const c = this.current; if (!c) return null;
    const id = c.mujoco.mj_name2id(c.model, c.mujoco.mjtObj.mjOBJ_BODY.value, name); if (id < 0) return null;
    return new THREE.Vector3(c.data.xpos[id * 3], c.data.xpos[id * 3 + 1], c.data.xpos[id * 3 + 2]);
  }
}
