// Written 2026-12-10. Recorded robot motion, with optional illustrative factory effects.
import { Stage, DEFAULT_VIEW } from "./stage.js";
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
  demo: { status: "pending" },
  demoView: "actual",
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
    '<img class="stage-fallback" src="objects/alone_cola_can_zoom_v2.jpg" alt="콜라 캔 배치 참고 이미지" />';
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
function setPhase(p) {
  state.phase = p;
  state.phaseT = 0;
  acc = 0;
  if (p === "play") stage?.rest();
  $("#phase").textContent = `묶음 ${state.cycle} · ${phaseNames[p]}`;
  controls();
}
function controls() {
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
    seekTo(0);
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
  seekTo(0);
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
  seekTo(0);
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
      if (state.hold) {
        state.hold.t += dt;
        if (state.hold.t >= state.hold.stages.length * HOLD) {
          state.hold = null;
          state.nextCall++;
        }
      } else if (dueCall(r)) startHold(r);
      else {
        acc += dt;
        while (acc >= 1 / r.fps) {
          acc -= 1 / r.fps;
          if (stage.frame >= r.qpos.length - 1) {
            setPhase("finished");
            setPlaying(false);
            break;
          }
          stage.seek(stage.frame + 1);
          if (dueCall(r)) {
            acc = 0;
            break;
          }
        }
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
  seekTo(+e.target.value);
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
// Drag handles: right column width and schema/terminal split, kept in localStorage for recording sessions.
const layoutEl = $(".console-layout"),
  schemaEl = $("#schema");
const sizers = {
  rightW: {
    el: $("#splitV"),
    key: "ui.rightW",
    apply: (v) => (layoutEl.style.gridTemplateColumns = v ? `minmax(0, 1fr) ${v}px` : ""),
    fromPointer: (e) => layoutEl.getBoundingClientRect().right - e.clientX,
    current: () => $("#inspector").getBoundingClientRect().width,
    clamp: (v) => Math.min(Math.max(v, 320), innerWidth - 360),
    sign: -1, // ArrowLeft widens the right column
  },
  schemaH: {
    el: $("#splitH"),
    key: "ui.schemaH",
    apply: (v) => {
      schemaEl.style.height = v ? `${v}px` : "";
      schemaEl.classList.toggle("sized", !!v);
    },
    fromPointer: (e) => e.clientY - schemaEl.getBoundingClientRect().top,
    current: () => schemaEl.getBoundingClientRect().height,
    clamp: (v) => Math.min(Math.max(v, 140), $("#inspector").getBoundingClientRect().height - 90),
    sign: 1,
  },
};
for (const s of Object.values(sizers)) {
  const set = (v, save) => {
    s.apply(v && s.clamp(v));
    if (save) v ? localStorage.setItem(s.key, String(Math.round(s.clamp(v)))) : localStorage.removeItem(s.key);
  };
  const saved = Number(localStorage.getItem(s.key));
  if (saved) set(saved);
  s.el.onpointerdown = (e) => {
    e.preventDefault();
    s.el.setPointerCapture(e.pointerId);
    s.el.classList.add("dragging");
    s.el.onpointermove = (m) => set(s.fromPointer(m));
    s.el.onpointerup = (u) => {
      set(s.fromPointer(u), true);
      s.el.classList.remove("dragging");
      s.el.onpointermove = s.el.onpointerup = null;
    };
  };
  s.el.ondblclick = () => set(0, true);
  s.el.onkeydown = (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    set(s.current() + d * s.sign * 20, true);
  };
}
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
    e.target.closest("input,button,select,textarea,a,summary,[contenteditable]")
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
  renderTerminal();
  const fail = r.failures
    .filter((f) => f.step != null && f.step <= step)
    .at(-1);
  const done = r.goal?.[Math.min(r.goal.length - 1, stage.frame)];
  const key = `${r.id}:${cur}:${fail?.step}:${done?.join()}:${step >= r.success_step}:${state.phase}:${state.step}:${state.demoView}`;
  if (key === state.overlayKey) return;
  state.overlayKey = key;
  $("#overlay").innerHTML =
    `${state.step === "generalize" && state.demoView === "historical" ? '<span class="chip warn">이전 생수병 실험 기록</span>' : ""}<span class="chip">${esc(r.cond)} / ${esc(recordedPerception(r))}</span><span class="chip">INIT ${r.init} · ${esc(recordedModel(r))}</span><span class="chip task">${esc(r.task)}</span>${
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
// Terminal = the recorded calls[] of this rollout, revealed up to the current step. Nothing is called live.
const SKILLS = new Set(["grasp", "place_in", "open_gripper", "close_gripper", "move_to", "move_above", "locate", "locate_px", "detect", "vla", "check_grasp", "check_goal"]);
function skillChain(code) {
  const seq = [];
  for (const [, f] of String(code || "").matchAll(/\b([a-z_]+)\(/g))
    if (SKILLS.has(f) && seq.at(-1) !== f) seq.push(f);
  return seq.length > 4 ? [...seq.slice(0, 4), "…"] : seq;
}
const HOLD = 0.9; // seconds per agent stage while the robot waits for a call (shortened from the recorded latency)
const failKo = { grasp_miss: "집기 실패(빈손)", drop: "떨어뜨림" };
function termEntries(r) {
  const row = (s, tag, cls, text) =>
    `<span class="t-time">${clock(s / (r.stride * r.fps))}</span> <span class="t-tag ${cls}">${tag}</span> ${text}`;
  const kind = { start: "초기 계획", subtask_start: "다음 작업 계획", anomaly: "복구 계획" };
  const out = r.failures
    .filter((f) => f.step != null)
    .map((f) => ({ step: f.step, rank: 0, kind: "fail", html: row(f.step, "실패", "fail", `<span class="t-bad">${esc(f.type)}</span>`) }));
  r.calls.forEach((c, i) => {
    const s = c.step || 0,
      model = c.model || recordedModel(r),
      qwen = /^qwen/.test(model),
      push = (st, html) => out.push({ step: s, rank: 1, kind: "call", i, st, html });
    if (c.query) {
      const by = {};
      for (const k of c.cards || [])
        if (k.pattern && k.pattern !== "none") by[k.pattern] = (by[k.pattern] || 0) + 1;
      const mix = Object.entries(by).map(([k, n]) => `${esc(k)} ${n}`).join(" · ");
      const why = { start: "시작", subtask_start: "다음 작업", anomaly: "실패 상황" }[c.when] || c.when;
      push("rag", row(s, "AutoRAG", "rag", `${esc(why)} 경험 검색 → 카드 ${(c.cards || []).length}장${c.when === "anomaly" && mix ? ` <span class="t-dim">${mix}</span>` : ""}`));
      if (c.advice && r.cond !== "B") {
        const advisor = c.advisor_model || r.advisor_model ||
          (r.set.startsWith("q4") && r.cond === "D" ? "qwen3.8-flash" : "모델 미기록"),
          advisorQwen = /^qwen/.test(advisor);
        push("adv", row(s, advisorQwen ? "Qwen" : "LLM", advisorQwen ? "qwen" : "llm", `${esc(advisor)} · 경험 요약 조언`));
      }
    }
    const chain = skillChain(c.code);
    push(
      "plan",
      row(s, qwen ? "Qwen" : "LLM", qwen ? "qwen" : "llm", `${esc(model)} · ${esc(kind[c.when] || c.when)}${c.latency_s != null ? ` <span class="t-dim">${c.latency_s.toFixed(1)}s</span>` : ""}`) +
        (chain.length ? `\n        <span class="t-dim">└</span> <span class="t-code">${chain.map(esc).join(" → ")}</span>` : ""),
    );
  });
  const end = r.success_step ?? (r.qpos.length - 1) * r.stride;
  out.push({ step: end, rank: 2, kind: "done", html: r.success ? row(end, "성공", "ok", "작업 완료 <span class=\"t-dim\">LIBERO 판정</span>") : row(end, "미완료", "fail", "작업 미완료 <span class=\"t-dim\">LIBERO 판정</span>") });
  // Stable sort: at one step, failure first, then each call's own AutoRAG → advisor → orchestrator lines in recorded order.
  return out.sort((a, b) => a.step - b.step || a.rank - b.rank);
}
// Jumping (scrub, event click, restart) marks earlier calls as handled; only calls reached by playing get the staged hold.
function seekTo(f) {
  const r = state.rollout;
  stage.seek(f);
  state.hold = null;
  state.nextCall = f === 0 || !r ? 0 : r.calls.filter((c) => (c.step || 0) <= f * r.stride).length;
}
function dueCall(r) {
  return state.nextCall < r.calls.length && (r.calls[state.nextCall].step || 0) <= stage.frame * r.stride;
}
const callStages = (c) => [c.when === "anomaly" ? "fail" : "observe", ...(c.query ? ["rag"] : []), ...(c.query && c.advice ? ["adv"] : []), "plan"];
function startHold(r) {
  state.hold = { i: state.nextCall, t: 0, stages: callStages(r.calls[state.nextCall]) };
}
const holdStage = (h) => h.stages[Math.min(h.stages.length - 1, Math.floor(h.t / HOLD))];
function renderTerminal() {
  const r = state.rollout,
    log = $("#termLog");
  if (!r) {
    state.termKey = null;
    renderSchema(null, "idle");
    log.innerHTML = state.step === "generalize" && state.demoView === "actual"
      ? '<p class="t-dim">TASK 105 · 실제 실행 기록 대기</p>'
      : '<p class="t-dim">기록을 불러오는 중…</p>';
    return;
  }
  if (state.termFor !== r) {
    state.termFor = r;
    state.term = termEntries(r);
  }
  const step = stage?.current ? stage.frame * r.stride : Infinity,
    h = state.hold,
    cur = h && holdStage(h),
    ended = r.success_step != null ? step >= r.success_step : ["finished", "done"].includes(state.phase) || step === Infinity;
  const shown = state.term.filter((e) =>
    e.kind === "fail" ? e.step <= step
    : e.kind === "done" ? ended
    : e.i < state.nextCall || (h && e.i === h.i && h.stages.indexOf(e.st) <= h.stages.indexOf(cur)),
  );
  const sst = cur || (ended ? (r.success ? "done" : "end") : state.nextCall > 0 ? "exec" : "idle");
  const key = `${r.id}:${shown.length}:${sst}`;
  if (key === state.termKey) return;
  state.termKey = key;
  renderSchema(r, sst);
  const mem = r.set.startsWith("q4")
    ? r.cond === "D" ? "AutoRAG Agent (k=300)" : "memory.md (정적)"
    : { B: "없음", C: "memory.md (정적)", D: "AutoRAG" }[r.cond] || r.cond;
  const head = `<span class="t-dim">$ robomem replay · 녹화 기록 재생 (실시간 호출 아님)\n  기억: ${esc(mem)} · 조건 ${esc(r.cond)} · init ${r.init}</span>`;
  log.innerHTML = `<pre>${[head, ...shown.map((e) => e.html)].join("\n")}\n<span class="t-cursor">▌</span></pre>`;
  log.scrollTop = log.scrollHeight;
}
// System map from the team deck (도헌, #autorag_hackathon 2026-12-10 16:05): same boxes and wires, drawn here as SVG.
// [x, y, w, h, title, color]; b blue, o orange (memory), p purple (orchestrator), r red (failure), g green (success)
const MAP_BOX = {
  rollout: [22, 14, 106, 58, "로봇 롤아웃", "b"],
  record: [142, 14, 106, 58, "판마다 기록", "b"],
  extract: [262, 14, 106, 58, "사건·복구\n추출", "b"],
  card: [382, 14, 106, 58, "기억 카드 .md", "b"],
  index: [356, 104, 132, 58, "AutoRAG 색인", "o"],
  task: [22, 226, 106, 64, "과제 지시", "b"],
  orch: [160, 226, 172, 64, "Qwen 오케스트레이터", "p"],
  search: [372, 226, 116, 64, "기억 검색", "o"],
  newcard: [22, 358, 106, 64, "새 기억 카드", "g"],
  exec: [160, 358, 172, 64, "실행", "b"],
  fail: [372, 358, 116, 64, "실패 감지", "r"],
};
// [path, color, label, label x, label y, anchor]
const MAP_EDGE = {
  rr: ["M128 43H142", "b"],
  re: ["M248 43H262", "b"],
  ec: ["M368 43H382", "b"],
  ci: ["M435 72V104", "o"],
  is: ["M390 162V226", "o", "비슷한 카드", 384, 196, "end"],
  to: ["M128 258H160", "p"],
  so: ["M372 258H332", "o", "조언", 352, 247, "middle"],
  ox: ["M246 290V358", "p", "코드", 253, 326, "start"],
  xf: ["M332 390H372", "r"],
  fs: ["M430 358V290", "r", "다시 검색", 437, 326, "start"],
  xn: ["M160 390H128", "g", "성공", 144, 379, "middle"],
  loop: ["M22 390H10V43H22", "g"],
};
const OFFLINE = { b: ["rollout", "record", "extract", "card", "index"], e: ["rr", "re", "ec", "ci"] };
function arrowHead(d) {
  let x = 0, y = 0, px = 0, py = 0;
  for (const [, cmd, a, b] of d.matchAll(/([MHV])([\d.]+)(?: ([\d.]+))?/g)) {
    [px, py] = [x, y];
    if (cmd === "M") [x, y] = [+a, +b];
    else if (cmd === "H") x = +a;
    else y = +a;
  }
  const dx = Math.sign(x - px), dy = Math.sign(y - py), s = 7, w = 4.5;
  return `M${x} ${y}L${x - dx * s - dy * w} ${y - dy * s + dx * w}L${x - dx * s + dy * w} ${y - dy * s - dx * w}Z`;
}
const titleSpans = (t, cx) => {
  const lines = t.split("\n");
  return lines.map((l, i) => `<tspan x="${cx}" dy="${i ? 1.15 : -0.575 * (lines.length - 1)}em">${esc(l)}</tspan>`).join("");
};
function buildMap() {
  const edges = Object.entries(MAP_EDGE).map(([k, [d, c, label, lx, ly, anchor]]) =>
    `<g class="ed c-${c}" data-e="${k}"><path class="ln" d="${d}"/><path class="hd" d="${arrowHead(d)}"/>${label ? `<text x="${lx}" y="${ly}" text-anchor="${anchor}">${label}</text>` : ""}</g>`);
  const boxes = Object.entries(MAP_BOX).map(([k, [x, y, w, h, t, c]]) =>
    `<g class="bx c-${c}" data-n="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><text y="${y + h / 2}">${titleSpans(t, x + w / 2)}</text></g>`);
  $("#schMap").innerHTML = `<text class="lane" x="22" y="121">↑ 기억 만들기 · 오프라인</text><path class="lane-line" d="M22 137H340"/><text class="lane" x="22" y="157">↓ 일하며 배우기 · 온라인</text>${edges.join("")}${boxes.join("")}<g class="badge c-p" data-b="qwen"><rect x="263" y="217" width="66" height="18" rx="9"/><text x="296" y="226">Qwen API</text></g><g class="badge c-o" data-b="rag"><rect x="402" y="217" width="90" height="18" rx="9"/><text x="447" y="226">AutoRAG Agent</text></g>`;
}
buildMap();
function setMapTitle(k, t) {
  const [x, , w] = MAP_BOX[k],
    el = $(`#schMap [data-n="${k}"] text`);
  if (el.dataset.t !== t) (el.dataset.t = t), (el.innerHTML = titleSpans(t, x + w / 2));
}
// boxes and wires that light up for one playback stage of a recorded call
function mapStage(c, st, mem) {
  const md = mem === "md";
  return {
    observe: { b: [c?.when === "start" ? "task" : "exec"], e: [] },
    fail: { b: ["fail"], e: ["xf"] },
    rag: { b: ["search", "index"], e: ["is", ...(c?.when === "anomaly" ? ["fs"] : [])] },
    adv: { b: ["search"], e: ["so"] },
    plan: { b: ["orch", ...(md ? ["search"] : [])], e: [...(c?.when === "start" ? ["to"] : []), ...(c?.query || md ? ["so"] : [])] },
    exec: { b: ["exec"], e: ["ox"] },
    done: { b: ["exec", "newcard"], e: ["xn", "loop"] },
    end: { b: ["fail"], e: [] },
  }[st] || { b: [], e: [] };
}
function renderSchema(r, sst) {
  const advisor = r?.cond === "B" ? "미사용" : r?.cond === "C" ? "미사용 · memory.md" : r?.conditions?.advisor_model || r?.advisor_model || (r?.set === "q4_D" ? "qwen3.8-flash" : "모델 미기록");
  $("#agentIdentity").innerHTML = `<span><b>Agent 01</b> ${esc(r ? recordedModel(r) : "기록 대기")}</span><span><b>Agent 02</b> ${esc(r ? advisor : "기록 대기")}</span>`;
  const box = $("#schema"),
    h = state.hold,
    c = r?.calls[h ? h.i : Math.max(0, state.nextCall - 1)],
    qwen = /^qwen/.test(c?.model || recordedModel(r)),
    mem = !r || r.calls.some((x) => x.query) ? "rag" : r.cond === "B" ? "none" : "md";
  box.dataset.stage = sst;
  // everything already played: finished calls, then the finished stages of the call being held
  const hist = [];
  if (r) {
    for (let i = 0; i < state.nextCall; i++) for (const s of [...callStages(r.calls[i]), "exec"]) hist.push(mapStage(r.calls[i], s, mem));
    if (h) for (const s of h.stages.slice(0, h.stages.indexOf(sst))) hist.push(mapStage(r.calls[h.i], s, mem));
  }
  if (mem !== "none") hist.push(OFFLINE);
  const cur = mapStage(c, sst, mem),
    visB = new Set(hist.flatMap((x) => x.b)),
    visE = new Set(hist.flatMap((x) => x.e)),
    step = r && stage?.current ? stage.frame * r.stride : 0,
    recovered = !!r?.failures.some((f) => f.step != null && f.step <= step);
  $("#schMap").querySelectorAll(".bx").forEach((n) => {
    const k = n.dataset.n;
    n.classList.toggle("cur", cur.b.includes(k));
    n.classList.toggle("vis", visB.has(k));
    n.classList.toggle("off", mem === "none" && (k === "search" || k === "index"));
  });
  $("#schMap").querySelectorAll(".ed").forEach((n) => {
    n.classList.toggle("on", cur.e.includes(n.dataset.e));
    n.classList.toggle("vis", visE.has(n.dataset.e));
  });
  $('#schMap [data-n="exec"]').classList.toggle("ok", sst === "done" || (sst === "exec" && recovered));
  setMapTitle("orch", qwen ? "Qwen 오케스트레이터" : "LLM 오케스트레이터");
  setMapTitle("search", { rag: "기억 검색", md: "memory.md\n읽기", none: "기억 없음" }[mem]);
  setMapTitle("index", { rag: "AutoRAG 색인", md: "memory.md", none: "색인 없음" }[mem]);
  const qb = $('#schMap [data-b="qwen"]'),
    rb = $('#schMap [data-b="rag"]');
  qb.toggleAttribute("hidden", !qwen);
  rb.toggleAttribute("hidden", mem !== "rag");
  qb.classList.toggle("on", visB.has("orch") || cur.b.includes("orch"));
  rb.classList.toggle("on", visB.has("search") || cur.b.includes("search"));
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
      : `이전 생수병 실험 · ${key.slice(-1)}`;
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
      go("generalize", { historical: true });
    }
  };
}
function renderEpisode(r) {
  const path = `data/rollouts/${r.id}.json`;
  if (recordIndex.has(path)) $("#recordSelect").value = path;
  else $("#recordSelect").selectedIndex = -1;
  if (state.step === "generalize") generalizePanel();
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
        seekTo(Math.round(state.eventItems[+el.dataset.event].step / r.stride));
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
  $("#events").innerHTML = '<p class="muted">기록을 불러오는 중입니다…</p>';
  renderCall();
  renderTerminal();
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
      state.nextCall = r.calls.length;
      renderTerminal();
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
    seekTo(0);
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
// New-object runs are loaded only from the actual task-105 export manifest.
function recordedModel(r) {
  return r?.model || r?.orchestrator_model || r?.calls?.find((c) => c.model)?.model ||
    (r?.set?.startsWith("q4") ? "qwen4-max" : r?.set?.startsWith("bottle") ? "gpt-6-luna" : "모델 미기록");
}
function recordedPerception(r) {
  const mode = r?.perception;
  if (mode === "gdino" || mode === "dino") return "Grounding DINO";
  if (["gt", "ground_truth", "sim", "simulator", "sim_gt"].includes(mode) || r?.set?.startsWith("bottle"))
    return "시뮬레이터 정답 좌표";
  return mode || "지각 조건 미기록";
}
async function clearRecordedReplay() {
  const token = ++request;
  setPlaying(false);
  state.rollout = null;
  state.loading = false;
  state.hold = null;
  state.nextCall = 0;
  state.curCall = null;
  state.termFor = null;
  state.termKey = null;
  state.overlayKey = null;
  $("#overlay").innerHTML = '<span class="chip">TASK 105 · 콜라 캔과 AutoRAG 가방을 모두 바구니에 담기</span>';
  $("#marks").innerHTML = "";
  $("#events").innerHTML = '<p class="muted">실행 기록 대기</p>';
  $("#time").textContent = "00:00 / 00:00";
  $("#scrub").value = 0;
  $("#scrub").max = 0;
  $("#recordSelect").selectedIndex = -1;
  setPhase("idle");
  $("#phase").textContent = "TASK 105 · 실행 기록 대기";
  renderTerminal();
  await loadQueue.catch(() => {});
  if (token === request) stage?.clear();
}
async function loadTwoObjectDemo() {
  const nav = navigation,
    demoRequest = state.demoRequest = (state.demoRequest || 0) + 1,
    active = () => nav === navigation && demoRequest === state.demoRequest && state.demoView === "actual";
  state.demoView = "actual";
  state.demo = { status: "pending" };
  status("TASK 105 · 실제 실행 기록을 확인하고 있습니다…");
  generalizePanel();
  await clearRecordedReplay();
  if (!active()) return;
  try {
    cache.delete("data/two-object-demo.json");
    const manifest = await getJSON("data/two-object-demo.json");
    if (!active()) return;
    if (manifest.status !== "recorded" || !/^data\/rollouts\/[\w.-]+\.json$/.test(manifest.rollout || "")) {
      state.demo = { ...manifest, status: "pending" };
      generalizePanel();
      status("TASK 105 · 실행 기록 대기");
      return;
    }
    cache.delete(manifest.rollout);
    const r = await getJSON(manifest.rollout);
    if (!active()) return;
    if (Number(r.task_id) !== 105 || !Array.isArray(r.qpos) || !r.qpos.length)
      throw new Error("task 105 실행 기록을 확인할 수 없습니다.");
    state.demo = { ...manifest, status: "recorded", record: r };
    generalizePanel();
    await play(manifest.rollout);
  } catch {
    if (!active()) return;
    state.demo = { status: "pending" };
    await clearRecordedReplay();
    if (!active()) return;
    generalizePanel();
    status("TASK 105 · 실행 기록 대기");
  }
}
function generalizePanel() {
  const r = state.demo.record,
    historical = state.demoView === "historical",
    ready = state.demo.status === "recorded" && r,
    title = '<div class="panel-kicker">일반화 · TASK 105</div><h2>콜라 캔과 AutoRAG 가방을 모두 바구니에 담기</h2>',
    summary = historical
      ? '<p class="note"><b>이전 생수병 실험 기록</b> · gpt-6-luna · 시뮬레이터 정답 좌표</p>'
      : ready
        ? `<p class="note"><b>실제 실행 기록 · ${r.success === true ? "성공" : r.success === false ? "미완료" : "결과 미기록"}</b><br />${esc(recordedModel(r))} · ${esc(recordedPerception(r))}<br />${esc(r.steps ?? "–")} steps · ${esc(r.cond || "조건 미기록")} · 1회 실행</p>`
        : '<p class="note"><b>실행 기록 대기</b> · 실제 로봇 시뮬레이션 기록을 연결합니다.</p>',
    actions = `<div class="seg wrap"><button id="demoReload">${historical ? "새 물체 작업 보기" : "실행 기록 새로고침"}</button><button id="demoHistory">이전 생수병 실험 기록</button></div>`;
  $("#generalizeOverview").innerHTML = title + summary + actions;
  $("#generalizeOverview").hidden = false;
  $("#demoReload").onclick = () => loadTwoObjectDemo();
  $("#demoHistory").onclick = () => {
    state.demoRequest = (state.demoRequest || 0) + 1;
    state.demoView = "historical";
    generalizePanel();
    play(`data/rollouts/${state.bottle}.json`);
  };
  const S = state.results.sets;
  $("#panel").innerHTML = `${title}${summary}<details><summary>이전 생수병 실험 결과</summary>${bar("B / No memory", S.bottle_B.success, 50)}${bar("C / Static memory", S.bottle_C.success, 50, "c")}${bar("D / AutoRAG", S.bottle_D.success, 50, "d")}<p class="note">gpt-6-luna · 시뮬레이터 정답 좌표 · 조건별 50회</p>${conditions("bottle")}</details><div id="callbox" class="callbox"></div>`;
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
function go(step, { historical = false } = {}) {
  if (!state.results) return;
  if (!["library", "recover", "generalize", "learning"].includes(step))
    step = "recover";
  navigation++;
  state.step = step;
  document.body.dataset.mode = step;
  $("#generalizeOverview").hidden = step !== "generalize";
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
    state.demoView = historical ? "historical" : "actual";
    if (historical) {
      generalizePanel();
      play(`data/rollouts/${state.bottle}.json`);
    } else loadTwoObjectDemo();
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
  $("#controls").scrollTop = 0;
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
createMemoryBrowser({
  button: $("#memoryOpen"),
  loadCards: () => getJSON("data/memory-library.json"),
  onOpen: () => setPlaying(false),
});
start();
window.__demo = { stage, state, setPhase, setPlaying };
