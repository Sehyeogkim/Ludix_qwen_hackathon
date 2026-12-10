# Final result (2026-12-10)

Task: LIBERO-10 task 0, "put both the alphabet soup and the tomato sauce in the basket".
Evaluation: the same 20 episodes for every condition (`runs/plan_eval.json`, jobs 0-19: 15 held-out initial states × seeds; none of them was used to build the memory).

## Result

| Condition | Memory given to the orchestrator | Success (20 eps) | Per-episode (O = success) | Recovered / failure attempts | Cost |
|---|---|---|---|---|---|
| B. Orchestrator only | none | **9/20** | `O...O...OO...OO.OOO.` | 11/54 | $1.09 |
| C. Orchestrator + memory.md | `memory/memory_md/memory.md` (2,854 chars, whole file in every call) | **7/20** | `O.OO.O..OO...O......` | 14/55 | $1.35 |
| D. Orchestrator + AutoRAG | `memory/autorag_lib_1000/` (6,935 cards, retrieved per situation) | **11/20** | `O.OOOO..O.O.OOO..O..` | 14/40 | $1.15 |
| D replicate (same settings, re-run) | same | **11/20** | `O.O..O..OO..O.OO.OOO` | | $1.26 |

Fisher exact test (two-sided, 20 vs 20): D vs C p = 0.34, B vs C p = 0.75, D vs B p = 0.75. None of the differences is statistically significant at n = 20.

## Setup (all three conditions)
- Orchestrator: `qwen4-max`, thinking on (thinking_budget 1500). It writes Python that calls three tools: perception, code skills (`move_above`, `grasp`, `place_in`, …) and the SmolVLA policy (`vla`).
- Perception: Grounding DINO tiny + SAM 2.1 + depth. The simulator's ground-truth poses are used only to score success.
- Failure detection in code (gripper width, blocked/stall, re-perceived height and position).
- D only: on start and on every failure, AutoRAG lite retrieves 300 candidates (Qwen3-Embedding-0.6B), the cards are re-ranked by failure type → object → utility (0.6 recovered + 0.3 final success + 0.1 speed), the top 5 + lesson + contrast pair go to a `qwen3.8-flash` advisor, and the cards plus advice go into the orchestrator prompt.
- Memory source (C and D): 1,000 earlier rollouts of the same task by an orchestrator (gpt-6-luna) with SmolVLA and code skills that had ground-truth object positions. C and D were built from exactly the same rollouts. The memory was frozen during evaluation.

## Conclusion
1. AutoRAG retrieval gave the highest success (11/20). memory.md gave the lowest (7/20), below the orchestrator without any memory (9/20).
2. Takeaway: putting a whole summary file into every call can hurt when the memory does not match the current situation. Here the summary was learned by a robot with perfect object positions, while the evaluated robot perceives with a camera. Retrieving only the experience that fits the current failure (AutoRAG) avoided that.
3. Caveat: with 20 episodes per condition these differences are within noise (p ≥ 0.34). The same memory.md condition, re-run on another machine, gave 5/20. B combines two runs: jobs 0-9 on a teammate's Mac and jobs 10-19 on the Mac mini, with the same settings.

## Generalization: unseen water bottle (early setup)
With the same can-only memory, on a never-seen water bottle (50 episodes each): orchestrator only 9/50, + memory.md 5/50, + AutoRAG **15/50** (AutoRAG vs memory.md p = 0.023). That run used gpt-6-luna and ground-truth object positions. See `generalization_water_bottle/README.md`.

## Files
- `videos/`: side-by-side and per-side replays where memory.md fails and AutoRAG recovers (see `videos/README.md`).
- `generalization_water_bottle/`: the unseen-object result above.
- `memory/memory_md/memory.md`: the exact memory.md used by condition C.
- `memory/autorag_lib_1000/`: the exact AutoRAG library used by condition D. `cards/` (event, recovery, lesson, pair; S8ko schema), `memory.sqlite` (details and utility tables), `build.json`, `autorag-config.json`. The AutoRAG search index (`workspace/`, 775 MB) is not included. Rebuild it from `cards/` with the AutoRAG CLI (`autorag lite refresh`).
- `runs/<condition>/index.jsonl`: one line per episode (success, steps, calls, failures, recoveries, cost). `runs/<condition>/episodes/<id>/`: `llm.jsonl` (every orchestrator call: images summary, prompt incl. memory, code it wrote), `events.jsonl` (detected failures), `attempts.jsonl`, `meta.json`.
  - `B_no_memory_jobs00-09_sangmin/` + `B_no_memory_jobs10-19/`, `C_memory_md/`, `D_autorag/`, `D_autorag_replicate/`
- More results (learning from an empty memory, generalization, earlier runs): branch `results-1210`, folder `results/`.

## 한국어 요약
같은 평가 20판에서 오케스트레이터만 9/20, +memory.md 7/20, +AutoRAG 11/20이에요. 같은 1,000판 경험을 memory.md 한 장으로 통째로 넣으면 기억이 없을 때보다 낮았고, 상황에 맞는 경험만 찾아 주는 AutoRAG가 가장 높았어요. 기억이 지금 상황과 맞지 않으면(정답 좌표로 모은 요령을 카메라로 보는 로봇이 씀) 통째로 넣은 memory.md는 오히려 해로울 수 있어요. 다만 20판이라 통계적으로 유의한 차이는 아니에요(p ≥ 0.34).
