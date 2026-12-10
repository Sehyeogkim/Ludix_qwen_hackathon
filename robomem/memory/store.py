"""A memory store on disk:

    <store>/records/{episodes,events,recoveries}.jsonl   what happened (the source of truth)
    <store>/cards/<layer>/<memory_id>.md                 cards built from the records (indexed by AutoRAG)
    <store>/cards.sqlite                                 card metadata for reranking
    <store>/autorag-config.json, workspace/              AutoRAG lite index (Qwen3-Embedding-0.6B)

add_episode() appends one episode's records, rebuilds the cards (utility changes with every episode), writes only
the files that changed and refreshes the index incrementally. snapshot() copies the store to freeze it."""
import json
import os
import shutil
import sqlite3
import subprocess
import time
from pathlib import Path

from .cards import build_cards
from .retrieval import make_bundle

AUTORAG_BIN = os.path.expanduser("~/.bun/bin")
EMBEDDER = "native:Qwen/Qwen3-Embedding-0.6B"
TABLES = ("episodes", "events", "recoveries")
META_COLS = ("layer", "episode_id", "task_id", "failure_type", "target", "situation_key", "level", "pattern",
             "recovered", "final_success", "utility", "n", "success_id", "failure_id")


class MemoryStore:
    def __init__(self, path):
        self.path = Path(path)
        (self.path / "records").mkdir(parents=True, exist_ok=True)
        (self.path / "cards").mkdir(exist_ok=True)
        self._write_config()

    # ------------------------------------------------------------ records
    def records(self, table) -> list:
        p = self.path / "records" / f"{table}.jsonl"
        return [json.loads(l) for l in p.read_text().splitlines() if l.strip()] if p.exists() else []

    def _append(self, table, rows):
        with (self.path / "records" / f"{table}.jsonl").open("a") as f:
            for r in rows:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")

    def n_episodes(self) -> int:
        return len(self.records("episodes"))

    # ------------------------------------------------------------ build
    def rebuild(self, refresh_index=True) -> dict:
        t0 = time.time()
        cards, _ = build_cards(*(self.records(t) for t in TABLES))
        root = self.path / "cards"
        want = {root / c.layer / f"{c.memory_id}.md": c.markdown() for c in cards}
        changed = 0
        for p, text in want.items():
            if not p.exists() or p.read_text() != text:
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(text)
                changed += 1
        removed = 0
        for p in root.rglob("*.md"):
            if p not in want:
                p.unlink()
                removed += 1
        self._write_db(cards)
        out = {"cards": len(cards), "changed": changed, "removed": removed, "build_s": round(time.time() - t0, 2)}
        if refresh_index and (changed or removed):
            out["index"] = self.refresh_index()
        return out

    def add_episode(self, episode: dict, events: list, recoveries: list, refresh_index=True) -> dict:
        self._append("episodes", [episode])
        self._append("events", events)
        self._append("recoveries", recoveries)
        return self.rebuild(refresh_index)

    def _write_db(self, cards):
        tmp = self.path / "cards.sqlite.tmp"
        tmp.unlink(missing_ok=True)
        con = sqlite3.connect(tmp)
        con.execute(f"CREATE TABLE cards(memory_id TEXT PRIMARY KEY, {', '.join(META_COLS)}, text)")
        con.executemany(f"INSERT INTO cards VALUES({','.join('?' * (len(META_COLS) + 2))})",
                        [(c.memory_id, c.layer, *[c.meta.get(k) for k in META_COLS[1:]], c.text) for c in cards])
        con.commit()
        con.close()
        os.replace(tmp, self.path / "cards.sqlite")

    def cards(self, ids=None) -> dict:
        db = self.path / "cards.sqlite"
        if not db.exists():
            return {}
        con = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
        con.row_factory = sqlite3.Row
        if ids is None:
            rows = con.execute("SELECT * FROM cards").fetchall()
        else:
            ids = list(ids)
            rows = con.execute(f"SELECT * FROM cards WHERE memory_id IN ({','.join('?' * len(ids))})", ids).fetchall() if ids else []
        con.close()
        return {r["memory_id"]: dict(r) for r in rows}

    # ------------------------------------------------------------ AutoRAG lite
    def _env(self):
        return {**os.environ, "AUTORAG_CONFIG": str(self.path / "autorag-config.json"), "AUTORAG_NO_UPDATE_CHECK": "1",
                "PATH": AUTORAG_BIN + ":" + os.environ.get("PATH", "")}

    def _write_config(self):
        p = self.path.resolve()
        cfg = {"searchPaths": [str(p / "cards")], "workspacePath": str(p / "workspace"),
               "memoryPath": str(p / "workspace" / "memory.json"), "languages": ["en"],
               "minSync": {"enabled": True, "autoInstall": True, "embedder": {"id": EMBEDDER}},
               "dupey": {"enabled": False}, "excludeExactDuplicates": False}
        (p / "workspace").mkdir(parents=True, exist_ok=True)
        (p / "autorag-config.json").write_text(json.dumps(cfg, indent=2) + "\n")

    def refresh_index(self, full=False) -> dict:
        t0 = time.time()
        cmd = ["autorag", "lite", "refresh", "--json", "--method", "parsed,minsync"] + (["--full"] if full else [])
        p = subprocess.run(cmd, capture_output=True, text=True, env=self._env(), timeout=3600)
        return {"exit": p.returncode, "s": round(time.time() - t0, 1),
                **({"stderr": p.stderr[-300:]} if p.returncode else {})}

    def search(self, query: str, k: int = 300) -> tuple[list, int]:
        """AutoRAG lite top-k card ids (no LLM), and the time in ms."""
        if not any((self.path / "cards").rglob("*.md")):
            return [], 0
        t0 = time.time()
        p = subprocess.run(["autorag", "lite", "retrieve", query, "--top-k", str(k), "--json"],
                           capture_output=True, text=True, env=self._env(), timeout=180)
        ms = round((time.time() - t0) * 1000)
        try:
            results = json.loads(p.stdout[p.stdout.find("{"):])["results"]
        except (ValueError, KeyError):
            return [], ms
        ids = []
        for r in results:
            mid = Path(r.get("source", "")).stem
            if mid and mid not in ids:
                ids.append(mid)
        return ids, ms

    def bundle(self, query, mode="failure", failure_type=None, target=None, task_id=None, k=300, top=5) -> dict:
        ids, ms = self.search(query, k)
        info = self.cards(ids)
        cands = [{**info[m], "rank": i + 1} for i, m in enumerate(ids) if m in info]
        b = make_bundle(self, cands, query, mode, failure_type, target, task_id, top)
        b["latency_ms"] = {"search": ms}
        return b

    # ------------------------------------------------------------ freeze
    def snapshot(self, dest) -> "MemoryStore":
        dest = Path(dest)
        if dest.exists():
            shutil.rmtree(dest)
        shutil.copytree(self.path, dest)
        s = MemoryStore(dest)          # rewrites the config with the new paths
        s.refresh_index()              # the index stores absolute paths: refresh against the copy
        return s
