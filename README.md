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
| `robomem/memory` | Experience cards, AutoRAG lite store (incremental), utility rerank, advisor, memory.md |
| `robomem/orchestrator` | The control loop, skill API, failure guard |
| `robomem/sim` | LIBERO-10 + SmolVLA arm, RGB-D camera views |
| `robomem/eval` | Learn (memory grows) / eval (memory frozen) runner for conditions B, C, D |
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

## Running the comparison

```sh
export PYTHONPATH=. MUJOCO_GL=cgl LIBERO_CONFIG_PATH=<libero config dir> SMOLVLA_DIR=<smolvla_libero snapshot>
# learn: memory starts empty and grows after every episode (snapshots after 5, 10, 15, 20)
python -m robomem.eval.run --condition D --mode learn --task 0 --inits 0-19 --store runs/memD --out runs/D_learn
python -m robomem.eval.run --condition C --mode learn --task 0 --inits 0-19 --store runs/memC --out runs/C_learn
# eval: memory frozen at 20 episodes, start states not used for learning
python -m robomem.eval.run --condition D --mode eval --task 0 --inits 30-49 --store runs/memD_ep20 --out runs/D_eval
python -m robomem.eval.run --condition C --mode eval --task 0 --inits 30-49 --store runs/memC_ep20 --out runs/C_eval
```

Conditions: B no memory, C memory.md (whole summary every call), D AutoRAG cards + qwen3.8-flash advice.
The simulator's goal check is used only to score an episode (and to end it on success); the agent sees camera images,
perception output and proprioception.

## Models

| Model | Use |
| --- | --- |
| qwen4-max | Orchestrator: reads camera images and state, writes robot control code and recovery plans |
| qwen3.8-flash | Memory advisor: reads retrieved experience cards and writes short advice |
| Qwen3-Embedding-0.6B | Embedding experience cards for retrieval (local) |
| SmolVLA (smolvla_libero) | Robot action policy |
| Grounding DINO tiny, SAM 2.1 hiera-small | Object detection and segmentation |

See `AGENTS.md` for the rules this code was written under.
