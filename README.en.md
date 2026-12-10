# Ludix: robots that remember how they recovered

Build with Qwen: AutoRAG Hackathon 2026 · Team WEMINE

<p align="center"><img src="media/autorag_loop.gif" alt="AutoRAG retrieval loop" width="720"></p>
<p align="center"><sub>On a failure the orchestrator queries the AutoRAG Agent, which retrieves similar past failure-recovery cards and returns a recovery hint. (Illustration; the final evaluation used qwen4-max as orchestrator and 300 candidates → top 5.)</sub></p>

## What we did

- A robot arm in simulation tries to put two cans in a basket, and sometimes fails partway (a missed grasp, a dropped can).
- A Qwen model watches through cameras, writes code to recover, and can consult a memory of 1,000 past attempts.
- We compared two ways of giving it that memory. **memory.md** hands it the whole memory as one note in every call. **AutoRAG** fetches only the past failures that match the current one.
- On the same 20 test episodes, AutoRAG did best: **11/20**, versus 7/20 with memory.md and 9/20 with no memory.

## Result

LIBERO-10 task 0 ("put both the alphabet soup and the tomato sauce in the basket"). Every condition ran the same 20 evaluation episodes, on start states never used to build the memory. Details: [final_result/README.md](final_result/README.md).

| Condition | Success | Per episode (O = success) | Cost |
|---|---|---|---|
| B. Qwen orchestrator, no memory | 9/20 | `O...O...OO...OO.OOO.` | $1.09 |
| C. + memory.md (whole file in every call) | 7/20 | `O.OO.O..OO...O......` | $1.35 |
| D. + AutoRAG (retrieved per failure) | **11/20** | `O.OOOO..O.O.OOO..O..` | $1.15 |
| D, replicate run (same 20 episodes) | **11/20** | `O.O..O..OO..O.OO.OOO` | $1.26 |

- **Takeaway:** retrieving only the experience that fits the current failure helped. Pasting the whole memory into every call did worse than no memory at all.
- **Caveat 1 (not significant):** with 20 episodes per condition these gaps are within noise. Fisher exact test: D vs C p = 0.34, D vs B p = 0.75.
- **Caveat 2 (single runs are noisy):** the D replicate repeated 11/20, but only 12 of the 20 episodes came out the same way.
- **Caveat 3 (memory mismatch):** the memory was collected by a robot that knew exact object positions. The evaluated robot sees through a camera. That mismatch is one likely reason memory.md hurt.

## Demo

[![memory.md vs AutoRAG on the same start state](final_result/videos/recover_side_by_side_v3_contact.jpg)](final_result/videos/recover_side_by_side_v3.mp4)

Same start state, side by side. With memory.md, the robot repeats a generic recipe and fails. With AutoRAG, it retrieves a card for the same failure, re-grasps and succeeds. All clips replay recorded simulator states. What each clip shows: [final_result/videos/README.md](final_result/videos/README.md).

Web UI (recorded episodes, the experience library, a failure/recovery comparison): https://ludix-qwen-hackathon.vercel.app. To run it locally:

```sh
cd ui && npm ci && npm run dev      # http://127.0.0.1:5181
```

## How it works

```mermaid
flowchart LR
  CAM[Camera images] --> PER[Perception<br/>Grounding DINO + SAM 2.1 + depth]
  PER --> ORC[qwen4-max orchestrator<br/>writes Python]
  ORC --> SK[Code skills<br/>move_above / grasp / place_in]
  ORC --> VLA[SmolVLA policy]
  SK --> DET{Failure detected in code?<br/>gripper width, stall, re-perceived pose}
  VLA --> DET
  DET -- no --> DONE[Next step / success]
  DET -- yes --> RAG[AutoRAG: 300 candidates<br/>Qwen3-Embedding-0.6B]
  RAG --> RR[Rerank: failure type, then object, then utility<br/>0.6 recovered + 0.3 success + 0.1 speed]
  RR --> ADV[Top 5 + lesson + contrast pair<br/>qwen3.8-flash advisor]
  ADV --> ORC
```

The memory holds 6,935 cards built from 1,000 earlier rollouts of the same task, in four kinds: event, recovery, lesson and pair (S8ko schema). memory.md and AutoRAG were built from exactly the same rollouts, and both were frozen during evaluation.

## Models

| Model | Used for |
|---|---|
| qwen4-max (thinking on, budget 1,500 tokens) | Orchestrator: reads images, perception output and memory; writes and rewrites the robot program |
| qwen3.8-flash | Memory advisor: turns retrieved cards into 1-4 lines of advice |
| Qwen3-Embedding-0.6B (via AutoRAG) | Embeds memory cards and queries |
| SmolVLA (`lerobot/smolvla_libero`) | Robot action policy behind the `vla()` skill |
| Grounding DINO tiny, SAM 2.1 hiera-small, depth | Object boxes, masks and 3D positions from the cameras |
| gpt-6-luna (**not Qwen**) | Used **only to collect the 1,000 memory rollouts**, not in any evaluated condition |

## Generalization (early runs only; not part of the headline result)

- **New objects:** we tried objects the robot never handled: a water bottle, plus the props in `assets/objects`. These are early runs, made with an older setup: the gpt-6-luna orchestrator and exact object positions. See [final_result/generalization_water_bottle](final_result/generalization_water_bottle/README.md).
- **Re-run with the final setup (2026-12-10):** AutoRAG went 10/10 on the water bottle, with zero failures, so the memory was never used. This test therefore does not separate the conditions.

## Repo layout

| Path | What |
|---|---|
| `robomem/` | The code: Qwen client and cost ledger, perception, memory (cards, AutoRAG store, rerank, advisor, memory.md), orchestrator loop and skills, LIBERO + SmolVLA sim, eval runner |
| `final_result/` | Final numbers, per-episode logs, the exact memory used by C and D, and the videos |
| `ui/` | Web UI (Vite) |
| `assets/` | New object models used for generalization |
| `tests/` | Offline unit tests (no API calls) |
| `media/` | Earlier side-by-side videos and contact sheets |

## Reproduce

Python 3.12, torch, mujoco 3.2.6, robosuite 1.4.0, LeRobot 0.7.0 (LIBERO), AutoRAG 2.17.2.

```sh
export QWEN_API_KEY=...   # your own key, from the environment; never commit it
export PYTHONPATH=. MUJOCO_GL=cgl HF_HUB_OFFLINE=1 TOKENIZERS_PARALLELISM=false
export LIBERO_CONFIG_PATH=<dir with LIBERO config.yaml> SMOLVLA_DIR=<local smolvla_libero snapshot>
export ROBOMEM_BUDGET_USD=20   # calls are refused once the cost ledger reaches this

python -m pytest -q tests                                      # offline checks
python -m robomem.eval.run --condition B --mode eval --task 0 --inits 30-49 --out runs/B_eval
python -m robomem.eval.run --condition C --mode eval --task 0 --inits 30-49 --store <memory.md store> --out runs/C_eval
python -m robomem.eval.run --condition D --mode eval --task 0 --inits 30-49 --store <AutoRAG store> --out runs/D_eval
python -m robomem.eval.report runs/B_eval runs/C_eval runs/D_eval --md
```

- **Stdin:** run Python with stdin closed (`< /dev/null`); otherwise LIBERO asks a question on first import.
- **Rebuild the search index:** the AutoRAG index is not committed (775 MB). Rebuild it from `final_result/memory/autorag_lib_1000/cards/` with `autorag lite refresh`.
- **Coding rules:** this code was written under the rules in `AGENTS.md`.

## 한국어 요약

로봇 팔이 캔 두 개를 바구니에 넣다가 실패하면, Qwen이 카메라로 보고 복구 코드를 짜요. 이때 과거 1,000번의 시도에서 모은 기억을 참고해요.

기억을 주는 방법 두 가지를 비교했어요.
- memory.md: 기억 전체를 메모 한 장으로 통째로 넣어요.
- AutoRAG: 지금 실패와 비슷한 과거 실패만 찾아서 넣어요.

같은 평가 20판 결과예요.
- AutoRAG: 11/20 (다시 돌려도 11/20)
- 기억 없음: 9/20
- memory.md: 7/20

다만 20판이라 통계적으로 유의하지 않아요(p ≥ 0.34). 물병 같은 새 물체는 초기 실험만 했어요.
