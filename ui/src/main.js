// Written 2026-12-10. Recorded robot motion, with optional illustrative factory effects.
import { Stage, DEFAULT_VIEW } from "./stage.js";
import { createTracePanel } from "./trace-panel.js";
import { createMemoryBrowser } from "./memory-browser.js";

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
let tracePanel = null;
let memoryBrowser = null;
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
const phaseNames = {
  idle: "공급 대기",
  feed: "공급 중 · 연출",
  play: "벨트 정지 · 작업 기록 재생",
  finished: "작업 기록 종료",
  push: "밀대 B 배출 중 · 연출",
  done: "배출 완료",
};
state.cycle = 1;
function agentModels(r) {
  if (!r) return { orchestrator: "기록 대기", advisor: "기록 대기" };
  const orchestrator =
    r.calls?.find((c) => c.model)?.model ||
    (r.set.startsWith("q4") ? "qwen4-max" : "gpt-6-luna");
  const cfg = state.results?.sets[r.set]?.config;
  const advisor =
    r.cond === "C"
      ? "미사용 · memory.md"
      : r.cond === "B"
        ? "미사용 · no memory"
        : cfg?.advisor === "agent_qwen_flash"
          ? "qwen3.8-flash"
          : "모델 미기록";
  return { orchestrator, advisor };
}
function syncTrace() {
  const r = state.rollout;
  if (r) r.agentModels = agentModels(r);
  tracePanel?.update({
    rollout: r,
    frame: stage?.frame || 0,
    phase: state.phase,
    playing: state.playing,
    loading: state.loading,
  });
  const ready = !!(r && stage?.current && !state.loading);
  const step = (stage?.frame || 0) * (r?.stride || 1);
  const points = (r?.calls || []).map((c) => c.step || 0);
  $("#tracePrev").disabled = !ready || !points.some((x) => x < step);
  $("#traceNext").disabled = !ready || !points.some((x) => x > step);
  if (r) {
    const m = r.agentModels;
    $("#headerModels").textContent = `${m.orchestrator} · ${m.advisor}`;
  }
}
function seekTrace(step) {
  if (!state.rollout || !stage?.current || state.loading) return;
  setPlaying(false);
  stage.rest();
  setPhase("play");
  stage.seek(Math.round(step / state.rollout.stride));
  if (stage.frame === state.rollout.qpos.length - 1) setPhase("finished");
  syncPlayer();
}
$("#tracePrev").onclick = () => {
  const at = (stage?.frame || 0) * (state.rollout?.stride || 1);
  seekTrace(
    Math.max(
      0,
      ...(state.rollout?.calls || [])
        .map((c) => c.step || 0)
        .filter((x) => x < at),
    ),
  );
};
$("#traceNext").onclick = () => {
  const at = (stage?.frame || 0) * (state.rollout?.stride || 1);
  const next = (state.rollout?.calls || [])
    .map((c) => c.step || 0)
    .filter((x) => x > at)
    .sort((a, b) => a - b)[0];
  if (next != null) seekTrace(next);
};
function setPhase(p) {
  state.phase = p;
  state.phaseT = 0;
  acc = 0;
  if (p === "play") stage?.rest();
  $("#phase").textContent = `묶음 ${state.cycle} · ${phaseNames[p]}`;
  controls();
}
function controls() {
  syncTrace();
  const ready = !!(stage?.current && state.rollout && !state.loading);
  const robotPhase = ["play", "finished"].includes(state.phase);
  $("#play").disabled = $("#scrub").disabled = !ready || !robotPhase;
  $("#restart").disabled = !ready;
  document.querySelectorAll("[data-event]").forEach((el) => {
    el.disabled = !ready || !robotPhase;
  });
  $("#play").textContent =
    state.playing && state.phase === "play" ? "작업 일시정지" : "기록 재생";
  $("#play").setAttribute("aria-label", $("#play").textContent);
  $("#play").setAttribute(
    "aria-pressed",
    String(state.playing && state.phase === "play"),
  );
  $("#batchCycle").textContent = `묶음 ${state.cycle}`;
  $("#batchPhase").textContent = !state.effects
    ? "공급·배출 연출 꺼짐"
    : phaseNames[state.phase];
  const idx = { idle: 0, feed: 0, play: 1, finished: 1, push: 2, done: 3 }[
    state.phase
  ];
  document.querySelectorAll("#batchSteps li").forEach((el, i) => {
    el.classList.toggle("active", i === idx);
    el.classList.toggle("complete", i < idx);
    if (i === idx) el.setAttribute("aria-current", "step");
    else el.removeAttribute("aria-current");
  });
  const action = $("#batchAction");
  action.disabled = !ready || !state.effects || state.phase === "play";
  action.textContent = ["feed", "push"].includes(state.phase)
    ? state.playing
      ? "이송 일시정지"
      : "이송 계속"
    : state.phase === "finished"
      ? "작업 종료 후 배출"
      : state.phase === "done"
        ? "다음 묶음 공급"
        : state.phase === "play"
          ? "작업 기록 재생 대기"
          : "한 묶음 공급";
  $("#batchHint").textContent = !state.effects
    ? "공급·배출 없이 로봇 기록만 재생합니다."
    : {
        idle: "공급 버튼을 누르면 한 묶음이 작업 구역으로 들어옵니다.",
        feed: "물체가 작업 구역에 도착하면 벨트가 멈춥니다.",
        play: "벨트가 멈췄습니다. 기록 재생 버튼으로 로봇 작업을 확인하세요.",
        finished:
          "배출은 별도 연출이며 기록의 성공·실패 판정을 바꾸지 않습니다.",
        push: "벨트는 멈추고 밀대가 남은 물체를 B로 옮깁니다. 시각적 연출입니다.",
        done: "배출이 끝났습니다. 다음 묶음을 공급할 수 있습니다.",
      }[state.phase];
}
function setPlaying(p) {
  if (p && (!stage?.current || !state.rollout || state.loading)) return;
  if (p && state.phase === "finished") {
    stage.rest();
    stage.seek(0);
    setPhase("play");
  }
  if (p && state.phase === "idle" && !state.effects) setPhase("play");
  state.playing = p;
  controls();
}
function beginFeed() {
  if (!stage?.current || !state.rollout || state.loading) return;
  setPlaying(false);
  if (state.phase === "done") state.cycle++;
  stage.rest();
  stage.seek(0);
  setPhase(state.effects ? "feed" : "play");
  if (state.effects) {
    stage.feed(0);
    setPlaying(true);
  }
  syncPlayer();
}
function resetReplay() {
  if (!stage?.current || !state.rollout || state.loading) return;
  setPlaying(false);
  stage.rest();
  stage.seek(0);
  setPhase(state.effects ? "idle" : "play");
  if (state.effects) stage.feed(0);
  syncPlayer();
}
function tick(t) {
  const r = state.rollout,
    dt = Math.min(0.1, (t - last) / 1000) * state.speed;
  if (state.playing && r && stage?.current && !state.loading) {
    if (state.phase === "feed") {
      state.phaseT += dt;
      stage.feed(Math.min(1, state.phaseT / 3));
      if (state.phaseT >= 3) {
        setPhase("play");
        setPlaying(false);
      }
    } else if (state.phase === "play") {
      acc += dt;
      while (acc >= 1 / r.fps) {
        acc -= 1 / r.fps;
        if (stage.frame >= r.qpos.length - 1) {
          setPhase("finished");
          setPlaying(false);
          break;
        }
        stage.seek(stage.frame + 1);
      }
    } else if (state.phase === "push") {
      state.phaseT += dt;
      stage.push(Math.min(1, state.phaseT / 3));
      if (state.phaseT >= 3) {
        setPhase("done");
        setPlaying(false);
      }
    }
    syncPlayer();
  }
  last = t;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
$("#batchAction").onclick = () => {
  if (["feed", "push"].includes(state.phase)) setPlaying(!state.playing);
  else if (state.phase === "finished") {
    setPhase(stage.leftovers ? "push" : "done");
    setPlaying(state.phase === "push");
  } else beginFeed();
};
$("#play").onclick = () => setPlaying(!state.playing);
$("#restart").onclick = resetReplay;
$("#scrub").oninput = (e) => {
  if (!stage?.current || state.loading) return;
  setPlaying(false);
  setPhase("play");
  stage.seek(+e.target.value);
  syncPlayer();
  if (stage.frame === state.rollout.qpos.length - 1) {
    setPhase("finished");
    syncPlayer();
  }
};
$("#speed").onchange = (e) => {
  state.speed = +e.target.value;
};
$("#effects").onchange = (e) => {
  state.effects = e.target.checked;
  resetReplay();
};
$("#viewBtn").onclick = () => stage?.view(DEFAULT_VIEW);
$("#fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $(".console-layout").requestFullscreen();
  } catch {
    status(
      "Fullscreen is unavailable in this browser. You can still orbit and zoom the workcell.",
    );
  }
};
document.addEventListener("fullscreenchange", () =>
  $("#fullscreen").setAttribute(
    "aria-label",
    document.fullscreenElement ? "전체화면 종료" : "공장 전체화면",
  ),
);
window.addEventListener("keydown", (e) => {
  if (
    document.querySelector("dialog[open]") ||
    e.target.closest(
      "input,button,select,textarea,a,summary,[contenteditable],.trace-terminal",
    )
  )
    return;
  if (e.key.toLowerCase() === "v") stage?.view(DEFAULT_VIEW);
  if (e.key === " ") {
    e.preventDefault();
    if (state.phase === "idle" && state.effects) beginFeed();
    else if (!["done"].includes(state.phase)) setPlaying(!state.playing);
  }
});
function syncPlayer() {
  syncTrace();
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
  $("#time").textContent = `${clock(seconds)} / ${clock(total)} · step ${step}`;
  updateEventCursor(step);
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
    }${fail ? `<span class="chip warn">Failure / ${esc(fail.type)} @${fail.step}</span>` : ""}${r.success_step != null && step >= r.success_step ? '<span class="chip ok">✓ Task success</span>' : ["finished", "done"].includes(state.phase) && !r.success ? '<span class="chip bad">× Task incomplete</span>' : ""}`;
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
const recordIndex = new Map();
function populateRecords() {
  const groups = [];
  for (const [key, set] of Object.entries(state.results.sets)) {
    const entries = set.episodes.filter((ep) => ep.rollout);
    if (!entries.length) continue;
    const label = key.startsWith("q4")
      ? `Qwen · ${key.endsWith("C") ? "C / memory.md" : "D / AutoRAG"}`
      : `생수병 · ${key.slice(-1)}`;
    groups.push(
      `<optgroup label="${esc(label)}">${entries
        .map((ep) => {
          recordIndex.set(ep.rollout, { key, ep });
          return `<option value="${esc(ep.rollout)}">ep ${String(ep.job + 1).padStart(2, "0")} · init ${ep.init} · ${ep.success ? "성공" : "실패"}</option>`;
        })
        .join("")}</optgroup>`,
    );
  }
  $("#recordSelect").innerHTML = groups.join("");
  $("#recordSelect").onchange = (e) => {
    const record = recordIndex.get(e.target.value);
    if (!record) return;
    if (record.key.startsWith("q4")) {
      state.job = record.ep.job;
      state.cond = record.key.slice(-1);
      go("recover");
    } else {
      state.bottle = record.ep.rollout
        .split("/")
        .at(-1)
        .replace(/\.json$/, "");
      go("generalize");
    }
  };
}
function renderEpisode(r) {
  const path = `data/rollouts/${r.id}.json`;
  if (recordIndex.has(path)) $("#recordSelect").value = path;
  $("#episodeInfo").innerHTML =
    `<div class="episode-tag">TASK ${r.task_id} · INIT ${r.init} · ${esc(r.cond)}</div><div class="episode-task">${esc(r.task)}</div><span class="result ${r.success ? "ok" : "bad"}">기록 결과 · ${r.success ? "성공" : "실패"} · ${r.steps} steps${r.success_step != null ? ` · success_step ${r.success_step}` : ""}</span><div class="episode-source">${esc(r.id)} · ${r.qpos.length} frames · ${r.fps} fps<br />${esc(r.set.startsWith("q4") ? "qwen4-max" : "gpt-6-luna")} · ${esc(r.perception === "gdino" ? "Grounding DINO" : "시뮬레이터 정답 좌표")}</div>`;
}
function renderEvents(r) {
  if (!r) return;
  state.eventItems = [
    ...r.calls.map((c) => ({
      step: c.step || 0,
      type: c.when === "anomaly" ? "anomaly" : "plan",
      name: c.when === "anomaly" ? "복구" : "계획",
      text: c.reason || c.seen || c.when,
    })),
    ...r.failures
      .filter((f) => f.step != null)
      .map((f) => ({
        step: f.step,
        type: "failure",
        name: "실패",
        text: f.type,
      })),
    ...(r.success_step != null
      ? [
          {
            step: r.success_step,
            type: "success",
            name: "성공",
            text: "성공 (LIBERO 기록 판정)",
          },
        ]
      : []),
  ].sort((a, b) => a.step - b.step);
  const only = $("#failuresOnly").checked;
  $("#events").innerHTML =
    state.eventItems
      .map((ev, i) => ({ ev, i }))
      .filter(({ ev }) => !only || ["failure", "anomaly"].includes(ev.type))
      .map(
        ({ ev, i }) =>
          `<button class="event-row ${ev.type}" data-event="${i}" title="${esc(ev.text)}"><span class="event-time">${clock(ev.step / (r.stride * r.fps))}</span><span class="event-type">${ev.name}</span><span>${esc(ev.text.length > 105 ? ev.text.slice(0, 105) + "…" : ev.text)}</span></button>`,
      )
      .join("") || '<p class="muted">표시할 이벤트가 없습니다.</p>';
  document.querySelectorAll("[data-event]").forEach(
    (el) =>
      (el.onclick = () => {
        if (
          state.loading ||
          !stage?.current ||
          !["play", "finished"].includes(state.phase)
        )
          return;
        setPlaying(false);
        setPhase("play");
        stage.seek(
          Math.round(state.eventItems[+el.dataset.event].step / r.stride),
        );
        if (stage.frame === r.qpos.length - 1) setPhase("finished");
        syncPlayer();
      }),
  );
  updateEventCursor((stage?.frame || 0) * r.stride);
  controls();
}
function updateEventCursor(step) {
  let current = -1;
  (state.eventItems || []).forEach((ev, i) => {
    if (ev.step <= step) current = i;
  });
  document.querySelectorAll("[data-event]").forEach((el) => {
    const i = +el.dataset.event;
    el.classList.toggle("current", i === current);
    el.classList.toggle("future", state.eventItems[i].step > step);
  });
}
$("#failuresOnly").onchange = () => renderEvents(state.rollout);
async function play(path, autoplay = false) {
  const token = ++request;
  setPlaying(false);
  state.loading = true;
  state.rollout = null;
  state.curCall = null;
  controls();
  $("#overlay").innerHTML = "";
  $("#marks").innerHTML = "";
  $("#episodeInfo").innerHTML =
    '<p class="muted">작업 기록을 불러오는 중입니다…</p>';
  $("#events").innerHTML = '<p class="muted">기록을 불러오는 중입니다…</p>';
  renderCall();
  if (stage) status("Loading recorded episode…");
  try {
    const r = await getJSON(path);
    if (token !== request) return;
    if (!stage) {
      renderEpisode(r);
      state.rollout = r;
      renderEvents(r);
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
    renderEpisode(r);
    renderEvents(r);
    stage.rest();
    stage.seek(0);
    state.cycle = 1;
    setPhase(state.effects ? "idle" : "play");
    if (state.effects) stage.feed(0);
    syncPlayer();
    renderCall();
    status("");
    state.loading = false;
    controls();
    if (autoplay) beginFeed();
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
      '<p class="muted">기록을 선택하고 재생하면 해당 시점의 판단이 표시됩니다.</p>';
    return;
  }
  const kind =
    {
      start: "초기 계획",
      subtask_start: "다음 작업",
      anomaly: "실패 → 복구",
    }[c.when] || c.when;
  box.innerHTML = `<div class="call-h"><b>${esc(kind)}</b><span>STEP ${c.step}${c.model ? ` · ${esc(c.model)}` : ""}${c.latency_s ? ` · ${c.latency_s.toFixed(1)}s` : ""}</span></div>${c.seen ? `<p><em>관측</em>${esc(c.seen)}</p>` : ""}${c.reason ? `<p><em>판단</em>${esc(c.reason)}</p>` : ""}${c.query ? `<details ${c.when === "anomaly" ? "open" : ""}><summary>Memory retrieval · ${c.n_retrieved ?? 0} results</summary><p class="q">${esc(c.query)}</p>${c.lesson ? `<div class="lesson">${esc(c.lesson)}</div>` : ""}${(c.cards || []).map(card).join("")}${c.advice ? `<div class="advice"><b>Memory advisor</b><br />${esc(c.advice)}</div>` : ""}</details>` : ""}${c.code ? `<details><summary>실행된 로봇 코드</summary><pre>${esc(c.code)}</pre></details>` : ""}`;
}
function card(k) {
  return `<div class="card ${k.recovered ? "rec" : ""}"><div class="card-h">${esc(k.pattern || k.layer || "Experience")}<span>${k.hits ? `USED ${k.hits}×` : k.recovered ? "RECOVERED" : "EXPERIENCE"}</span></div>${esc(k.text)}<span class="card-id" title="${esc(k.id)}">${esc(k.id)}</span></div>`;
}
function bar(label, a, n, cls = "") {
  return `<div class="bar ${cls}"><span class="bl">${esc(label)}</span><span class="bt"><i style="width:${pct(a, n)}"></i></span><b>${a}/${n}</b></div>`;
}
function conditions(type) {
  const q = type === "qwen";
  return `<details class="conditions"><summary>실험 조건 · 출처</summary><dl><dt>Orchestrator</dt><dd>${q ? "qwen4-max; D advisor qwen3.8-flash" : "gpt-6-luna (separate experiment)"}</dd><dt>Perception</dt><dd>${q ? "Grounding DINO camera perception" : "Simulator ground-truth coordinates as input"}</dd><dt>Episodes</dt><dd>${q ? "20 paired episodes per condition · 15 unique init IDs" : "50 episodes per condition · water bottle"}</dd><dt>Memory</dt><dd>${q ? "C: static memory.md; D: AutoRAG, k=300" : "B: none; C: memory.md; D: AutoRAG"}. Update/freeze status is not included in this export.</dd><dt>Source</dt><dd>${q ? "nor190_q4max_think / C & D_k300" : "nor181 / B, C & D"}</dd><dt>Replay</dt><dd>Recorded joint states. Factory backdrop, belt feed and pusher are illustrative. Goal indicators use simulator scoring.</dd></dl></details>`;
}
function recoverPanel() {
  const { q4_C: C, q4_D: D } = state.results.sets;
  const ep = (s) => s.episodes.find((e) => e.job === state.job);
  $("#panel").innerHTML =
    `<div class="panel-kicker">Qwen · AutoRAG</div><h2>실패·복구 기록 비교</h2><p class="lead">같은 조건의 20개 에피소드에서 <b>정적 memory.md</b>와 <b>AutoRAG 검색 기억</b>을 비교합니다.</p><div class="metric-pair"><div><small>C / STATIC MEMORY</small><b>${pct(C.success, C.n)}</b><span>${C.success} of ${C.n} successful</span></div><div><small>D / AUTORAG MEMORY</small><b class="accent">${pct(D.success, D.n)}</b><span>${D.success} of ${D.n} successful</span></div></div><p class="note">qwen4-max · Grounding DINO · 20 episodes / condition</p><div class="sub">비교할 에피소드 <span>● C / ● D</span></div><div class="grid">${C.episodes
      .map((c) => {
        const d = D.episodes.find((e) => e.job === c.job);
        return `<button class="cell ${state.job === c.job ? "sel" : ""}" data-job="${c.job}" aria-pressed="${state.job === c.job}" aria-label="Episode ${c.job + 1}, initial state ${c.init}, C ${c.success ? "success" : "incomplete"}, D ${d.success ? "success" : "incomplete"}"><span>${String(c.job + 1).padStart(2, "0")}</span><span class="cell-outcomes"><i class="${c.success ? "ok" : "bad"}"></i><i class="${d.success ? "ok" : "bad"}"></i></span></button>`;
      })
      .join(
        "",
      )}</div><div class="seg"><button data-cond="C" class="${state.cond === "C" ? "on" : ""}" aria-pressed="${state.cond === "C"}">C / Static memory<small>${ep(C).success ? "✓ SUCCESS" : "× INCOMPLETE"}</small></button><button data-cond="D" class="${state.cond === "D" ? "on" : ""}" aria-pressed="${state.cond === "D"}">D / AutoRAG<small>${ep(D).success ? "✓ SUCCESS" : "× INCOMPLETE"}</small></button></div><div class="sub">오케스트레이터 판단 <span>EP ${String(state.job + 1).padStart(2, "0")}</span></div><div id="callbox" class="callbox"></div>${conditions("qwen")}<p class="foot">Recorded LIBERO task 0 · SmolVLA + code skills.<br />Success means the full task completed, not that each recovery succeeded.</p>`;
  $("#panel")
    .querySelectorAll("[data-job]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          state.job = +b.dataset.job;
          recoverPanel();
          playCurrent();
        }),
    );
  $("#panel")
    .querySelectorAll("[data-cond]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          state.cond = b.dataset.cond;
          recoverPanel();
          playCurrent();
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
    `<div class="panel-kicker">별도 일반화 실험</div><h2>새 물체 · 생수병 실험</h2><p class="lead">A taller, less stable water bottle. A memory library built from <b>can episodes</b>. Explore this separate transfer experiment.</p>${bar("B / No memory", S.bottle_B.success, 50)}${bar("C / Static memory", S.bottle_C.success, 50, "c")}${bar("D / AutoRAG", S.bottle_D.success, 50, "d")}<p class="note">gpt-6-luna · simulator coordinates · 50 episodes / condition<br />Fisher two-sided: D vs C p = 0.023 · D vs B p = 0.24. These results do not establish transfer to real robots.</p><div class="sub">Explore recorded attempts</div><div class="seg wrap">${items.map(([id, l, sub]) => `<button data-ro="${id}" class="${state.bottle === id ? "on" : ""}" aria-pressed="${state.bottle === id}">${l}<small>${sub}</small></button>`).join("")}</div><div class="sub">오케스트레이터 판단</div><div id="callbox" class="callbox"></div>${conditions("bottle")}<div class="sub">On the workbench <span>PLACEMENT ONLY</span></div><div class="gallery">${[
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
          play(`data/rollouts/${state.bottle}.json`);
        }),
    );
  renderCall();
}
async function libraryPanel() {
  const token = navigation;
  $("#panel").innerHTML =
    '<div class="panel-kicker">기록된 검색 결과</div><h2>경험 라이브러리</h2><p class="muted" role="status">Reading cards returned in the recorded runs…</p>';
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
      `<div class="panel-kicker">기록된 검색 결과</div><h2>경험 라이브러리</h2><p class="lead">Failures, recovery attempts, outcomes, and lessons. These are the <b>experience cards actually returned</b> by AutoRAG in the recorded Qwen runs.</p><div class="pipeline"><span>Failure</span><span>→</span><b>Retrieve</b><span>→</span><span>Try again</span></div><div class="kpis"><div><b>${L.cards.length}</b><span>unique returned cards</span></div><div><b>${L.queries}</b><span>failure-time queries</span></div><div><b>20</b><span>D episodes indexed here</span></div></div><label class="search-label" for="libQ">경험 카드 검색</label><input id="libQ" type="search" placeholder="grasp, collision, code_skills 등 검색" autocomplete="off" /><div class="search-count" id="searchCount" role="status"></div><div id="libList" class="lib"></div><p class="foot">Source: nor190_q4max_think / D_k300.<br />qwen4-max · Grounding DINO · AutoRAG k=300. Search filters this exported subset locally; it does not send a live AutoRAG query.</p>`;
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
    '<div class="panel-kicker">추가 실험 대기</div><h2>지속 학습 기록</h2><p class="muted">Checking for exported learning results…</p>';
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
    `<div class="panel-kicker">추가 실험 대기</div><h2>지속 학습 기록</h2><p class="lead">The proposed loop writes each new failure and recovery back into memory, so the next episode can retrieve it. <b>No VLA retraining.</b></p><div class="pipeline"><span>Attempt</span><span>→</span><b>Remember</b><span>→</span><span>Retrieve</span></div><div class="sub">Learning phase / growing memory</div>${chart}<div class="sub">Evaluation / frozen memory</div>${L?.frozen ? bar(L.frozen.label || "Frozen memory", L.frozen.success, L.frozen.n, "d") : '<p class="muted">No frozen evaluation has been exported.</p>'}${L?.notes ? `<p class="note">${esc(L.notes)}</p>` : ""}<p class="foot">Learning and evaluation are separate phases. Improvement is measured only after freezing memory and comparing against the same evaluation conditions.</p>`;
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
  $("#inspector").dataset.mode = step;
  $("#experimentDetails").open = ["library", "learning"].includes(step);
  if (["library", "learning"].includes(step))
    $("#advancedSettings").open = true;
  $("#inspector").scrollTop = 0;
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
    populateRecords();
    go(location.hash.slice(1) || "recover");
  } catch {
    $("#panel").innerHTML =
      '<h2>Could not load experiments.</h2><p class="muted">Check your connection and try again.</p><button class="error-action" id="retry">Reload data</button>';
    $("#retry").onclick = start;
  }
}
memoryBrowser = createMemoryBrowser({
  button: $("#memoryOpen"),
  loadCards: () => getJSON("data/memory-library.json"),
  onOpen: () => setPlaying(false),
});
tracePanel = createTracePanel($("#traceHost"), {
  onSeek: seekTrace,
  onMemory: ({ cardId } = {}) => memoryBrowser.open(cardId ? { cardId } : {}),
});
syncTrace();
start();
window.__demo = { stage, state, setPhase, setPlaying };
