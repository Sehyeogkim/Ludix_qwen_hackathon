"""Model specs. Prices: Alibaba Cloud Model Studio pricing page, International (Singapore), tier 0 < tokens <= 1M,
checked 2026-12-10. Keys are never stored here: see secrets.py."""
from dataclasses import dataclass, field

BASE_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"


@dataclass(frozen=True)
class ModelSpec:
    role: str                      # what the model is used for (goes into the ledger)
    model: str                     # model id sent to the API
    usd_in_per_m: float            # price per 1M prompt tokens
    usd_out_per_m: float           # price per 1M completion tokens (thinking tokens are billed as output)
    params: dict = field(default_factory=dict)   # extra request fields (max_tokens, enable_thinking, thinking_budget)
    base_url: str = BASE_URL


MODELS = {
    # Orchestrator: reads the camera images + perception + memory and writes Python against the skill API.
    "orchestrator": ModelSpec("orchestrator", "qwen4-max", 1.5, 4.5,
                              {"max_tokens": 6000, "enable_thinking": True, "thinking_budget": 1500}),
    "orchestrator_nothink": ModelSpec("orchestrator", "qwen4-max", 1.5, 4.5,
                                      {"max_tokens": 1500, "enable_thinking": False}),
    # AutoRAG advisor: reads the retrieved experience cards and writes a few lines of advice.
    "advisor": ModelSpec("advisor", "qwen3.8-flash", 0.15, 0.47,
                         {"max_tokens": 800, "enable_thinking": False}),
}
