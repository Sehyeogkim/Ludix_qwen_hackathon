# CLAUDE.md

Guide for Claude Code (and other coding agents) working in this repository. Also read `AGENTS.md` (working rules); this file does not replace it.

## What this repo is
Ludix, our Build with Qwen: AutoRAG Hackathon 2026 project (team WEMINE). A simulated robot arm (LIBERO-10 task 0, SmolVLA) sometimes fails mid-task. A Qwen orchestrator (qwen4-max, thinking on) calls three tools, perception `locate()`, code skills and SmolVLA, and recovers. We compare three memory conditions on the same 20 evaluation episodes:
- B: no memory, 9/20
- C: memory.md (one summary file in every call), 7/20
- D: AutoRAG Agent retrieval, 11/20 (replicate 11/20)

## Layout
| Path | What |
|---|---|
| `robomem/llm/` | Qwen client (OpenAI-compatible), JSON parsing, cost ledger, key loading |
| `robomem/perception/` | Grounding DINO tiny + SAM 2.1 + depth → object positions (`locate()`) |
| `robomem/memory/` | experience cards, AutoRAG store (`store.py`: `autorag lite refresh/retrieve`), rerank (`retrieval.py`, `utility.py`), qwen3.8-flash advisor (`advisor.py`), memory.md builder |
| `robomem/orchestrator/` | the loop (`loop.py`), prompt, code skills, failure guard |
| `robomem/sim/` | LIBERO + SmolVLA arm and cameras |
| `robomem/eval/` | `run.py` (episodes), `report.py` (tables) |
| `final_result/` | **Frozen.** Final numbers, per-episode logs, the exact memory used by C and D, videos |
| `ui/` | Demo UI (Vite), owned by a teammate; deployed at https://ludix-qwen-hackathon.vercel.app |
| `tests/` | Offline tests, no API calls |

## How AutoRAG is used
- Store: `final_result/memory/autorag_lib_1000/` (6,935 cards from 1,000 rollouts; S8ko schema: event, recovery, lesson, pair). The search index (`workspace/`, 775 MB) is not committed; rebuild with `autorag lite refresh`.
- In condition D, AutoRAG is queried on **every** orchestrator call: task start, each subtask start, and every detected failure. 300 candidates (Qwen3-Embedding-0.6B) → rerank by failure type → object → utility (0.6 recovered + 0.3 final success + 0.1 speed) → top 5 + lesson + contrast pair → qwen3.8-flash advice → orchestrator prompt.
- Memory is frozen during evaluation; in learning runs new cards are added after each episode.

## Commands
```sh
python -m pytest -q tests                      # offline, no key needed
python -m robomem.eval.run --condition D --mode eval --task 0 --inits 30-49 --store <AutoRAG store> --out runs/D_eval < /dev/null
python -m robomem.eval.report runs/B_eval runs/C_eval runs/D_eval --md
cd ui && npm ci && npm run dev                 # http://127.0.0.1:5181
```
- Key: `QWEN_API_KEY` from the environment or an untracked `.env`. Never commit, print or log it.
- Run Python with stdin closed (`< /dev/null`), or LIBERO stops on a config prompt.
- `ROBOMEM_BUDGET_USD` caps API spend; calls are refused past it.

## Rules
- Do not edit `final_result/` numbers or logs; add new runs as new folders with their own README.
- Keep condition labels with every number (orchestrator model, perception vs ground truth, memory frozen or learning, n).
- Simulator ground truth is for scoring only, never an orchestrator input.
- `*.mp4` is git-ignored; add videos with `git add -f` only when they belong in `final_result/videos/` or `media/`.
- No force push. Mac mini: keep 20% RAM free; one perception simulator at a time.
