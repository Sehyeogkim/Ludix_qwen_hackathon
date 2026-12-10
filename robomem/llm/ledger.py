"""Append-only cost ledger (JSON lines). Every call is written before the reply is returned, and a call is refused
when the running total has reached the cap. Default file runs/cost_ledger.jsonl, cap $50; override with env
ROBOMEM_LEDGER and ROBOMEM_BUDGET_USD."""
import json
import os
import threading
import time
from pathlib import Path


class BudgetExceeded(RuntimeError):
    pass


class CostLedger:
    def __init__(self, path=None, cap_usd=None):
        self.path = Path(path or os.environ.get("ROBOMEM_LEDGER", "runs/cost_ledger.jsonl"))
        self.cap_usd = float(cap_usd if cap_usd is not None else os.environ.get("ROBOMEM_BUDGET_USD", 50))
        self._lock = threading.Lock()

    def total(self) -> float:
        if not self.path.exists():
            return 0.0
        s = 0.0
        for line in self.path.read_text().splitlines():
            if line.strip():
                s += json.loads(line).get("usd", 0.0)
        return s

    def check(self):
        spent = self.total()
        if spent >= self.cap_usd:
            raise BudgetExceeded(f"spent ${spent:.4f} of ${self.cap_usd:.2f} cap")
        return spent

    def add(self, **entry) -> dict:
        entry = {"time": time.strftime("%Y-%m-%dT%H:%M:%S"), **entry}
        with self._lock:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with self.path.open("a") as f:
                f.write(json.dumps(entry, ensure_ascii=False) + "\n")
        return entry
