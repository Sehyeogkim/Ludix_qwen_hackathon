# Ludix: robots that remember how they recovered

A Qwen orchestrator drives a LIBERO robot arm. It sees the scene through cameras, writes Python against a small
skill API, and when code detects a failure it searches an AutoRAG memory of past failures and recoveries for
advice. The memory grows while learning and is frozen for evaluation.

```
camera images -> perception (Grounding DINO + SAM 2 + depth) -> qwen4-max writes code -> skills / SmolVLA
                                                                        ^                       |
                                   AutoRAG memory + qwen3.8-flash advice <---- failure detected -
```

## Layout

| Path | What |
| --- | --- |
| `robomem/llm` | Qwen client (OpenAI-compatible endpoint), JSON extraction, cost ledger |
| `robomem/perception` | Object positions from RGB-D: DINO boxes, SAM 2 masks, depth, corrections |
| `robomem/memory` | Experience cards, retrieval and advice (in progress) |
| `robomem/orchestrator` | The control loop and skill API (in progress) |
| `robomem/eval` | Learn / evaluate runner (in progress) |
| `ui/` | Web UI (separate teammate) |

## Setup

Python 3.11+ with `torch`, `transformers`, `scipy`, `pillow`, `pytest`; LIBERO and LeRobot for the simulator.
Put the key in the environment or a file that is not committed:

```sh
export QWEN_API_KEY=...            # or put QWEN_API_KEY=... in ~/.config/qwen_hackathon/qwen.env
python -m pytest -q tests          # offline tests
python -m robomem.llm.smoke advisor orchestrator_nothink   # one tiny live call each
```

Costs are written to `runs/cost_ledger.jsonl`; calls stop at `ROBOMEM_BUDGET_USD` (default $50).

## Models

| Model | Use |
| --- | --- |
| qwen4-max | Orchestrator: reads camera images and state, writes robot control code and recovery plans |
| qwen3.8-flash | Memory advisor: reads retrieved experience cards and writes short advice |
| Qwen3-Embedding-0.6B | Embedding experience cards for retrieval (local) |
| SmolVLA (smolvla_libero) | Robot action policy |
| Grounding DINO tiny, SAM 2.1 hiera-small | Object detection and segmentation |

See `AGENTS.md` for the rules this code was written under.
