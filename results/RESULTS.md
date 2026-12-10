# Results (2026-12-10, Build with Qwen: AutoRAG Hackathon)

Generated 2026-12-10 16:10 KST from `data/summary_1210.json` (`nor191_results.py`, `nor191_results_md.py`). Runs still in progress are marked **partial**; this branch will be updated.
Earlier experiments (GT coordinates, model trials, null results, perception accuracy, models, cost): see [EARLIER.md](EARLIER.md). File map: [README.md](README.md).

## Setup common to every row below

- Task: LIBERO-10 task 0 (put the alphabet soup and the tomato sauce in the basket), SmolVLA policy, MuJoCo 3.2.6.
- When a failure is detected, a Qwen orchestrator (qwen4-max, thinking ON, budget 1500) reads the scene and writes recovery code (code skills or a SmolVLA instruction).
- Perception is **camera-based** (Grounding DINO + depth, per call). No ground-truth coordinates. No wrist fix.
- Eval starts: `data/nor191/plan_eval.json` jobs 0-19 (15 start states never used in any memory). Each memory is **frozen** during evaluation.
- Success = both cans in the basket at the end of the episode. n is small: read every difference with its Fisher exact p (two-sided).

## Main comparison (same eval jobs)

| Condition | Memory | jobs 0-9 | jobs 0-19 | curve (jobs 0-19) | cost (0-19) | mean episode time | p vs B | p vs D ep50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B no memory | none | 4/10 | 9/20 | `O...O...OO...OO.OOO.` | $1.09 | 178 s | - | 0.527 |
| C memory.md lib_1000 (mini) | memory.md of lib_1000 (1000 earlier rollouts) | 6/10 | 7/20 | `O.OO.O..OO...O......` | $1.35 | 124 s | 0.748 | 0.205 |
| C memory.md lib_1000 (sangmin nor187, orchestrator thinking OFF) | same memory.md; orchestrator qwen4-max thinking OFF | 3/10 | 5/20 | `O.O.....O........O.O` | $1.48 | 128 s | 0.320 | 0.054 |
| D AutoRAG lib_1000 k300 | AutoRAG over lib_1000 (6935 cards), k=300, advisor qwen3.8-flash | 6/10 | 11/20 | `O.OOOO..O.O.OOO..O..` | $1.15 | 107 s | 0.752 | 1.000 |
| C memory_md_ep50 (frozen) | memory.md built after the fact from the 50 episodes of the D learning pool | 8/10 | 17/20 | `OOOOOO..OOOOOOOO.OOO` | $1.05 | 101 s | 0.019 | 0.155 |
| D AutoRAG ep50 (learned from empty, frozen) | AutoRAG library grown from empty over 50 learning episodes (221 cards), k=300, advisor qwen3.8-flash | 6/10 | 12/20 | `..OOOO..OOO.O..O.OOO` | $1.11 | 114 s | 0.527 | - |
| C memory50.md (sangmin; eval-batch experience included, NOT fair) | memory.md from 50 nor187 episodes that include the eval starts | 9/10 | 9/10 (only jobs 0-9 were run) | `O.OOOOOOOO??????????` | $0.60 | 256 s | 0.024 | 0.204 |

Where each run happened: B no memory: 박상민 Mac (jobs 0-9) + Mac mini (10-19); C memory.md lib_1000 (mini): Mac mini, NOR-190; C memory.md lib_1000 (sangmin nor187, orchestrator thinking OFF): 박상민 Mac, NOR-187 (own 50-job plan, matched to plan_eval by init+seed); D AutoRAG lib_1000 k300: Mac mini, NOR-190; C memory_md_ep50 (frozen): Mac mini, NOR-191; D AutoRAG ep50 (learned from empty, frozen): Mac mini, NOR-191; C memory50.md (sangmin; eval-batch experience included, NOT fair): 박상민 Mac.

Caveats, honestly:
- Pairs with p < 0.05: C memory_md_ep50 (frozen) vs B no memory on jobs 0-19: 17/20, p=0.019; C memory50.md (sangmin; eval-batch experience included, NOT fair) vs B no memory on jobs 0-19: 9/10, p=0.024 (only jobs 0-9 run). Every other difference has p >= 0.05. 박상민's memory50.md is not a fair condition (its memory includes experience from the evaluation start states). With partial rows, p will change when the runs finish.
- `C memory_md_ep50` is not an independent learner. It is the memory.md built, after learning, from the same 50 episodes the AutoRAG pool learned from (same builder as lib_1000/memory.md). It isolates the memory *format* (summary file vs retrieval + advice) on identical experience.
- 박상민's NOR-187 C ran with the orchestrator thinking OFF (qwen4-max then often breaks the JSON format; see EARLIER.md), so it is a weaker setting than the mini's C.
- Many pairs are compared here and the p-values are not corrected for multiple comparisons; treat a single p near 0.02 as a hint, not proof.
- B combines two machines and code versions: jobs 0-9 ran on 박상민's Mac, jobs 10-19 on the Mac mini with the current code.
- The mini's C lib_1000 got 1/10 on jobs 10-19. That run (NOR-190, 12:25) used older code under heavy memory pressure, with memory-guard pauses. A rerun with the current code was planned and then cancelled, so this is unresolved.
- Jobs 0-9 were the headline for part of the day (Jeff cut the eval to 10, then extended it back to 20); both columns are shown.
- Episode time is the sum of simulation + model calls for one episode; machines differ (박상민's Mac is slower).

## Learning from empty memory (AutoRAG, NOR-191)

- 50 learning jobs (`data/nor191/plan_learn.json`; start states never in the eval set; jobs 20-49 use new seeds).
- Up to 3 learner processes shared **one** library (file lock: updates exclusive, retrieval shared). After every episode the library was rebuilt from all finished pool episodes (same builder as lib_1000) and the AutoRAG index refreshed (2-15 s per update).
- Each episode records the library version it saw (`lib_seen_start` / `lib_seen_end`, `data/summary_1210.json → learn_D_pool.per_episode`).
- Result: **31/50** successes, cost $3.39. Per 10 episodes in pool order: 1-10: 6/10, 11-20: 6/10, 21-30: 8/10, 31-40: 6/10, 41-50: 5/10.
  The learning jobs all have different start states and seeds, so this curve cannot show improvement by itself; the frozen evaluation above is the test.
- One episode (job 39) hit an LLM timeout at its first call (0 robot steps); it was removed as an infrastructure error and rerun (the rerun counts).

Library size over time (cards):

| pool episodes | event | recovery | pair | lesson | total |
| --- | --- | --- | --- | --- | --- |
| 10 | 29 | 14 | 3 | 1 | 47 |
| 20 | 65 | 25 | 5 | 2 | 97 |
| 30 | 82 | 35 | 6 | 2 | 125 |
| 40 | 120 | 47 | 8 | 4 | 179 |
| 50 | 148 | 57 | 10 | 6 | 221 |

For comparison, lib_1000 has 6935 cards from 1000 earlier rollouts.

Other learning runs:
- memory.md (C) learning on the Mac mini: stopped by Jeff after 9 episodes (4/9, $0.49); no eval from it.
- memory.md (C) learning, 50 episodes, 3 learners on the rollout PC (CBML): **in progress, partial** (numbers will be added).

## Cost

Ledger total on the Mac mini (all API calls today incl. earlier experiments): **$19.01** (12112 calls). Runs on 박상민's Mac and CBML are billed on the same key but are not in this ledger.

## 한국어 요약

- 같은 평가 판(카메라 인식, 기억 얼림)에서 비교했어요. 기억 없음(B), lib_1000 기반 memory.md(C)와 AutoRAG(D), 빈 기억에서 50판 배운 AutoRAG(D ep50), 같은 50판으로 만든 memory.md(C ep50)를 넣었어요.
- 숫자는 위 표에 있어요. 판 수가 적어서 차이는 대부분 0.05 수준에서 의미가 없어요. p < 0.05인 쌍은 영어 본문 "Caveats"에 적었어요. 아직 진행 중인 판이 포함되어 있으면 바뀔 수 있어요.
- 빈 기억에서 50판만 배운 AutoRAG(카드 221장)가 1000판 기억(6935장)과 비슷한 성공률을 냈어요.
- 박상민 님의 memory50.md 9/10은 평가 시작 상태의 경험이 들어 있어서 공정 비교가 아니에요.
- 진행 중인 판(B 10~19, C ep50 10~19, CBML C 학습)은 partial로 표시했고, 끝나면 갱신해요.
