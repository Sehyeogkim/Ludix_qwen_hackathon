// Written 2026-12-10. Recorded robot motion, with optional illustrative factory effects.
import { Stage, DEFAULT_VIEW } from "./stage.js";

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const pct = (a, b) => `${Math.round((100 * a) / Math.max(1, b))}%`;
const clock = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const state = {
  step: "recover",
  results: null,
  rollout: null,
  playing: false,
  loading: false,
  job: 10,
  cond: "D",
  bottle: "bottle_D__D_j003_i19",
  lib: null,
  phase: "idle",
  phaseT: 0,
  speed: 1,
  effects: !matchMedia("(prefers-reduced-motion: reduce)").matches,
};
let stage = null;
function status(s) {
  $("#status").textContent = s;
  $("#status").hidden = !s;
}
try {
  stage = new Stage($("#stage"), { onStatus: status });
  stage.loadBackdrop();
} catch {
  $("#stage").innerHTML =
    '<img class="stage-fallback" src="objects/scene_all_front_v2.jpg" alt="Robot workcell preview" />';
  status(
    "3D replay needs WebGL. Experiment results and memory cards are available below.",
  );
}
$("#effects").checked = state.effects;
const cache = new Map();
async function getJSON(path) {
  if (!cache.has(path))
    cache.set(
      path,
      fetch(path)
        .then((r) => {
          if (!r.ok) throw new Error(`Could not load ${path} (${r.status})`);
          return r.json();
        })
        .catch((e) => {
          cache.delete(path);
          throw e;
        }),
    );
  return cache.get(path);
}
let last = 0,
  acc = 0,
  request = 0,
  loadQueue = Promise.resolve();
function setPhase(p) {
  state.phase = p;
  state.phaseT = 0;
  acc = 0;
  if (p === "play") stage?.rest();
  $("#phase").textContent = {
    feed: "Belt feed · illustrative",
    play: "Robot motion · recorded",
    push: "Pusher · illustrative",
    done: "Replay complete",
    idle: "Ready to explore",
  }[p];
}
function controls() {
  $("#play").disabled = $("#scrub").disabled = !stage?.current || state.loading;
}
function setPlaying(p) {
  if (p && (!stage?.current || state.loading)) return;
  if (p && ["done", "idle"].includes(state.phase)) {
    stage.rest();
    stage.seek(0);
    setPhase(state.effects ? "feed" : "play");
  }
  state.playing = p;
  $("#play").setAttribute("aria-label", p ? "Pause replay" : "Play replay");
  $("#play").setAttribute("aria-pressed", String(p));
  $("#play").innerHTML = p
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/></svg>';
}
function tick(t) {
  const r = state.rollout,
    dt = Math.min(0.1, (t - last) / 1000) * state.speed;
  if (state.playing && r && stage?.current && !state.loading) {
    if (state.phase === "feed") {
      state.phaseT += dt;
      stage.feed(Math.min(1, state.phaseT / 3));
      if (state.phaseT >= 3) setPhase("play");
    } else if (state.phase === "play") {
      acc += dt;
      while (acc >= 1 / r.fps) {
        acc -= 1 / r.fps;
        if (stage.frame >= r.qpos.length - 1) {
          setPhase(state.effects && stage.leftovers ? "push" : "done");
          break;
        }
        stage.seek(stage.frame + 1);
      }
    } else if (state.phase === "push") {
      state.phaseT += dt;
      stage.push(Math.min(1, state.phaseT / 3));
      if (state.phaseT >= 3) setPhase("done");
    }
    if (state.phase === "done") setPlaying(false);
    syncPlayer();
  }
  last = t;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
$("#play").onclick = () => setPlaying(!state.playing);
$("#scrub").oninput = (e) => {
  if (!stage?.current || state.loading) return;
  setPhase("play");
  stage.seek(+e.target.value);
  syncPlayer();
};
$("#speed").onchange = (e) => {
  state.speed = +e.target.value;
};
$("#effects").onchange = (e) => {
  state.effects = e.target.checked;
  if (!state.effects && ["feed", "push"].includes(state.phase)) {
    const wasFeed = state.phase === "feed";
    stage?.rest();
    setPhase(wasFeed ? "play" : "done");
    if (!wasFeed) setPlaying(false);
    syncPlayer();
  }
};
$("#viewBtn").onclick = () => stage?.view(DEFAULT_VIEW);
$("#fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $(".stage-wrap").requestFullscreen();
  } catch {
    status(
      "Fullscreen is unavailable in this browser. You can still orbit and zoom the workcell.",
    );
  }
};
document.addEventListener("fullscreenchange", () =>
  $("#fullscreen").setAttribute(
    "aria-label",
    document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen",
  ),
);
window.addEventListener("keydown", (e) => {
  if (
    e.target.closest("input,button,select,textarea,a,summary,[contenteditable]")
  )
    return;
  if (e.key.toLowerCase() === "v") stage?.view(DEFAULT_VIEW);
  if (e.key === " ") {
    e.preventDefault();
    setPlaying(!state.playing);
  }
});
function syncPlayer() {
  const r = state.rollout;
  if (!r || !stage?.current) return;
  const step = stage.frame * (r.stride || 1),
    seconds = stage.frame / r.fps,
    total = (r.qpos.length - 1) / r.fps;
  $("#scrub").value = stage.frame;
  $("#scrub").setAttribute(
    "aria-valuetext",
    `${seconds.toFixed(1)} of ${total.toFixed(1)} seconds, step ${step}`,
  );
  $("#time").textContent = `${clock(seconds)} / ${clock(total)}`;
  let cur = -1;
  r.calls.forEach((c, i) => {
    if ((c.step ?? 0) <= step) cur = i;
  });
  if (cur !== state.curCall) {
    state.curCall = cur;
    renderCall();
  }
  const fail = r.failures
    .filter((f) => f.step != null && f.step <= step)
    .at(-1);
  const done = r.goal?.[Math.min(r.goal.length - 1, stage.frame)];
  const key = `${r.id}:${cur}:${fail?.step}:${done?.join()}:${step >= r.success_step}:${state.phase}`;
  if (key === state.overlayKey) return;
  state.overlayKey = key;
  $("#overlay").innerHTML =
    `<span class="chip">${esc(r.cond)} / ${esc(r.perception === "gdino" ? "Grounding DINO" : "Simulator coordinates")}</span><span class="chip">INIT ${r.init} · ${esc(r.set.startsWith("q4") ? "Qwen4-max" : "gpt-6-luna")}</span><span class="chip task">${esc(r.task)}</span>${
      done
        ? `<span class="chip">Scoring: ${done
            .map(
              (d, i) =>
                `${d ? "✓" : "○"} ${esc(
                  (r.goal_predicates?.[i] || "")
                    .replace(/^in /, "")
                    .replace(/_1 basket_1_contain_region/, "")
                    .replace(/_/g, " "),
                )}`,
            )
            .join(" · ")}</span>`
        : ""
    }${fail ? `<span class="chip warn">Failure / ${esc(fail.type)} @${fail.step}</span>` : ""}${r.success_step != null && step >= r.success_step ? '<span class="chip ok">✓ Task success</span>' : state.phase === "done" && !r.success ? '<span class="chip bad">× Task incomplete</span>' : ""}`;
}
function marks(r) {
  const n = Math.max(1, (r.qpos.length - 1) * r.stride);
  $("#marks").innerHTML =
    r.calls
      .map(
        (c) =>
          `<i class="m call" style="left:${(100 * (c.step || 0)) / n}%"></i>`,
      )
      .join("") +
    r.failures
      .filter((f) => f.step != null)
      .map((f) => `<i class="m fail" style="left:${(100 * f.step) / n}%"></i>`)
      .join("") +
    (r.success_step != null
      ? `<i class="m win" style="left:${(100 * r.success_step) / n}%"></i>`
      : "");
}
async function play(path, autoplay = false) {
  const token = ++request;
  setPlaying(false);
  state.loading = true;
  state.rollout = null;
  state.curCall = null;
  controls();
  $("#overlay").innerHTML = "";
  $("#marks").innerHTML = "";
  renderCall();
  if (stage) status("Loading recorded episode…");
  try {
    const r = await getJSON(path);
    if (token !== request) return;
    if (!stage) {
      state.rollout = r;
      state.curCall = 0;
      renderCall();
      return;
    }
    // One scene mutation at a time; superseded requests never update the visible metadata.
    loadQueue = loadQueue
      .catch(() => {})
      .then(async () => {
        if (token === request) await stage.load(r);
      });
    await loadQueue;
    if (token !== request) return;
    state.rollout = r;
    state.curCall = null;
    state.overlayKey = null;
    $("#scrub").max = r.qpos.length - 1;
    marks(r);
    stage.rest();
    stage.seek(0);
    setPhase("idle");
    syncPlayer();
    renderCall();
    status("");
    state.loading = false;
    controls();
    if (autoplay) setPlaying(true);
  } catch (e) {
    if (token !== request) return;
    status("Replay could not load. Select this episode again to retry.");
    const box = $("#callbox");
    if (box) box.innerHTML = `<p class="muted">${esc(e.message)}</p>`;
  } finally {
    if (token === request) {
      state.loading = false;
      controls();
    }
  }
}
function renderCall() {
  const box = $("#callbox");
  if (!box) return;
  const c = state.rollout?.calls[state.curCall];
  if (!c) {
    box.innerHTML =
      '<p class="muted">Select an episode and press play to follow the robot’s decisions.</p>';
    return;
  }
  const kind =
    {
      start: "Initial plan",
      subtask_start: "Next subtask",
      anomaly: "Failure → recovery",
    }[c.when] || c.when;
  box.innerHTML = `<div class="call-h"><b>${esc(kind)}</b><span>STEP ${c.step}${c.model ? ` · ${esc(c.model)}` : ""}${c.latency_s ? ` · ${c.latency_s.toFixed(1)}s` : ""}</span></div>${c.seen ? `<p><em>Observation</em>${esc(c.seen)}</p>` : ""}${c.reason ? `<p><em>Decision</em>${esc(c.reason)}</p>` : ""}${c.query ? `<details ${c.when === "anomaly" ? "open" : ""}><summary>Memory retrieval · ${c.n_retrieved ?? 0} results</summary><p class="q">${esc(c.query)}</p>${c.lesson ? `<div class="lesson">${esc(c.lesson)}</div>` : ""}${(c.cards || []).map(card).join("")}${c.advice ? `<div class="advice"><b>Memory advisor</b><br />${esc(c.advice)}</div>` : ""}</details>` : ""}${c.code ? `<details><summary>Executed robot code</summary><pre>${esc(c.code)}</pre></details>` : ""}`;
}
function card(k) {
  return `<div class="card ${k.recovered ? "rec" : ""}"><div class="card-h">${esc(k.pattern || k.layer || "Experience")}<span>${k.hits ? `USED ${k.hits}×` : k.recovered ? "RECOVERED" : "EXPERIENCE"}</span></div>${esc(k.text)}<span class="card-id" title="${esc(k.id)}">${esc(k.id)}</span></div>`;
}
function bar(label, a, n, cls = "") {
  return `<div class="bar ${cls}"><span class="bl">${esc(label)}</span><span class="bt"><i style="width:${pct(a, n)}"></i></span><b>${a}/${n}</b></div>`;
}
function conditions(type) {
  const q = type === "qwen";
  return `<details class="conditions"><summary>RUN CONDITIONS & PROVENANCE</summary><dl><dt>Orchestrator</dt><dd>${q ? "qwen4-max; D advisor qwen3.8-flash" : "gpt-6-luna (separate experiment)"}</dd><dt>Perception</dt><dd>${q ? "Grounding DINO camera perception" : "Simulator ground-truth coordinates as input"}</dd><dt>Episodes</dt><dd>${q ? "20 paired episodes per condition · 15 unique init IDs" : "50 episodes per condition · water bottle"}</dd><dt>Memory</dt><dd>${q ? "C: static memory.md; D: AutoRAG, k=300" : "B: none; C: memory.md; D: AutoRAG"}. Update/freeze status is not included in this export.</dd><dt>Source</dt><dd>${q ? "nor190_q4max_think / C & D_k300" : "nor181 / B, C & D"}</dd><dt>Replay</dt><dd>Recorded joint states. Factory backdrop, belt feed and pusher are illustrative. Goal indicators use simulator scoring.</dd></dl></details>`;
}
function recoverPanel() {
  const { q4_C: C, q4_D: D } = state.results.sets;
  const ep = (s) => s.episodes.find((e) => e.job === state.job);
  $("#panel").innerHTML =
    `<div class="panel-kicker">02 / FAILURE & RECOVERY</div><h2>A better next attempt.</h2><p class="lead">When a grasp fails, the robot retrieves a past experience and tries again. Compare <b>static memory</b> with <b>AutoRAG retrieval</b> across 20 paired episodes.</p><div class="metric-pair"><div><small>C / STATIC MEMORY</small><b>${pct(C.success, C.n)}</b><span>${C.success} of ${C.n} successful</span></div><div><small>D / AUTORAG MEMORY</small><b class="accent">${pct(D.success, D.n)}</b><span>${D.success} of ${D.n} successful</span></div></div><p class="note">qwen4-max · Grounding DINO · 20 episodes / condition</p><div class="sub">Choose a paired episode <span>● C / ● D</span></div><div class="grid">${C.episodes
      .map((c) => {
        const d = D.episodes.find((e) => e.job === c.job);
        return `<button class="cell ${state.job === c.job ? "sel" : ""}" data-job="${c.job}" aria-pressed="${state.job === c.job}" aria-label="Episode ${c.job + 1}, initial state ${c.init}, C ${c.success ? "success" : "incomplete"}, D ${d.success ? "success" : "incomplete"}"><span>${String(c.job + 1).padStart(2, "0")}</span><span class="cell-outcomes"><i class="${c.success ? "ok" : "bad"}"></i><i class="${d.success ? "ok" : "bad"}"></i></span></button>`;
      })
      .join(
        "",
      )}</div><div class="seg"><button data-cond="C" class="${state.cond === "C" ? "on" : ""}" aria-pressed="${state.cond === "C"}">C / Static memory<small>${ep(C).success ? "✓ SUCCESS" : "× INCOMPLETE"}</small></button><button data-cond="D" class="${state.cond === "D" ? "on" : ""}" aria-pressed="${state.cond === "D"}">D / AutoRAG<small>${ep(D).success ? "✓ SUCCESS" : "× INCOMPLETE"}</small></button></div><div class="sub">Inside the decision <span>EP ${String(state.job + 1).padStart(2, "0")}</span></div><div id="callbox" class="callbox"></div>${conditions("qwen")}<p class="foot">Recorded LIBERO task 0 · SmolVLA + code skills.<br />Success means the full task completed, not that each recovery succeeded.</p>`;
  $("#panel")
    .querySelectorAll("[data-job]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          state.job = +b.dataset.job;
          recoverPanel();
          playCurrent(true);
        }),
    );
  $("#panel")
    .querySelectorAll("[data-cond]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          state.cond = b.dataset.cond;
          recoverPanel();
          playCurrent(true);
        }),
    );
  renderCall();
}
function playCurrent(auto = false) {
  const e = state.results.sets[
    state.cond === "C" ? "q4_C" : "q4_D"
  ].episodes.find((e) => e.job === state.job);
  if (e?.rollout) play(e.rollout, auto);
}
function generalizePanel() {
  const S = state.results.sets,
    items = [
      ["bottle_D__D_j003_i19", "D / AutoRAG", "✓ Success · episode 04"],
      [
        "bottle_C__C_j003_i19",
        "C / Static memory",
        "× Incomplete · episode 04",
      ],
      ["bottle_D__D_j005_i25", "D / AutoRAG", "✓ Success · episode 06"],
      ["bottle_B__B_j001_i12", "B / No memory", "✓ Success · episode 02"],
    ];
  $("#panel").innerHTML =
    `<div class="panel-kicker">03 / NEW OBJECTS</div><h2>Different object.<br />Familiar experience.</h2><p class="lead">A taller, less stable water bottle. A memory library built from <b>can episodes</b>. Explore this separate transfer experiment.</p>${bar("B / No memory", S.bottle_B.success, 50)}${bar("C / Static memory", S.bottle_C.success, 50, "c")}${bar("D / AutoRAG", S.bottle_D.success, 50, "d")}<p class="note">gpt-6-luna · simulator coordinates · 50 episodes / condition<br />Fisher two-sided: D vs C p = 0.023 · D vs B p = 0.24. These results do not establish transfer to real robots.</p><div class="sub">Explore recorded attempts</div><div class="seg wrap">${items.map(([id, l, sub]) => `<button data-ro="${id}" class="${state.bottle === id ? "on" : ""}" aria-pressed="${state.bottle === id}">${l}<small>${sub}</small></button>`).join("")}</div><div class="sub">Inside the decision</div><div id="callbox" class="callbox"></div>${conditions("bottle")}<div class="sub">On the workbench <span>PLACEMENT ONLY</span></div><div class="gallery">${[
      ["scene_all_front_v2.jpg", "Three new objects in the workcell"],
      ["alone_cola_can_zoom_v2.jpg", "Cola can"],
      ["alone_autorag_bag_zoom_v2.jpg", "AutoRAG bag"],
      ["alone_burger_bag_zoom_v2.jpg", "Burger bag"],
    ]
      .map(
        ([src, alt]) =>
          `<figure><img src="objects/${src}" alt="${alt}" loading="lazy" width="640" height="480" /><figcaption>${alt}</figcaption></figure>`,
      )
      .join(
        "",
      )}</div><p class="foot">Tripo objects made today from photos. Placement and rest checks only; no robot task results on these three objects yet.</p>`;
  $("#panel")
    .querySelectorAll("[data-ro]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          state.bottle = b.dataset.ro;
          generalizePanel();
          play(`data/rollouts/${state.bottle}.json`, true);
        }),
    );
  renderCall();
}
async function libraryPanel() {
  const token = navigation;
  $("#panel").innerHTML =
    '<div class="panel-kicker">01 / EXPERIENCE LIBRARY</div><h2>Experience, remembered.</h2><p class="muted" role="status">Reading cards returned in the recorded runs…</p>';
  try {
    if (!state.lib) {
      const rs = await Promise.all(
        state.results.sets.q4_D.episodes
          .filter((e) => e.rollout)
          .map((e) => getJSON(e.rollout)),
      );
      const map = new Map();
      let queries = 0;
      for (const r of rs)
        for (const c of r.calls) {
          if (c.when === "anomaly" && c.query) queries++;
          for (const k of c.cards || []) {
            const x = map.get(k.id) || { ...k, hits: 0 };
            x.hits++;
            map.set(k.id, x);
          }
        }
      state.lib = {
        cards: [...map.values()].sort((a, b) => b.hits - a.hits),
        queries,
      };
    }
    if (token !== navigation) return;
    const L = state.lib;
    $("#panel").innerHTML =
      `<div class="panel-kicker">01 / EXPERIENCE LIBRARY</div><h2>Experience, remembered.</h2><p class="lead">Failures, recovery attempts, outcomes, and lessons. These are the <b>experience cards actually returned</b> by AutoRAG in the recorded Qwen runs.</p><div class="pipeline"><span>Failure</span><span>→</span><b>Retrieve</b><span>→</span><span>Try again</span></div><div class="kpis"><div><b>${L.cards.length}</b><span>unique returned cards</span></div><div><b>${L.queries}</b><span>failure-time queries</span></div><div><b>20</b><span>D episodes indexed here</span></div></div><label class="search-label" for="libQ">Search the returned experiences</label><input id="libQ" type="search" placeholder="Try grasp, collision, or code_skills…" autocomplete="off" /><div class="search-count" id="searchCount" role="status"></div><div id="libList" class="lib"></div><p class="foot">Source: nor190_q4max_think / D_k300.<br />qwen4-max · Grounding DINO · AutoRAG k=300. Search filters this exported subset locally; it does not send a live AutoRAG query.</p>`;
    const draw = () => {
      const q = $("#libQ").value.trim().toLowerCase(),
        all = L.cards.filter(
          (k) =>
            !q || `${k.text} ${k.id} ${k.pattern}`.toLowerCase().includes(q),
        );
      $("#searchCount").textContent =
        `${all.length} matches${all.length > 60 ? " · showing first 60" : ""}`;
      $("#libList").innerHTML =
        all.slice(0, 60).map(card).join("") ||
        '<div class="empty"><h3>No matching experiences</h3><p>Try a different object, failure, or recovery skill.</p></div>';
    };
    $("#libQ").oninput = draw;
    draw();
  } catch {
    if (token === navigation) {
      $("#panel").innerHTML =
        '<h2>Library unavailable.</h2><p class="muted">The recorded cards could not load.</p><button class="error-action" id="retryLibrary">Try again</button>';
      $("#retryLibrary").onclick = libraryPanel;
    }
  }
}
async function learningPanel() {
  const token = navigation;
  $("#panel").innerHTML =
    '<div class="panel-kicker">04 / CONTINUAL LEARNING</div><h2>Every attempt adds context.</h2><p class="muted">Checking for exported learning results…</p>';
  let L = null;
  try {
    const r = await fetch("data/learning.json");
    if (r.ok && r.headers.get("content-type")?.includes("json"))
      L = await r.json();
  } catch {
    /* optional data */
  }
  if (token !== navigation) return;
  const W = 400,
    H = 180,
    pad = 30;
  let chart =
    '<div class="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5zM9 8h6m-6 4h6m-6 4h3"/></svg><h3>The next chapter is being written.</h3><p>No learning results have been exported yet. A measured curve will appear when recorded episodes are available.</p><span class="pill">AWAITING RECORDED RESULTS</span></div>';
  if (L?.episodes?.length) {
    let cum = 0;
    const n = L.episodes.length,
      pts = L.episodes.map((e, k) => {
        cum += e.success ? 1 : 0;
        return [
          pad + ((W - 2 * pad) * k) / Math.max(1, n - 1),
          H - pad - ((H - 2 * pad) * cum) / (k + 1),
        ];
      });
    chart = `<svg viewBox="0 0 ${W} ${H}" class="curve" role="img" aria-label="Running success rate for ${n} recorded learning episodes"><path d="M${pad} ${H - pad}H${W - pad}M${pad} ${pad}V${H - pad}" class="ax"/><polyline points="${pts.map((p) => p.join(",")).join(" ")}" class="ln"/><text x="${pad}" y="18">100%</text><text x="${pad}" y="${H - 8}">0%</text><text x="${W - pad}" y="${H - 8}" text-anchor="end">${n} episodes</text></svg><p class="note">${cum}/${n} successes · ${esc(L.label || "Conditions not provided in export")}</p>`;
  }
  $("#panel").innerHTML =
    `<div class="panel-kicker">04 / CONTINUAL LEARNING</div><h2>Every attempt<br />adds context.</h2><p class="lead">The proposed loop writes each new failure and recovery back into memory, so the next episode can retrieve it. <b>No VLA retraining.</b></p><div class="pipeline"><span>Attempt</span><span>→</span><b>Remember</b><span>→</span><span>Retrieve</span></div><div class="sub">Learning phase / growing memory</div>${chart}<div class="sub">Evaluation / frozen memory</div>${L?.frozen ? bar(L.frozen.label || "Frozen memory", L.frozen.success, L.frozen.n, "d") : '<p class="muted">No frozen evaluation has been exported.</p>'}${L?.notes ? `<p class="note">${esc(L.notes)}</p>` : ""}<p class="foot">Learning and evaluation are separate phases. Improvement is measured only after freezing memory and comparing against the same evaluation conditions.</p>`;
}
let navigation = 0;
function go(step) {
  if (!state.results) return;
  if (!["library", "recover", "generalize", "learning"].includes(step))
    step = "recover";
  navigation++;
  state.step = step;
  setPlaying(false);
  document.querySelectorAll("#steps button").forEach((b) => {
    b.classList.toggle("on", b.dataset.step === step);
    b.setAttribute("aria-current", b.dataset.step === step ? "step" : "false");
  });
  if (step === "recover") {
    recoverPanel();
    playCurrent();
  }
  if (step === "generalize") {
    generalizePanel();
    play(`data/rollouts/${state.bottle}.json`);
  }
  if (step === "library") {
    libraryPanel();
    if (!state.rollout && !state.loading) playCurrent();
  }
  if (step === "learning") {
    learningPanel();
    if (!state.rollout && !state.loading) playCurrent();
  }
  $("#panel").scrollTop = 0;
  if (location.hash !== `#${step}`) history.pushState(null, "", `#${step}`);
}
document
  .querySelectorAll("#steps button")
  .forEach((b) => (b.onclick = () => go(b.dataset.step)));
window.addEventListener("hashchange", () => {
  const step = location.hash.slice(1);
  if (["library", "recover", "generalize", "learning"].includes(step)) go(step);
});
async function start() {
  try {
    state.results = await getJSON("data/results.json");
    go(location.hash.slice(1) || "recover");
  } catch {
    $("#panel").innerHTML =
      '<h2>Could not load experiments.</h2><p class="muted">Check your connection and try again.</p><button class="error-action" id="retry">Reload data</button>';
    $("#retry").onclick = start;
  }
}
start();
window.__demo = { stage, state, setPhase, setPlaying };
