"""The AutoRAG agent's answer: qwen3.8-flash (thinking off) reads the retrieved cards and writes short advice for the
orchestrator. No call is made when nothing was retrieved."""
from robomem.llm import MODELS, QwenClient

from .retrieval import to_prompt

SYSTEM = ("You advise a robot-arm orchestrator that writes Python to recover from a failure. Use only the memory "
          "cards given. In at most 4 short sentences: what to do now (skills, heights, order), why (cite card ids), "
          "and what to avoid. If the cards do not fit the situation, say so in one sentence.")


class Advisor:
    def __init__(self, client: QwenClient | None = None):
        self.client = client or QwenClient(MODELS["advisor"])

    def advise(self, bundle: dict, situation: str | None = None) -> dict:
        if not (bundle["items"] or bundle.get("task")):
            return {"advice": "", "skipped": "no cards", "usd": 0.0, "seconds": 0.0}
        msgs = [{"role": "system", "content": SYSTEM},
                {"role": "user", "content": f"Situation: {situation or bundle['query']}\n\n{to_prompt(bundle)}"}]
        r = self.client.ask(msgs, tag=f"advisor_{bundle['mode']}")
        return {"advice": r.text.strip(), "usd": r.usd, "seconds": round(r.seconds, 2),
                "card_ids": [c["memory_id"] for c in bundle["items"]]}
