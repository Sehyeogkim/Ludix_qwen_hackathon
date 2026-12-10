"""Qwen access over the OpenAI-compatible endpoint (DashScope international, compatible mode).

    from robomem.llm import QwenClient, MODELS
    llm = QwenClient(MODELS["orchestrator"])
    reply = llm.ask([{"role": "user", "content": "hi"}])
    obj, reply = llm.ask_json(messages, check=lambda d: d)
"""
from .models import MODELS, ModelSpec
from .jsonparse import extract_json
from .ledger import CostLedger, BudgetExceeded
from .client import QwenClient, Reply, image_part

__all__ = ["MODELS", "ModelSpec", "extract_json", "CostLedger", "BudgetExceeded", "QwenClient", "Reply", "image_part"]
