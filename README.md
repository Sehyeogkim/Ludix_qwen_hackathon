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

## How to reproduce

### Hardware and time (what we used)
- Mac mini, Apple M6, 24 GB RAM, PyTorch on MPS. One simulator process at a time (each loads SmolVLA,
  Grounding DINO and SAM 2); keep at least 20 % RAM free. Peak memory per process: not measured yet.
- Wall time per episode in our smoke runs: 19-35 s when the first program succeeds, up to 160 s when the episode
  goes through several failures (LIBERO limit 520 control steps). A 20-episode run: roughly 10-50 min.
- Cost per episode in our smoke runs: $0.004-0.07 (qwen4-max calls dominate; see `runs/cost_ledger.jsonl`).

### Software
Python 3.12, torch 2.15, transformers 5.22, mujoco 3.2.6, robosuite 1.4.0, LeRobot 0.7.0 with its LIBERO
integration, scipy, pillow, pytest; AutoRAG 2.17.2 (`autorag` CLI on PATH, `~/.bun/bin`).
Models (Hugging Face): `lerobot/smolvla_libero` (revision a24f1f38), `IDEA-Research/grounding-dino-tiny`,
`facebook/sam2.1-hiera-small`; AutoRAG downloads `Qwen/Qwen3-Embedding-0.6B` on first index.

### Key and environment
```sh
export QWEN_API_KEY=...            # or QWEN_API_KEY=... in ~/.config/qwen_hackathon/qwen.env (never committed)
export PYTHONPATH=. MUJOCO_GL=cgl HF_HUB_OFFLINE=1 TOKENIZERS_PARALLELISM=false
export LIBERO_CONFIG_PATH=<dir with LIBERO config.yaml> SMOLVLA_DIR=<local smolvla_libero snapshot>
export ROBOMEM_BUDGET_USD=20       # hard cap: calls are refused once runs/cost_ledger.jsonl reaches it
```
Run python with stdin closed (`< /dev/null`): LIBERO asks a question on first import otherwise.

### Checks (cheap)
```sh
python -m pytest -q tests                                       # offline, no API calls
python -m robomem.llm.smoke advisor orchestrator_nothink        # one tiny Qwen call each (< $0.001)
python -m robomem.perception.check_libero --task 0 --inits 0-19 # perception error vs simulator (no API calls)
python -m robomem.memory.check_store --records <dir> --n 10     # incremental AutoRAG store on recorded episodes
```

### The experiment
Conditions: **B** no memory, **C** memory.md (the whole summary in every call), **D** AutoRAG cards +
qwen3.8-flash advice. Task: LIBERO-10 task 0 ("put both the alphabet soup and the tomato sauce in the basket").
Learning uses start states 0-19, evaluation 30-49 (never seen while learning).

```sh
# learn: memory starts empty and grows after every episode; snapshots after 5, 10, 15, 20 episodes
python -m robomem.eval.run --condition C --mode learn --task 0 --inits 0-19 --store runs/memC --out runs/C_learn
python -m robomem.eval.run --condition D --mode learn --task 0 --inits 0-19 --store runs/memD --out runs/D_learn
# eval: memory frozen at 20 episodes
python -m robomem.eval.run --condition C --mode eval --task 0 --inits 30-49 --store runs/memC_ep20 --out runs/C_eval
python -m robomem.eval.run --condition D --mode eval --task 0 --inits 30-49 --store runs/memD_ep20 --out runs/D_eval
# baseline without memory
python -m robomem.eval.run --condition B --mode eval --task 0 --inits 30-49 --out runs/B_eval
# numbers to paste: n/N, cost, time, learning curve per 5 episodes
python -m robomem.eval.report runs/C_learn runs/D_learn
python -m robomem.eval.report runs/B_eval runs/C_eval runs/D_eval --md
```
Each run writes `episodes.jsonl`, `events.jsonl`, `recoveries.jsonl`, `calls.jsonl` (every orchestrator call: images
described, code, memory cards and advice used) and `summary.json`. Finished episodes are skipped on restart.
Episodes that end on an API error are marked `infra_error`, excluded from the counts and not added to memory.

What the agent sees: camera images (front and wrist), perception output, gripper position and width. The simulator's
goal check is used only to score an episode and to end it on success.

## Models (what each is used for)

| Model | Where | Use |
| --- | --- | --- |
| qwen4-max (thinking on, budget 1,500 tokens) | Qwen API | Orchestrator: reads the camera images, perception output and memory, writes the Python program for the robot, and rewrites it after each failure |
| qwen3.8-flash (thinking off) | Qwen API | Memory advisor: reads the retrieved experience cards and writes 1-4 lines of advice for the orchestrator |
| Qwen3-Embedding-0.6B | local, via AutoRAG lite | Embeds experience cards and queries for retrieval |
| SmolVLA (`lerobot/smolvla_libero`) | local | Robot action policy behind the `vla()` skill |
| Grounding DINO tiny | local | Finds object boxes from their names in the camera images |
| SAM 2.1 hiera-small | local | Turns each box into an object mask; with depth this gives the 3D position |

## Results

See [RESULTS.md](RESULTS.md). Numbers there come only from finished runs, with their condition labels.

See `AGENTS.md` for the rules this code was written under.
