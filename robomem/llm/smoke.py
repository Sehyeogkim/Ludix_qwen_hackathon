"""One tiny live call per model to check the key and the endpoint (well under $0.01).

    python -m robomem.llm.smoke [advisor|orchestrator_nothink|orchestrator]
"""
import sys

from . import MODELS, QwenClient


def main(names):
    for name in names or ["advisor"]:
        c = QwenClient(MODELS[name])
        obj, reps = c.ask_json([{"role": "user", "content": 'Return {"ok": true, "n": 3} as JSON.'}], tag="smoke")
        r = reps[-1]
        print(f"{name}: {c.spec.model} -> {obj}  tokens {r.prompt_tokens}/{r.completion_tokens}  ${r.usd:.6f}  {r.seconds:.1f}s")
    print(f"ledger total ${c.ledger.total():.6f} ({c.ledger.path})")


if __name__ == "__main__":
    main(sys.argv[1:])
