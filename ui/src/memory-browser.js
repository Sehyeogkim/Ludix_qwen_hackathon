// Authored 2026-12-10. Local, read-only SQLite view of supplied experience cards.
import initSqlJs from "sql.js";
import sqliteWasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import "./memory-browser.css";

let sqlitePromise;
const INITIAL_SQL =
  "SELECT id, layer, pattern, recovered, utility\nFROM memories\nLIMIT 100;";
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
  headActions.append(node("span", "memory-db-readonly", "READ ONLY · SQLite"));
  const closeButton = node("button", "memory-db-close", "닫기 · Esc");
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
  schema.append(node("strong", "memory-db-schema-heading", "TABLES"));
  const tableButton = node("button", "memory-db-table-name", "▦ memories");
  tableButton.type = "button";
  schema.append(tableButton);
  for (const [name, type] of [
    ["id", "TEXT"],
    ["layer", "TEXT"],
    ["pattern", "TEXT"],
    ["recovered", "INTEGER"],
    ["utility", "REAL"],
    ["text", "TEXT"],
    ["source", "TEXT"],
    ["target", "TEXT"],
    ["failure_type", "TEXT"],
    ["method", "TEXT"],
  ]) {
    const col = node("div", "memory-db-column");
    col.append(node("span", "", name), node("small", "", type));
    schema.append(col);
  }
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
      "SELECT id, layer, pattern, recovered, utility FROM memories LIMIT 100;",
      "카드 100개 조회",
    ],
    [
      "SELECT layer, COUNT(*) AS cards FROM memories GROUP BY layer ORDER BY cards DESC;",
      "카드 종류별 집계",
    ],
    [
      "SELECT id, layer, utility, target FROM memories WHERE recovered = 1 ORDER BY utility DESC LIMIT 100;",
      "복구 관측 카드",
    ],
    [
      "SELECT id, failure_type, target, text FROM memories WHERE failure_type = 'grasp_miss' LIMIT 100;",
      "헛손질 기억 조회",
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
  const searchLabel = node("label", "", "카드 검색");
  searchLabel.htmlFor = "memory-db-search";
  const search = node("input", "memory-db-search");
  search.id = "memory-db-search";
  search.type = "search";
  search.placeholder = "카드 ID, 물체, 실패, 내용";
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
    editor.disabled = busy;
  };
  setBusy(true);
  function renderDetail(row, columns = []) {
    detail.replaceChildren(node("h3", "", "카드 상세"));
    const id = columns.indexOf("id"),
      memory = id >= 0 ? cardsById.get(String(row[id])) : null;
    if (!memory) {
      detail.append(
        node("p", "memory-db-empty", "집계 결과 또는 ID가 없는 행입니다."),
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
      ["패턴", memory.pattern],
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
      ["출처", memory.source || "미기재"],
    ])
      attrs.append(node("dt", "", label), node("dd", "", val));
    detail.append(
      attrs,
      node("h4", "", "원본 기억 내용"),
      node("pre", "memory-db-record", memory.text || "내용 미기재"),
    );
  }
  function renderResults() {
    const pages = Math.max(1, Math.ceil(results.values.length / PAGE_SIZE));
    page = Math.max(0, Math.min(page, pages - 1));
    resultBox.replaceChildren();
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
      for (const c of results.columns) {
        const th = node("th", "", c);
        th.scope = "col";
        tr.append(th);
      }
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
  function execute(sql = editor.value) {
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
    if (layer) where.push(`layer = ${quote(layer)}`);
    if (terms) {
      const like = quote(`%${terms}%`);
      where.push(
        `(id LIKE ${like} OR text LIKE ${like} OR target LIKE ${like} OR failure_type LIKE ${like} OR pattern LIKE ${like})`,
      );
    }
    execute(
      `SELECT id, layer, pattern, recovered, utility, target, failure_type\nFROM memories${where.length ? `\nWHERE ${where.join(" AND ")}` : ""}\nLIMIT 1000;`,
    );
  }
  async function initialize() {
    if (db) return;
    if (loading) return loading;
    loading = (async () => {
      const payload = await loadCards();
      if (destroyed) return;
      const meta = payload.meta || {};
      cards = (Array.isArray(payload) ? payload : payload.cards || [])
        .filter(Boolean)
        .map(normalizeMemory);
      cardsById = new Map(cards.map((c) => [c.id, c]));
      const SQL = await (sqlitePromise ||= initSqlJs({
        locateFile: () => sqliteWasmUrl,
      }).catch((error) => {
        sqlitePromise = null;
        throw error;
      }));
      if (destroyed) return;
      db = new SQL.Database();
      db.run(
        "CREATE TABLE memories (id TEXT, layer TEXT, pattern TEXT, recovered INTEGER, utility REAL, text TEXT, source TEXT, target TEXT, failure_type TEXT, method TEXT)",
      );
      db.run("BEGIN TRANSACTION");
      const insert = db.prepare(
        "INSERT INTO memories VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      );
      try {
        for (const c of cards)
          insert.run([
            c.id,
            c.layer,
            c.pattern,
            c.recovered,
            c.utility,
            c.text,
            c.source,
            c.target,
            c.failure_type,
            c.method,
          ]);
      } finally {
        insert.free();
      }
      db.run(
        "COMMIT; CREATE INDEX memory_id ON memories(id); CREATE INDEX memory_layer ON memories(layer); PRAGMA query_only=ON;",
      );
      const provenance =
        meta.conditions ||
        meta.description ||
        meta.label ||
        meta.source ||
        "브라우저에 적재한 기억 카드 · 원본 기록 유지";
      source.textContent = `${cards.length.toLocaleString()} cards · ${typeof provenance === "string" ? provenance : JSON.stringify(provenance)}`;
      tableButton.textContent = `▦ memories (${cards.length.toLocaleString()})`;
      layers.replaceChildren();
      const counts = new Map();
      for (const c of cards)
        counts.set(c.layer, (counts.get(c.layer) || 0) + 1);
      for (const [layer, count] of counts) {
        const b = node("button", "", `${layer} · ${count.toLocaleString()}`);
        b.type = "button";
        b.addEventListener("click", () => searchCards(layer));
        layers.append(b);
      }
      setBusy(false);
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
          `SELECT * FROM memories WHERE id = ${quote(opts.id || opts.cardId)} LIMIT 1;`,
        );
      else if (opts?.sql || opts?.query) execute(opts.sql || opts.query);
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
  listen(tableButton, "click", () => {
    search.value = "";
    execute(INITIAL_SQL);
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
