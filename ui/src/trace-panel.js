// Authored 2026-12-10. Visualizes exported calls; it never executes the displayed code.
import "./trace-panel.css";

const timeLabel = (step, rollout) => {
  const seconds =
    step / Math.max(1, (rollout?.stride || 1) * (rollout?.fps || 20));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${seconds.toFixed(1).padStart(4, "0")}`;
};
const element = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};
const kindName = (when) =>
  ({ start: "초기 계획", subtask_start: "다음 작업", anomaly: "실패 → 복구" })[
    when
  ] ||
  when ||
  "호출";

/** Derive a visible snapshot solely from records at or before the replay step. */
export function traceSnapshot(rollout, frame = 0) {
  const step = Math.max(0, frame) * (rollout?.stride || 1);
  const visibleCalls = (rollout?.calls || [])
    .map((call, index) => ({ call, index }))
    .filter(({ call }) => (call.step || 0) <= step);
  const current = visibleCalls.at(-1)?.call || null;
  const failures = (rollout?.failures || []).filter(
    (failure) => failure.step != null && failure.step <= step,
  );
  const code = current?.code || "";
  return {
    step,
    visibleCalls,
    current,
    failures,
    retrieval: !!current?.query,
    skills: !!code.replace(/\bvla\s*\([^)]*\)/g, "").trim(),
    vla: /\bvla\s*\(/.test(code),
    success: rollout?.success_step != null && step >= rollout.success_step,
  };
}

/** Actual recorded/configured model identities, keeping separate experiment conditions. */
export function traceModels(rollout, call) {
  const qwen = rollout?.set?.startsWith("q4");
  return {
    orchestrator:
      rollout?.agentModels?.orchestrator ||
      call?.model ||
      (qwen
        ? "qwen4-max"
        : rollout?.set?.startsWith("bottle")
          ? "gpt-6-luna"
          : "기록 대기"),
    advisor:
      rollout?.agentModels?.advisor ||
      (rollout?.cond === "C"
        ? "미사용 · memory.md"
        : rollout?.cond === "B"
          ? "미사용 · no memory"
          : qwen && rollout?.cond === "D"
            ? "qwen3.8-flash"
            : rollout
              ? "모델 미기록"
              : "기록 대기"),
  };
}

/** Mount the synchronized agentic map and terminal in an existing inspector. */
export function createTracePanel(
  host,
  { onSeek = () => {}, onMemory = () => {} } = {},
) {
  if (!(host instanceof HTMLElement))
    throw new TypeError("Trace panel host must be an element");
  const abort = new AbortController();
  const signal = abort.signal;
  let context = {},
    snapshot = traceSnapshot(null),
    signature = "",
    follow = true,
    codeOnly = false,
    destroyed = false;
  const root = element("section", "agent-trace");
  root.setAttribute("aria-label", "기록된 Agentic 정보 흐름과 터미널");
  root.innerHTML = `
    <div class="trace-panel-head"><div><span class="trace-eyebrow">AGENTIC LOOP</span><h2>정보 흐름 · 실행 기록</h2></div><span class="trace-replay-badge">RECORDED</span></div>
    <div class="trace-condition"></div>
    <div class="trace-agents"><div><span>AGENT 01 · ORCHESTRATOR</span><strong data-agent-orchestrator>기록 대기</strong></div><div><span>AGENT 02 · MEMORY ADVISOR</span><strong data-agent-advisor>기록 대기</strong></div></div>
    <div class="trace-map-wrap">
      <svg class="trace-map" viewBox="0 0 520 330" role="img" aria-label="기록된 오케스트레이터와 도구 사이의 정보 흐름">
        <defs><marker id="trace-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 7 3.5 0 7z" fill="context-stroke"/></marker></defs>
        <g fill="none" marker-end="url(#trace-arrow)" class="trace-wires">
          <path data-wire="observe" d="M93 56H174"/><path data-wire="perceive" d="M232 67V104"/>
          <path data-wire="skill" d="M196 158V178H83V195"/><path data-wire="vla" d="M264 158V195"/>
          <path data-wire="skillResult" d="M83 240V280H208"/><path data-wire="vlaResult" d="M264 240V267"/>
          <path data-wire="feedback" d="M208 291H19V39H28"/>
          <path data-wire="retrieve" d="M303 121H365"/><path data-wire="advice" d="M423 151V194"/>
          <path data-wire="return" d="M365 216H329V145H303"/>
          <path data-wire="failure" d="M318 290H365"/><path data-wire="guardMemory" d="M481 290H499V128H481"/>
        </g>
        <g class="trace-edge-labels"><text x="126" y="45">RGB-D</text><text x="240" y="87">observation</text><text x="95" y="173">call / code</text><text x="275" y="181">call</text><text x="90" y="270">recorded action</text><text x="24" y="304">observation ↺</text><text x="329" y="111">query</text><text x="434" y="178">retrieve</text><text x="333" y="246">advice ↺</text><text x="324" y="280">failure</text></g>
        <g class="trace-node" data-node="camera" transform="translate(28 28)"><rect width="65" height="39" rx="7"/><text x="32" y="17" text-anchor="middle" class="trace-node-name">Camera</text><text x="32" y="30" text-anchor="middle">RGB-D</text></g>
        <g class="trace-node" data-node="perception" transform="translate(174 28)"><rect width="116" height="39" rx="7"/><text x="58" y="17" text-anchor="middle" class="trace-node-name">Perception</text><text x="58" y="30" text-anchor="middle" data-map-perception>Grounding DINO</text></g>
        <g class="trace-node trace-orchestrator" data-node="orchestrator" transform="translate(165 104)"><rect width="138" height="54" rx="8"/><text x="69" y="23" text-anchor="middle" class="trace-node-main">Agent 01</text><text x="69" y="40" text-anchor="middle" data-map-model>Qwen</text></g>
        <g class="trace-node" data-node="skills" transform="translate(24 195)"><rect width="118" height="45" rx="7"/><text x="59" y="20" text-anchor="middle" class="trace-node-name">Code / Skills</text><text x="59" y="34" text-anchor="middle">Python skill API</text></g>
        <g class="trace-node" data-node="vla" transform="translate(207 195)"><rect width="111" height="45" rx="7"/><text x="55" y="20" text-anchor="middle" class="trace-node-name">VLA</text><text x="55" y="34" text-anchor="middle">SmolVLA</text></g>
        <g class="trace-node" data-node="robot" transform="translate(208 267)"><rect width="110" height="45" rx="7"/><text x="55" y="20" text-anchor="middle" class="trace-node-name">Robot</text><text x="55" y="34" text-anchor="middle">LIBERO replay</text></g>
        <g class="trace-node" data-node="memory" transform="translate(365 104)"><rect width="116" height="47" rx="7"/><text x="58" y="20" text-anchor="middle" class="trace-node-name">AutoRAG</text><text x="58" y="35" text-anchor="middle" data-map-memory>Experience memory</text></g>
        <g class="trace-node" data-node="advisor" transform="translate(365 194)"><rect width="116" height="45" rx="7"/><text x="58" y="20" text-anchor="middle" class="trace-node-name">Agent 02 · Advisor</text><text x="58" y="34" text-anchor="middle" data-map-advisor>기록 대기</text></g>
        <g class="trace-node" data-node="guard" transform="translate(365 267)"><rect width="116" height="45" rx="7"/><text x="58" y="20" text-anchor="middle" class="trace-node-name">CODE Guard</text><text x="58" y="34" text-anchor="middle">실패 감지 · 코드</text></g>
      </svg>
      <div class="trace-current"><span class="trace-current-dot"></span><span data-current-label>기록 로딩 대기</span><button type="button" class="trace-memory-link">검색 근거 열기 ↗</button></div>
      <p class="trace-map-note">코드가 실패 감지 → 기억 검색 · 기록된 호출에 맞춰 경로 표시</p>
    </div>
    <div class="trace-terminal-head"><span><i></i> agent / terminal</span><div><label><input type="checkbox" data-follow checked/>자동 스크롤</label><label><input type="checkbox" data-code-only/>코드만</label></div></div>
    <div class="trace-terminal" role="region" aria-label="재생 시점까지 기록된 오케스트레이터 호출" tabindex="0"></div>
    <div class="trace-terminal-foot"><span data-trace-position>STEP —</span><span>기록 재생 · 코드 실행 없음</span></div>
  `;
  host.append(root);
  const terminal = root.querySelector(".trace-terminal");
  const condition = root.querySelector(".trace-condition");
  const memoryButton = root.querySelector(".trace-memory-link");
  memoryButton.addEventListener(
    "click",
    () =>
      onMemory({
        query: snapshot.current?.query || "",
        cardId: snapshot.current?.cards?.[0]?.id,
      }),
    { signal },
  );
  root.querySelector("[data-follow]").addEventListener(
    "change",
    (e) => {
      follow = e.target.checked;
      if (follow) terminal.scrollTop = terminal.scrollHeight;
    },
    { signal },
  );
  root.querySelector("[data-code-only]").addEventListener(
    "change",
    (e) => {
      codeOnly = e.target.checked;
      signature = "";
      update(context);
    },
    { signal },
  );
  terminal.addEventListener(
    "click",
    (e) => {
      const seek = e.target.closest("[data-seek-step]");
      if (seek) onSeek(Number(seek.dataset.seekStep));
      const memory = e.target.closest("[data-card-id]");
      if (memory)
        onMemory({
          cardId: memory.dataset.cardId,
          query: memory.dataset.cardQuery || "",
        });
    },
    { signal },
  );

  function appendText(parent, label, value, kind = "") {
    if (!value) return;
    const text = String(value);
    const row = element("div", `trace-log-field ${kind}`);
    row.append(element("span", "trace-log-label", label));
    const lines = text.split("\n");
    const isCode = kind === "trace-code";
    const compact = isCode
      ? lines.slice(0, 7).join("\n")
      : text.replace(/\s+/g, " ").slice(0, 175);
    const shortened = compact.length < text.length;
    row.append(
      element("pre", "trace-log-value", compact + (shortened ? "\n…" : "")),
    );
    if (shortened) {
      const detail = element("details", "trace-expand");
      detail.append(
        element(
          "summary",
          "",
          isCode ? `전체 코드 · ${lines.length}행` : "전체 내용",
        ),
        element("pre", "trace-log-value", text),
      );
      row.append(detail);
    }
    parent.append(row);
  }
  function renderTerminal(rollout) {
    terminal.replaceChildren();
    if (context.loading) {
      terminal.append(
        element("p", "trace-empty", "기록된 호출을 불러오는 중…"),
      );
      return;
    }
    if (!rollout) {
      terminal.append(
        element(
          "p",
          "trace-empty",
          "실행 기록을 선택하면 관측, 판단, 코드와 검색 근거가 이곳에 표시됩니다.",
        ),
      );
      return;
    }
    const records = [
      ...snapshot.visibleCalls.map(({ call, index }) => ({
        step: call.step || 0,
        call,
        index,
      })),
      ...snapshot.failures.map((failure) => ({ step: failure.step, failure })),
      ...(snapshot.success
        ? [{ step: rollout.success_step, success: true }]
        : []),
    ].sort((a, b) => a.step - b.step);
    if (!records.length) {
      terminal.append(
        element(
          "p",
          "trace-empty",
          "현재 시점 이전의 오케스트레이터 호출이 없습니다.",
        ),
      );
      return;
    }
    for (const entry of records) {
      const section = element(
        "section",
        `trace-log-entry${entry.call === snapshot.current ? " is-current" : ""}${entry.failure ? " is-failure" : ""}`,
      );
      const seek = element(
        "button",
        "trace-log-seek",
        `[${timeLabel(entry.step, rollout)} · step ${entry.step}] ${entry.failure ? "FAILURE" : entry.success ? "TASK SUCCESS" : `${kindName(entry.call.when)} / ${entry.call.model || "orchestrator"}`}`,
      );
      seek.type = "button";
      seek.dataset.seekStep = entry.step;
      seek.title = "이 기록 시점으로 이동";
      section.append(seek);
      if (entry.failure) {
        appendText(
          section,
          "failure",
          `${entry.failure.type || "unknown"}${entry.failure.why ? `\n${entry.failure.why}` : ""}`,
          "trace-failure",
        );
      } else if (entry.success) {
        appendText(
          section,
          "scoring",
          "LIBERO 기록의 최종 과제 성공 판정",
          "trace-success",
        );
      } else {
        const call = entry.call;
        const models = traceModels(rollout, call);
        section.append(
          element(
            "div",
            "trace-agent-log",
            `AGENT 01 / ${models.orchestrator}`,
          ),
        );
        if (!codeOnly) {
          appendText(
            section,
            "Agent 01 / observation",
            call.seen,
            "trace-observation",
          );
          appendText(
            section,
            "Agent 01 / decision",
            call.reason,
            "trace-decision",
          );
          if (call.query)
            section.append(
              element(
                "div",
                "trace-agent-log trace-agent-two",
                `AGENT 02 / ${models.advisor}`,
              ),
            );
          appendText(
            section,
            "Agent 02 / AutoRAG.query",
            call.query,
            "trace-query",
          );
          if (call.query)
            appendText(
              section,
              "retrieval",
              `${call.n_retrieved ?? "?"} retrieved · ${(call.cards || []).length} cards exported here`,
              "trace-retrieval",
            );
          if (call.cards?.length) {
            const cards = element("div", "trace-card-links");
            for (const card of call.cards) {
              const button = element(
                "button",
                "trace-card-link",
                card.id || "경험 카드",
              );
              button.type = "button";
              button.dataset.cardId = card.id || "";
              button.dataset.cardQuery = call.query || "";
              button.title = card.text || card.id || "경험 카드 상세";
              cards.append(button);
            }
            section.append(cards);
          }
          appendText(section, "lesson", call.lesson, "trace-advice");
          appendText(
            section,
            "Agent 02 / advisor response",
            call.advice,
            "trace-advice",
          );
        }
        appendText(
          section,
          "Agent 01 / Python code dispatched",
          call.code || "이 호출에는 코드가 기록되지 않았습니다.",
          "trace-code",
        );
        if (call.latency_s != null)
          section.append(
            element(
              "div",
              "trace-call-meta",
              `호출 지연 ${Number(call.latency_s).toFixed(1)}s · 도구별 시각/실행 결과는 별도 미기록`,
            ),
          );
      }
      terminal.append(section);
    }
    if (follow) terminal.scrollTop = terminal.scrollHeight;
  }
  function update(next = {}) {
    if (destroyed) return;
    context = next;
    const {
      rollout,
      frame = 0,
      phase = "idle",
      playing = false,
      loading = false,
    } = next;
    snapshot = traceSnapshot(rollout, frame);
    const call = snapshot.current;
    const recordedActive =
      !loading &&
      !!rollout &&
      !["idle", "feed", "push", "done"].includes(phase);
    root.dataset.animating = String(recordedActive && playing);
    root.dataset.hasData = String(!!rollout && !loading);
    const key = `${rollout?.id}:${snapshot.visibleCalls.length}:${snapshot.failures.length}:${snapshot.success}:${loading}:${codeOnly}:${rollout?.agentModels?.advisor}`;
    const models = traceModels(rollout, call);
    const model = models.orchestrator;
    root.querySelector("[data-agent-orchestrator]").textContent = model;
    root.querySelector("[data-agent-advisor]").textContent = models.advisor;
    root.querySelector("[data-map-advisor]").textContent = models.advisor;
    const perception =
      rollout?.perception === "gdino"
        ? "Grounding DINO"
        : rollout
          ? "Simulator coords"
          : "Perception";
    condition.textContent = loading
      ? "호출 기록 로딩 중"
      : rollout
        ? `${model} · ${perception} · 조건 ${rollout.cond || "—"}`
        : "기록된 모델 호출과 전달 정보";
    root.querySelector("[data-map-model]").textContent = model;
    root.querySelector("[data-map-perception]").textContent = perception;
    root.querySelector("[data-map-memory]").textContent = call?.query
      ? `${call.n_retrieved ?? "?"} retrieved`
      : rollout?.cond === "C"
        ? "memory.md condition"
        : rollout?.cond === "B"
          ? "no memory"
          : "Experience memory";
    root.querySelector("[data-current-label]").textContent = loading
      ? "호출 기록 로딩 중"
      : !rollout
        ? "기록 선택 대기"
        : ["idle", "feed"].includes(phase)
          ? "작업 기록 재생 대기"
          : phase === "push"
            ? "밀대 배출 연출 · 추론 기록 정지"
            : call
              ? `step ${call.step || 0} / ${kindName(call.when)}`
              : "이 시점의 호출 없음";
    root.querySelector("[data-trace-position]").textContent = rollout
      ? `STEP ${snapshot.step} / ${rollout.steps}`
      : "STEP —";
    memoryButton.hidden = !call?.query;
    const nodes = new Set(
      call ? ["camera", "perception", "orchestrator", "robot"] : [],
    );
    const wires = new Set(call ? ["observe", "perceive", "feedback"] : []);
    if (snapshot.skills) {
      nodes.add("skills");
      wires.add("skill");
      wires.add("skillResult");
    }
    if (snapshot.vla) {
      nodes.add("vla");
      wires.add("vla");
      wires.add("vlaResult");
    }
    if (snapshot.retrieval) {
      nodes.add("memory");
      wires.add("retrieve");
      if (call?.advice || call?.lesson) {
        nodes.add("advisor");
        wires.add("advice");
        wires.add("return");
      }
    }
    if (call?.when === "anomaly") {
      nodes.add("guard");
      wires.add("failure");
      wires.add("guardMemory");
    }
    root
      .querySelectorAll("[data-node]")
      .forEach((node) =>
        node.classList.toggle(
          "active",
          !!rollout && !loading && nodes.has(node.dataset.node),
        ),
      );
    root
      .querySelectorAll("[data-wire]")
      .forEach((wire) =>
        wire.classList.toggle(
          "active",
          !!rollout && !loading && wires.has(wire.dataset.wire),
        ),
      );
    root
      .querySelector(".trace-map")
      .setAttribute(
        "aria-label",
        `기록된 정보 흐름: ${model}, ${snapshot.retrieval ? "AutoRAG 검색" : "기억 검색 미기록"}, 코드가 실패를 감지, ${snapshot.vla ? "VLA 및 " : ""}${snapshot.skills ? "코드 스킬" : "도구 코드 미기록"}. 현재 step ${snapshot.step}.`,
      );
    if (signature !== key) {
      signature = key;
      renderTerminal(rollout);
    }
  }
  update({});
  return {
    update,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      abort.abort();
      root.remove();
    },
  };
}
