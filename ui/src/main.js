// RoboMem demo UI (written 2026-12-10). Three steps over recorded runs: Library -> Recover -> Generalize.
import { Stage, DEFAULT_VIEW } from "./stage.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pct = (a, b) => `${Math.round((100 * a) / Math.max(1, b))}%`;

const state = { step: "recover", results: null, rollout: null, playing: false, job: 10, cond: "D", bottle: "bottle_D__D_j003_i19", lib: null };
const stage = new Stage($("#stage"), { onStatus: (s) => { $("#status").textContent = s; $("#status").hidden = !s; } });
stage.loadBackdrop();

const rolloutCache = new Map();
async function getRollout(path) {
  if (!rolloutCache.has(path)) rolloutCache.set(path, fetch(path).then((r) => r.json()));
  return rolloutCache.get(path);
}

// ------------------------------------------------------------------ playback
// Every playback: belt feed (3 s) -> recorded rollout -> pusher sweeps leftovers into B (3 s).
const FEED_S = 3, PUSH_S = 3;
let last = 0, acc = 0;
state.phase = "idle"; state.phaseT = 0;
function setPhase(ph) { state.phase = ph; state.phaseT = 0; acc = 0; if (ph === "play") stage.rest(); $("#phase").textContent = { feed: "Belt feed", play: "Robot", push: "Pusher → B", done: "Done", idle: "" }[ph]; }
function tick(t) {
  const r = state.rollout, dt = Math.min(0.1, (t - last) / 1000);
  if (state.playing && r && stage.current) {
    if (state.phase === "feed") { state.phaseT += dt; stage.feed(Math.min(1, state.phaseT / FEED_S)); if (state.phaseT >= FEED_S) setPhase("play"); }
    else if (state.phase === "play") {
      acc += dt; const step = 1 / r.fps;
      while (acc >= step) { acc -= step; if (stage.frame >= r.qpos.length - 1) { setPhase(stage.leftovers ? "push" : "done"); break; } stage.seek(stage.frame + 1); }
    } else if (state.phase === "push") { state.phaseT += dt; stage.push(Math.min(1, state.phaseT / PUSH_S)); if (state.phaseT >= PUSH_S) setPhase("done"); }
    if (state.phase === "done") setPlaying(false);
    syncPlayer();
  }
  last = t; requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

function setPlaying(p) {
  if (p && (state.phase === "done" || state.phase === "idle")) { stage.rest(); stage.seek(0); setPhase("feed"); }
  state.playing = p; $("#play").textContent = p ? "❚❚" : "▶";
}
$("#play").onclick = () => setPlaying(!state.playing);
$("#scrub").oninput = (e) => { setPhase("play"); stage.seek(+e.target.value); syncPlayer(); };
$("#viewBtn").onclick = () => stage.view(DEFAULT_VIEW);
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" && e.target.type === "search") return;
  if (e.key === "v" || e.key === "V") stage.view(DEFAULT_VIEW);
  if (e.key === " ") { e.preventDefault(); setPlaying(!state.playing); }
});

function stepOf(frame) { return frame * (state.rollout?.stride || 1); }
function syncPlayer() {
  const r = state.rollout; if (!r) return;
  $("#scrub").value = stage.frame;
  const step = stepOf(stage.frame);
  $("#time").textContent = `${(step / 20).toFixed(1)} s · step ${step}`;
  // current orchestrator call = last call at or before this step
  let cur = -1;
  r.calls.forEach((c, i) => { if ((c.step ?? 0) <= step) cur = i; });
  if (cur !== state.curCall) { state.curCall = cur; renderCall(); }
  const fail = r.failures.filter((f) => f.step != null && f.step <= step).pop();
  const done = r.goal ? r.goal[Math.min(r.goal.length - 1, stage.frame)] : null;
  $("#overlay").innerHTML = `
    <span class="chip ${r.success ? "ok" : "bad"}">${esc(r.label)}</span>
    <span class="chip">${esc(r.task)}</span>
    ${done ? `<span class="chip">${done.map((d, i) => `${d ? "✔" : "○"} ${esc((r.goal_predicates?.[i] || "").replace(/^in /, "").replace(/_1 basket_1_contain_region/, "").replace(/_/g, " "))}`).join(" · ")}</span>` : ""}
    ${fail ? `<span class="chip warn">last failure @${fail.step}: ${esc(fail.type)}</span>` : ""}
    ${r.success_step != null && step >= r.success_step ? `<span class="chip ok">TASK SUCCESS</span>` : ""}`;
}

function marks() {
  const r = state.rollout, n = Math.max(1, (r.qpos.length - 1) * r.stride);
  $("#marks").innerHTML =
    r.calls.map((c) => `<i class="m call ${c.when}" style="left:${(100 * (c.step || 0)) / n}%" title="${esc(c.when)} @${c.step}"></i>`).join("") +
    r.failures.map((f) => `<i class="m fail" style="left:${(100 * f.step) / n}%" title="${esc(f.type)} @${f.step}"></i>`).join("") +
    (r.success_step != null ? `<i class="m win" style="left:${(100 * r.success_step) / n}%" title="success @${r.success_step}"></i>` : "");
}

async function play(path, autoplay = true) {
  setPlaying(false);
  const r = await getRollout(path);
  state.rollout = r; state.curCall = null;
  $("#scrub").max = r.qpos.length - 1;
  marks();
  try { await stage.load(r); } catch (e) { $("#status").hidden = false; $("#status").textContent = "Scene error: " + e.message; console.error(e); return; }
  setPhase("idle"); stage.feed(0); syncPlayer(); renderCall();
  if (autoplay) setPlaying(true);
}

// ------------------------------------------------------------------ panels
function renderCall() {
  const box = $("#callbox"); if (!box) return;
  const r = state.rollout; const c = r?.calls[state.curCall];
  if (!c) { box.innerHTML = `<div class="muted">Waiting for the first orchestrator call…</div>`; return; }
  const kind = { start: "Plan", subtask_start: "Subtask", anomaly: "Failure → recovery" }[c.when] || c.when;
  box.innerHTML = `
    <div class="call-h"><b>${esc(kind)}</b><span>step ${c.step} · ${esc(c.model || "")} · ${c.latency_s ? c.latency_s.toFixed(1) + " s" : ""}</span></div>
    ${c.seen ? `<p><em>Sees:</em> ${esc(c.seen)}</p>` : ""}
    ${c.reason ? `<p><em>Decides:</em> ${esc(c.reason)}</p>` : ""}
    ${c.query ? `<details ${c.when === "anomaly" ? "open" : ""}><summary>AutoRAG query · ${c.n_retrieved} retrieved</summary><p class="q">${esc(c.query)}</p>
      ${c.lesson ? `<div class="lesson">${esc(c.lesson)}</div>` : ""}
      ${c.cards.map((k) => `<div class="card ${k.recovered ? "rec" : ""}"><div class="card-h">${esc(k.layer || "")} · ${esc(k.pattern || "")} ${k.recovered ? "· recovered" : ""}<span>${esc(k.id || "")}</span></div>${esc(k.text)}</div>`).join("")}
      ${c.advice ? `<div class="advice"><b>Agent advice</b> ${esc(c.advice)}</div>` : ""}</details>` : ""}
    ${c.code ? `<details><summary>Code it ran</summary><pre>${esc(c.code)}</pre></details>` : ""}`;
}

function bar(label, a, n, cls) {
  return `<div class="bar ${cls || ""}"><span class="bl">${esc(label)}</span><span class="bt"><i style="width:${pct(a, n)}"></i></span><b>${a}/${n}</b></div>`;
}

function recoverPanel() {
  const S = state.results.sets, C = S.q4_C, D = S.q4_D;
  const ep = (s) => s.episodes.find((e) => e.job === state.job);
  const grid = C.episodes.map((c) => {
    const d = D.episodes.find((e) => e.job === c.job);
    return `<button class="cell ${state.job === c.job ? "sel" : ""}" data-job="${c.job}" title="job ${c.job} · init ${c.init}">
      <i class="${c.success ? "ok" : "bad"}">C</i><i class="${d.success ? "ok" : "bad"}">D</i></button>`;
  }).join("");
  $("#panel").innerHTML = `
    <h2>Recover from failure</h2>
    <p class="lead">Same 20 starting states, same orchestrator (qwen4-max). <b>C</b> reads a static memory.md; <b>D</b> asks the AutoRAG memory (advisor qwen3.8-flash) for past failure → recovery episodes at every failure.</p>
    ${bar(C.label, C.success, C.n, "c")}${bar(D.label, D.success, D.n, "d")}
    <div class="sub">Pick an episode (green = task success)</div>
    <div class="grid">${grid}</div>
    <div class="seg"><button data-cond="C" class="${state.cond === "C" ? "on" : ""}">Play C (job ${state.job}) ${ep(C).success ? "✔" : "✘"}</button>
      <button data-cond="D" class="${state.cond === "D" ? "on" : ""}">Play D (job ${state.job}) ${ep(D).success ? "✔" : "✘"}</button></div>
    <div class="sub">Orchestrator at this moment</div>
    <div id="callbox" class="callbox"></div>
    <p class="foot">Recorded LIBERO runs (SmolVLA + code skills), perception by Grounding DINO. Replay of recorded joint states; nothing is re-simulated.</p>`;
  $("#panel").querySelectorAll(".cell").forEach((b) => (b.onclick = () => { state.job = +b.dataset.job; recoverPanel(); playCurrent(); }));
  $("#panel").querySelectorAll("[data-cond]").forEach((b) => (b.onclick = () => { state.cond = b.dataset.cond; recoverPanel(); playCurrent(); }));
  renderCall();
}
function playCurrent() {
  const s = state.results.sets[state.cond === "C" ? "q4_C" : "q4_D"];
  const e = s.episodes.find((x) => x.job === state.job);
  if (e?.rollout) play(e.rollout);
}

function generalizePanel() {
  const S = state.results.sets;
  const items = [["bottle_D__D_j003_i19", "D · AutoRAG — success"], ["bottle_C__C_j003_i19", "C · memory.md — tipped over"], ["bottle_D__D_j005_i25", "D · AutoRAG — success"], ["bottle_B__B_j001_i12", "B · no memory — success"]];
  $("#panel").innerHTML = `
    <h2>Generalize to new objects</h2>
    <p class="lead">Memory built only from <b>can</b> episodes. New object: a 500 ml water bottle (tall, tips easily). 50 episodes per condition.</p>
    ${bar(S.bottle_B.label, S.bottle_B.success, S.bottle_B.n)}${bar(S.bottle_C.label, S.bottle_C.success, S.bottle_C.n, "c")}${bar(S.bottle_D.label, S.bottle_D.success, S.bottle_D.n, "d")}
    <p class="note">D vs C: Fisher p = 0.023 · D vs B: p = 0.24 (orchestrator gpt-6-luna, simulator coordinates)</p>
    <div class="seg wrap">${items.map(([id, l]) => `<button data-ro="${id}" class="${state.bottle === id ? "on" : ""}">${esc(l)}</button>`).join("")}</div>
    <div class="sub">Orchestrator at this moment</div>
    <div id="callbox" class="callbox"></div>
    <div class="sub">Next objects (made today from photos with Tripo, placed in the same scene)</div>
    <div class="gallery">
      <figure><img src="objects/scene_all_front_v2.jpg" alt="all three new objects in the scene"><figcaption>Cola can · AutoRAG bag · burger bag</figcaption></figure>
      <figure><img src="objects/alone_cola_can_zoom_v2.jpg" alt=""><figcaption>Cola can (= tomato sauce height)</figcaption></figure>
      <figure><img src="objects/alone_autorag_bag_zoom_v2.jpg" alt=""><figcaption>AutoRAG bag (= milk height)</figcaption></figure>
      <figure><img src="objects/alone_burger_bag_zoom_v2.jpg" alt=""><figcaption>Burger bag</figcaption></figure>
    </div>
    <p class="foot">New objects: placement and rest checks only; robot runs on them are not shown yet.</p>`;
  $("#panel").querySelectorAll("[data-ro]").forEach((b) => (b.onclick = () => { state.bottle = b.dataset.ro; generalizePanel(); play(`data/rollouts/${state.bottle}.json`); }));
  renderCall();
}

async function libraryPanel() {
  // cards the AutoRAG agent actually returned in the D runs (aggregated from the exported rollouts)
  if (!state.lib) {
    const D = state.results.sets.q4_D.episodes.filter((e) => e.rollout);
    const rs = await Promise.all(D.map((e) => getRollout(e.rollout)));
    const m = new Map(); let queries = 0;
    for (const r of rs) for (const c of r.calls) {
      if (c.when === "anomaly" && c.query) queries++;
      for (const k of c.cards) { const x = m.get(k.id) || { ...k, hits: 0 }; x.hits++; m.set(k.id, x); }
    }
    state.lib = { cards: [...m.values()].sort((a, b) => b.hits - a.hits), queries };
  }
  const L = state.lib;
  const draw = (q = "") => {
    const ql = q.toLowerCase();
    const list = L.cards.filter((k) => !ql || (k.text + k.id + k.pattern).toLowerCase().includes(ql)).slice(0, 60);
    $("#libList").innerHTML = list.map((k) => `<div class="card ${k.recovered ? "rec" : ""}"><div class="card-h">${esc(k.layer || "")} · ${esc(k.pattern || "")} · used ${k.hits}×<span>${esc(k.id)}</span></div>${esc(k.text)}</div>`).join("") || `<div class="muted">No match</div>`;
  };
  $("#panel").innerHTML = `
    <h2>Experience library</h2>
    <p class="lead">Every past episode becomes a Markdown experience card (failure, what was tried, outcome, lesson). The AutoRAG agent indexes them with hybrid search + reranker.</p>
    <div class="kpis"><div><b>1,000</b><span>past episodes</span></div><div><b>${L.cards.length}</b><span>cards returned in D runs</span></div><div><b>${L.queries}</b><span>failure queries</span></div></div>
    <input id="libQ" type="search" placeholder="Search cards (e.g. grasp_miss, collision, code_skills)" />
    <div id="libList" class="lib"></div>`;
  $("#libQ").oninput = (e) => draw(e.target.value);
  draw();
}

async function learningPanel() {
  // runs/nor191 (continual learning): exported later as data/learning.json
  //   { label, episodes:[{i, success, n_cards}], frozen:{label, success, n}, notes }
  let L = null;
  try { const r = await fetch("data/learning.json"); if (r.ok) L = await r.json(); } catch { /* not exported yet */ }
  const W = 400, H = 170, pad = 28;
  let chart;
  if (L?.episodes?.length) {
    const n = L.episodes.length; let cum = 0;
    const pts = L.episodes.map((e, k) => { cum += e.success ? 1 : 0; return [pad + ((W - pad * 2) * k) / Math.max(1, n - 1), H - pad - ((H - pad * 2) * cum) / (k + 1)]; });
    chart = `<svg viewBox="0 0 ${W} ${H}" class="curve"><path d="M${pad} ${H - pad}H${W - pad}M${pad} ${pad}V${H - pad}" class="ax"/>
      <polyline points="${pts.map((p) => p.join(",")).join(" ")}" class="ln"/>
      ${L.episodes.map((e, k) => `<circle cx="${pts[k][0]}" cy="${H - 10}" r="4" class="${e.success ? "ok" : "bad"}"/>`).join("")}
      <text x="${pad}" y="${pad - 8}">running success rate</text><text x="${W - pad}" y="${H - 14}" text-anchor="end">episode ${n}</text></svg>`;
  } else {
    chart = `<div class="empty"><svg viewBox="0 0 ${W} ${H}" class="curve ghost"><path d="M${pad} ${H - pad}H${W - pad}M${pad} ${pad}V${H - pad}" class="ax"/>
      <polyline points="${pad},${H - pad - 20} ${W / 3},${H - pad - 45} ${(2 * W) / 3},${H - pad - 80} ${W - pad},${H - pad - 95}" class="ln"/></svg>
      <p><b>Waiting for runs/nor191.</b> The curve appears here once the 20 learning episodes and the frozen evaluation are exported.</p></div>`;
  }
  $("#panel").innerHTML = `
    <h2>Keep learning</h2>
    <p class="lead">After every episode, the new failure → recovery experience is written back to the AutoRAG memory. The next episode can retrieve it. No VLA retraining.</p>
    <div class="sub">Learning phase · 20 episodes, memory grows</div>
    ${chart}
    <div class="sub">Then frozen evaluation · memory fixed</div>
    ${L?.frozen ? bar(L.frozen.label || "frozen memory", L.frozen.success, L.frozen.n, "d") : `<div class="muted">Not run yet.</div>`}
    ${L?.notes ? `<p class="note">${esc(L.notes)}</p>` : ""}
    <p class="foot">Conditions are shown with every number once the run lands (orchestrator, perception, memory learning or frozen, episodes).</p>`;
}

function go(step) {
  state.step = step;
  document.querySelectorAll("#steps button").forEach((b) => b.classList.toggle("on", b.dataset.step === step));
  if (step === "recover") { recoverPanel(); playCurrent(); }
  if (step === "generalize") { generalizePanel(); play(`data/rollouts/${state.bottle}.json`); }
  if (step === "library") { libraryPanel(); if (!state.rollout) playCurrent(); }
  if (step === "learning") { learningPanel(); if (!state.rollout) playCurrent(); }
  history.replaceState(null, "", `#${step}`);
}
document.querySelectorAll("#steps button").forEach((b) => (b.onclick = () => go(b.dataset.step)));

(async () => {
  state.results = await (await fetch("data/results.json")).json();
  go(["library", "recover", "generalize", "learning"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "recover");
})();
window.__demo = { stage, state, setPhase, setPlaying };
