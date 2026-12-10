// Authored 2026-12-10. Local, read-only SQLite view of supplied experience cards.
import initSqlJs from "sql.js";
import sqliteWasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import "./memory-browser.css";

let sqlitePromise;
const TAB_SQL = {
  md: "SELECT line, section, failure_type, object, stat, text\nFROM memory_md\nORDER BY line;",
  autorag:
    "SELECT id, layer, failure_type, object, recovered, final_success, utility, lesson, text\nFROM cards\nWHERE failure_type = 'grasp_miss'\nORDER BY utility DESC\nLIMIT 500;",
};
const INITIAL_SQL = TAB_SQL.md;
const PAGE_SIZE = 50;
const MAX_ROWS = 2000;
const quote = (s) => `'${String(s).replace(/'/g, "''")}'`;
const textValue = (v) => (v == null ? "NULL" : String(v));
function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = String(text);
  return el;
}
export function normalizeMemory(card, i = 0) {
  return {
    id: String(card.id ?? card.memory_id ?? `memory_${i + 1}`),
    layer: String(card.layer ?? "unknown"),
    pattern: String(card.pattern ?? card.method ?? card.key ?? ""),
    recovered: card.recovered == null ? null : Number(Boolean(card.recovered)),
    utility:
      Number.isFinite(Number(card.utility)) && card.utility != null
        ? Number(card.utility)
        : null,
    text: String(card.text ?? card.md ?? card.raw_text ?? ""),
    source: String(card.source ?? card.raw ?? card.rollout ?? ""),
    target: String(card.target ?? ""),
    failure_type: String(card.failure_type ?? card.ft ?? ""),
    method: String(card.method ?? card.pattern ?? ""),
  };
}
// Only one statement is accepted, including when semicolons appear inside strings/comments.
export function validateMemoryQuery(sql) {
  const input = String(sql).trim();
  if (!input) throw new Error("실행할 SELECT 쿼리를 입력하세요.");
  let mode = "",
    clean = "";
  for (let i = 0; i < input.length; i++) {
    const c = input[i],
      n = input[i + 1];
    if (mode === "line") {
      if (c === "\n") {
        mode = "";
        clean += " ";
      }
      continue;
    }
    if (mode === "comment") {
      if (c === "*" && n === "/") {
        mode = "";
        i++;
        clean += " ";
      }
      continue;
    }
    if (mode) {
      if ((mode === "[" && c === "]") || (mode !== "[" && c === mode)) {
        if (n === c) i++;
        else mode = "";
      }
      continue;
    }
    if (c === "-" && n === "-") {
      mode = "line";
      i++;
      continue;
    }
    if (c === "/" && n === "*") {
      mode = "comment";
      i++;
      continue;
    }
    if (["'", '"', "`", "["].includes(c)) {
      mode = c;
      clean += " value ";
      continue;
    }
    clean += c;
  }
  if (!/^\s*(SELECT|WITH|EXPLAIN)\b/i.test(clean))
    throw new Error(
      "읽기 전용 SELECT / WITH / EXPLAIN 쿼리만 실행할 수 있습니다.",
    );
  const statements = clean
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  if (statements.length !== 1)
    throw new Error("쿼리는 한 번에 하나씩 실행하세요.");
  return input;
}

export function createMemoryBrowser({
  button,
  loadCards,
  onOpen = () => {},
  onClose = () => {},
}) {
  const abort = new AbortController();
  const dialog = node("dialog", "memory-db");
  dialog.setAttribute("aria-labelledby", "memory-db-title");
  dialog.setAttribute("aria-describedby", "memory-db-source");
  const head = node("header", "memory-db-head");
  const titleBox = node("div");
  const title = node("h2", "", "기억 사서함");
  title.id = "memory-db-title";
  titleBox.append(
    node("span", "memory-db-eyebrow", "EXPERIENCE DATABASE"),
    title,
  );
  const headActions = node("div", "memory-db-head-actions");
  const tabs = node("nav", "memory-db-tabs");
  tabs.setAttribute("aria-label", "기억 종류");
  const tabButtons = {};
  for (const [key, label] of [
    ["md", "memory.md"],
    ["autorag", "AutoRAG"],
  ]) {
    const b = node("button", "memory-db-tab", label);
    b.type = "button";
    b.dataset.tab = key;
    tabButtons[key] = b;
    tabs.append(b);
  }
  const rawButton = node("button", "memory-db-raw", "원문 보기");
  rawButton.type = "button";
  headActions.append(
    tabs,
    rawButton,
    node("span", "memory-db-readonly", "READ ONLY · SQLite"),
  );
  const closeButton = node("button", "memory-db-close", "← 돌아가기");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "기억 사서함 닫기");
  headActions.append(closeButton);
  head.append(titleBox, headActions);
  const source = node(
    "p",
    "memory-db-source",
    "기억 데이터를 불러오는 중입니다…",
  );
  source.id = "memory-db-source";
  const body = node("div", "memory-db-body");
  const schema = node("aside", "memory-db-schema");
  schema.setAttribute("aria-label", "기억 테이블과 필터");
  const tableList = node("div", "memory-db-table-list");
  schema.append(tableList);
  const tableButton = node("button", "memory-db-table-name", "▦ cards");
  tableButton.type = "button";
  schema.append(node("strong", "memory-db-schema-heading", "memory.sqlite (원본 행 수)"));
  const sqliteList = node("div", "memory-db-sqlite-list");
  schema.append(sqliteList);
  schema.append(node("strong", "memory-db-schema-heading", "CARD LAYERS"));
  const layers = node("div", "memory-db-layers");
  schema.append(layers);
  const workspace = node("section", "memory-db-workspace");
  const queryPanel = node("div", "memory-db-query-panel");
  const queryLabel = node("label", "memory-db-query-label", "SQL query");
  queryLabel.htmlFor = "memory-db-sql";
  const editor = node("textarea", "memory-db-sql");
  editor.id = "memory-db-sql";
  editor.spellcheck = false;
  editor.value = INITIAL_SQL;
  const queryTools = node("div", "memory-db-query-tools");
  const run = node("button", "memory-db-run", "쿼리 실행");
  run.type = "button";
  const preset = node("select", "memory-db-preset");
  preset.setAttribute("aria-label", "SQL 예제 선택");
  for (const [value, label] of [
    ["", "SQL 예제…"],
    [
      "SELECT line, section, failure_type, object, stat, text FROM memory_md ORDER BY line;",
      "memory.md 전체",
    ],
    [
      "SELECT layer, COUNT(*) AS cards FROM cards GROUP BY layer ORDER BY cards DESC;",
      "카드 종류별 집계",
    ],
    [
      "SELECT situation_key, method, n, n_recovered, utility FROM situation_methods ORDER BY utility DESC;",
      "상황별 방법 utility",
    ],
    [
      "SELECT * FROM cards WHERE failure_type = 'grasp_miss' ORDER BY utility DESC LIMIT 200;",
      "grasp_miss 카드 (utility 순)",
    ],
  ]) {
    const opt = node("option", "", label);
    opt.value = value;
    preset.append(opt);
  }
  queryTools.append(
    run,
    preset,
    node("span", "memory-db-key-hint", "⌘ / Ctrl + Enter"),
  );
  queryPanel.append(queryLabel, editor, queryTools);
  const filterBar = node("div", "memory-db-filter-bar");
  const searchLabel = node("label", "", "필터");
  searchLabel.htmlFor = "memory-db-search";
  const search = node("input", "memory-db-search");
  search.id = "memory-db-search";
  search.type = "search";
  search.placeholder = "필터: ID, 물체, 실패 유형, 내용";
  const searchButton = node("button", "", "검색");
  searchButton.type = "button";
  filterBar.append(searchLabel, search, searchButton);
  const status = node("div", "memory-db-status");
  status.setAttribute("role", "status");
  const resultBox = node("div", "memory-db-results");
  resultBox.setAttribute("aria-label", "SQL 조회 결과");
  const pager = node("div", "memory-db-pager");
  const previous = node("button", "", "← 이전"),
    next = node("button", "", "다음 →"),
    pageText = node("span", "");
  previous.type = next.type = "button";
  pager.append(previous, pageText, next);
  workspace.append(queryPanel, filterBar, status, resultBox, pager);
  const detail = node("article", "memory-db-detail");
  detail.setAttribute("aria-label", "선택한 기억 카드 상세");
  detail.append(
    node("h3", "", "카드 상세"),
    node(
      "p",
      "memory-db-empty",
      "결과 행을 선택하면 원본 기억 내용을 확인할 수 있습니다.",
    ),
  );
  body.append(schema, workspace, detail);
  dialog.append(head, source, body);
  document.body.append(dialog);
  let db,
    loading,
    cards = [],
    cardsById = new Map(),
    results = { columns: [], values: [] },
    page = 0,
    sort = { col: -1, dir: 1 },
    activeTab = "md",
    rawText = "",
    showRaw = false,
    truncated = false,
    destroyed = false,
    focusReturn;
  const listen = (el, event, fn) =>
    el.addEventListener(event, fn, { signal: abort.signal });
  const setBusy = (busy) => {
    run.disabled = busy;
    searchButton.disabled = busy;
    preset.disabled = busy;
    tableButton.disabled = busy;
    rawButton.disabled = busy || activeTab !== "md";
    editor.disabled = busy;
  };
  setBusy(true);
  tabButtons.md.setAttribute("aria-pressed", "true");
  tabButtons.autorag.setAttribute("aria-pressed", "false");
  function renderDetail(row, columns = []) {
    detail.replaceChildren(node("h3", "", "카드 상세"));
    const id = columns.indexOf("id"),
      memory =
        id >= 0 && columns.includes("layer")
          ? cardsById.get(String(row[id]))
          : null;
    if (!memory) {
      detail.append(
        node("p", "memory-db-empty", "선택한 행의 모든 열입니다."),
        node(
          "pre",
          "memory-db-record",
          JSON.stringify(
            Object.fromEntries(columns.map((c, i) => [c, row[i]])),
            null,
            2,
          ),
        ),
      );
      return;
    }
    detail.append(node("p", "memory-db-detail-id", memory.id));
    const attrs = node("dl", "memory-db-attributes");
    for (const [label, val] of [
      ["종류", memory.layer],
      [
        "최종 성공",
        memory.final_success == null
          ? "미기재"
          : memory.final_success
            ? "예"
            : "아니요",
      ],
      [
        "복구 관측",
        memory.recovered == null
          ? "미기재"
          : memory.recovered
            ? "예"
            : "아니요",
      ],
      ["utility", memory.utility ?? "미기재"],
      ["대상", memory.target || "미기재"],
      ["실패 유형", memory.failure_type || "미기재"],

    ])
      attrs.append(node("dt", "", label), node("dd", "", val));
    detail.append(
      attrs,
      node("h4", "", "원본 기억 내용"),
      node(
        "pre",
        "memory-db-record",
        memory.lesson || memory.text || "내용 미기재",
      ),
    );
  }
  function renderResults() {
    const pages = Math.max(1, Math.ceil(results.values.length / PAGE_SIZE));
    page = Math.max(0, Math.min(page, pages - 1));
    resultBox.replaceChildren();
    if (showRaw) {
      resultBox.append(node("pre", "memory-db-rawview", rawText));
      pageText.textContent = "memory.md 원문";
      previous.disabled = next.disabled = true;
      return;
    }
    if (!results.columns.length || !results.values.length)
      resultBox.append(
        node(
          "p",
          "memory-db-empty",
          "조회 결과가 없습니다. 검색어나 SQL 조건을 바꿔보세요.",
        ),
      );
    else {
      const table = node("table", "memory-db-table");
      const caption = node(
        "caption",
        "memory-db-visually-hidden",
        "SQL 조회 결과. 행의 상세 보기 버튼으로 원본 카드를 확인하세요.",
      );
      table.append(caption);
      const thead = node("thead"),
        tr = node("tr");
      tr.append(node("th", "memory-db-rownum", "#"));
      results.columns.forEach((c, ci) => {
        const th = node("th", "memory-db-sortable");
        th.scope = "col";
        const b = node(
          "button",
          "",
          c + (sort.col === ci ? (sort.dir > 0 ? " ▲" : " ▼") : ""),
        );
        b.type = "button";
        b.title = "눌러서 정렬";
        b.addEventListener("click", () => sortBy(ci));
        th.setAttribute(
          "aria-sort",
          sort.col === ci ? (sort.dir > 0 ? "ascending" : "descending") : "none",
        );
        th.append(b);
        tr.append(th);
      });
      tr.append(node("th", "", "상세"));
      thead.append(tr);
      table.append(thead);
      const tbody = node("tbody");
      results.values
        .slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
        .forEach((row, i) => {
          const line = node("tr");
          line.append(node("td", "memory-db-rownum", page * PAGE_SIZE + i + 1));
          row.forEach((value) => {
            const td = node("td", "", textValue(value));
            td.title = textValue(value);
            line.append(td);
          });
          const cell = node("td"),
            openRow = node("button", "memory-db-row-open", "보기");
          openRow.type = "button";
          openRow.setAttribute(
            "aria-label",
            `${page * PAGE_SIZE + i + 1}번 행 상세 보기`,
          );
          openRow.addEventListener("click", () => {
            resultBox
              .querySelectorAll("tr[aria-selected]")
              .forEach((el) => el.removeAttribute("aria-selected"));
            line.setAttribute("aria-selected", "true");
            renderDetail(row, results.columns);
          });
          line.addEventListener("click", (event) => {
            if (event.target !== openRow) openRow.click();
          });
          cell.append(openRow);
          line.append(cell);
          tbody.append(line);
        });
      table.append(tbody);
      resultBox.append(table);
    }
    pageText.textContent = `${page + 1} / ${pages} 페이지 · ${results.values.length.toLocaleString()}행${truncated ? "+" : ""}`;
    previous.disabled = page === 0;
    next.disabled = page >= pages - 1;
  }
  function sortBy(ci) {
    sort = { col: ci, dir: sort.col === ci ? -sort.dir : 1 };
    const d = sort.dir;
    results.values.sort((a, b) => {
      const x = a[ci],
        y = b[ci];
      if (x == null) return 1;
      if (y == null) return -1;
      return (typeof x === "number" && typeof y === "number"
        ? x - y
        : String(x).localeCompare(String(y))) * d;
    });
    page = 0;
    renderResults();
  }
  function setTab(tab, run = true) {
    activeTab = tab;
    showRaw = false;
    rawButton.textContent = "원문 보기";
    for (const [k, b] of Object.entries(tabButtons))
      b.setAttribute("aria-pressed", String(k === tab));
    rawButton.disabled = !db || tab !== "md";
    layers.closest(".memory-db-schema")?.setAttribute("data-tab", tab);
    search.value = "";
    if (run) execute(TAB_SQL[tab]);
  }
  function execute(sql = editor.value) {
    showRaw = false;
    rawButton.textContent = "원문 보기";
    if (!db) return;
    try {
      const checked = validateMemoryQuery(sql);
      editor.value = checked;
      db.run("PRAGMA query_only = ON");
      const started = performance.now(),
        stmt = db.prepare(checked),
        rows = [];
      let columns = [];
      truncated = false;
      try {
        columns = stmt.getColumnNames();
        while (stmt.step()) {
          if (rows.length === MAX_ROWS) {
            truncated = true;
            break;
          }
          rows.push(stmt.get());
        }
      } finally {
        stmt.free();
      }
      results = { columns, values: rows };
      page = 0;
      sort = { col: -1, dir: 1 };
      status.classList.remove("error");
      status.textContent = `${rows.length.toLocaleString()}행${truncated ? ` 이상 · 최대 ${MAX_ROWS.toLocaleString()}행 표시` : ""} · ${(performance.now() - started).toFixed(1)} ms · 읽기 전용`;
      renderResults();
      if (rows.length) renderDetail(rows[0], columns);
    } catch (error) {
      status.classList.add("error");
      status.textContent = `SQL 오류: ${error.message}`;
    }
  }
  function searchCards(layer = "") {
    const terms = search.value.trim();
    const where = [];
    if (activeTab === "md" && !layer) {
      const like = quote(`%${terms}%`);
      return execute(
        `SELECT line, section, failure_type, object, stat, text\nFROM memory_md${terms ? `\nWHERE (section LIKE ${like} OR failure_type LIKE ${like} OR object LIKE ${like} OR stat LIKE ${like} OR text LIKE ${like})` : ""}\nORDER BY line;`,
      );
    }
    if (layer) where.push(`layer = ${quote(layer)}`);
    if (terms) {
      const like = quote(`%${terms}%`);
      where.push(
        `(id LIKE ${like} OR text LIKE ${like} OR lesson LIKE ${like} OR object LIKE ${like} OR failure_type LIKE ${like})`,
      );
    }
    execute(
      `SELECT id, layer, failure_type, object, recovered, final_success, utility, lesson, text\nFROM cards${where.length ? `\nWHERE ${where.join(" AND ")}` : ""}\nORDER BY utility DESC\nLIMIT 1000;`,
    );
  }
  async function initialize() {
    if (db) return;
    if (loading) return loading;
    loading = (async () => {
      const payload = await loadCards();
      if (destroyed) return;
      const meta = payload.meta || {};
      const cardTable = payload.cards || { columns: [], rows: [] };
      cards = cardTable.rows.map((r) =>
        Object.fromEntries(cardTable.columns.map((c, i) => [c, r[i]])),
      );
      cardsById = new Map(cards.map((c) => [c.id, c]));
      rawText = payload.memory_md?.raw || "";
      const SQL = await (sqlitePromise ||= initSqlJs({
        locateFile: () => sqliteWasmUrl,
      }).catch((error) => {
        sqlitePromise = null;
        throw error;
      }));
      if (destroyed) return;
      db = new SQL.Database();
      const tableDefs = [
        ["memory_md", payload.memory_md],
        ["cards", cardTable],
        ["card_utility", payload.card_utility],
        ["situation_methods", payload.situation_methods],
        ["lessons", payload.lessons],
        [
          "source_tables",
          {
            columns: ["name", "rows"],
            rows: (payload.sqlite_tables || []).map((t) => [t.name, t.rows]),
          },
        ],
      ].filter(([, t]) => t?.columns?.length);
      db.run("BEGIN TRANSACTION");
      for (const [name, t] of tableDefs) {
        db.run(
          `CREATE TABLE ${name} (${t.columns.map((c) => `"${c}"`).join(", ")})`,
        );
        const insert = db.prepare(
          `INSERT INTO ${name} VALUES (${t.columns.map(() => "?").join(", ")})`,
        );
        try {
          for (const r of t.rows) insert.run(r);
        } finally {
          insert.free();
        }
      }
      db.run(
        "COMMIT; CREATE INDEX card_id ON cards(id); CREATE INDEX card_layer ON cards(layer); CREATE VIEW memories AS SELECT * FROM cards; PRAGMA query_only=ON;",
      );
      tableList.replaceChildren(node("strong", "memory-db-schema-heading", "TABLES"));
      for (const [name, t] of tableDefs) {
        const b = node("button", "memory-db-table-name", `▦ ${name} (${t.rows.length.toLocaleString()})`);
        b.type = "button";
        b.title = t.columns.join(", ");
        b.addEventListener("click", () => {
          search.value = "";
          execute(`SELECT * FROM ${name} LIMIT 500;`);
        });
        tableList.append(b);
      }
      sqliteList.replaceChildren();
      for (const t of payload.sqlite_tables || []) {
        const col = node("div", "memory-db-column");
        col.append(node("span", "", t.name), node("small", "", t.rows.toLocaleString()));
        sqliteList.append(col);
      }
      const provenance =
        meta.conditions ||
        meta.description ||
        meta.label ||
        meta.source ||
        "브라우저에 적재한 기억 카드 · 원본 기록 유지";
      source.textContent = `최종 평가에 쓴 기억 그대로 · memory.md ${payload.memory_md?.rows?.length || 0}행 · AutoRAG ${cards.length.toLocaleString()} cards · ${typeof provenance === "string" ? provenance : JSON.stringify(provenance)}`;
      layers.replaceChildren();
      const counts = new Map();
      for (const c of cards)
        counts.set(c.layer, (counts.get(c.layer) || 0) + 1);
      for (const [layer, count] of counts) {
        const b = node("button", "", `${layer} · ${count.toLocaleString()}`);
        b.type = "button";
        b.addEventListener("click", () => {
          setTab("autorag", false);
          searchCards(layer);
        });
        layers.append(b);
      }
      setBusy(false);
      rawButton.disabled = activeTab !== "md";
    })().catch((error) => {
      loading = null;
      db?.close();
      db = null;
      setBusy(true);
      source.textContent =
        "기억 데이터를 불러오지 못했습니다. 닫았다가 다시 열어 재시도하세요.";
      status.classList.add("error");
      status.textContent = error.message;
      throw error;
    });
    return loading;
  }
  async function open(initial = {}) {
    if (destroyed) return;
    if (!dialog.open) {
      focusReturn = document.activeElement;
      dialog.showModal();
      onOpen();
    }
    try {
      await initialize();
      if (destroyed || !dialog.open) return;
      const opts = typeof initial === "string" ? { id: initial } : initial;
      if (opts?.id || opts?.cardId)
        execute(
          `SELECT * FROM cards WHERE id = ${quote(opts.id || opts.cardId)} LIMIT 1;`,
        );
      else if (opts?.sql || opts?.query) execute(opts.sql || opts.query);
      else if (opts?.tab) setTab(opts.tab);
      else execute(editor.value || INITIAL_SQL);
      editor.focus();
    } catch {
      /* visible error retains close/retry path */
    }
  }
  function close() {
    if (dialog.open) dialog.close();
  }
  listen(button, "click", () => open());
  listen(closeButton, "click", close);
  listen(dialog, "close", () => {
    onClose();
    if (focusReturn?.isConnected) focusReturn.focus();
  });
  listen(dialog, "keydown", (event) => {
    event.stopPropagation();
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      execute();
    }
  });
  listen(run, "click", () => execute());
  listen(searchButton, "click", () => searchCards());
  listen(search, "keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchCards();
    }
  });
  for (const [k, b] of Object.entries(tabButtons))
    listen(b, "click", () => setTab(k));
  listen(rawButton, "click", () => {
    showRaw = !showRaw;
    rawButton.textContent = showRaw ? "표로 보기" : "원문 보기";
    renderResults();
  });
  listen(preset, "change", () => {
    if (preset.value) execute(preset.value);
  });
  listen(previous, "click", () => {
    page--;
    renderResults();
  });
  listen(next, "click", () => {
    page++;
    renderResults();
  });
  return {
    open,
    close,
    destroy() {
      close();
      destroyed = true;
      abort.abort();
      db?.close();
      dialog.remove();
    },
  };
}
