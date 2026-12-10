# Earlier experiments (before the Qwen main runs)

These runs came before the main results. Most of them used **GT coordinates (simulator poses, not camera-based)** and a **gpt-6-luna** orchestrator, not Qwen. They are listed here as background, together with the model trials and the results that showed no gain.

How the numbers were made:
- Every count, cost and time below was **recomputed from the per-episode `index.jsonl`** of each run (one row per finished episode). Rows that were cut off mid-episode have no index row and are not counted.
- Where a write-up gives a different number, the data value is used and the difference is listed in the "Write-up vs data" section at the end.
- "From write-up, data not found" means no data file backs that number.
- Copies of the backing files are in `data/earlier/<run>/`. Recompute with `data/earlier/_recompute/recompute_runs.py` (output: `runs_recomputed.json`).
- The original runs are in `Qwen_hackathon/prototype/runs/<run>/`. Raw episodes, videos and npz files are not copied.

Common setup:
- Robot: LIBERO-10 task 0 ("put both the alphabet soup and the tomato sauce in the basket") with SmolVLA (`lerobot/smolvla_libero`, weights unchanged, no retraining).
- Code skills (`grasp`, `place_in`, `move_above`, `vla(...)`, ...) are written by the orchestrator after a failure is detected.
- Conditions:
  - A = SmolVLA alone.
  - B = orchestrator, no memory.
  - C = orchestrator + `memory.md`.
  - D = orchestrator + AutoRAG retrieval (100 candidates → rerank → top 5 + lesson + contrast pairs) + an advisor LLM paragraph.
- Memory library (`lib_1000`): built from `t0_roll1000`, 1,000 orchestrated task-0 rollouts on 35 "memory" inits. These rollouts used the gpt-6-luna orchestrator with GT coordinates; 391/1000 succeeded (exploit 263/700, explore 128/300), and the index cost was $3.3466.
- Evaluation inits: 15 held-out inits (3, 12, 13, 19, 22, 25, 28, 29, 35, 36, 40, 44, 46, 47, 49). They do not overlap the memory inits.
- `$/ep` is the index `cost_usd`, which includes the advisor call for D. `wall` is the mean wall time per episode, in seconds.

---

## (a) GT-coordinate experiments (NOR-180 E1–E4, NOR-181 bottle)

**Every row in this section is GT: simulator coordinates, not camera-based.**
- These runs predate the `--perception` flag. `eval_t0.py` documents `gt = sim poses (old results)`.
- The orchestrator did see FRONT and WRIST camera images (method `CV_img`). Object positions given to the code skills came from the simulator.
- Orchestrator: **gpt-6-luna** (`reasoning_effort: low`), read from `model_cfg` in the raw `llm.jsonl`.
- Advisor (D): **gpt-6-luna**. This is the `agent_luna` default in `eval_t0.py`, and the write-up says the same. Per-call advisor logs do not record the model name.
- Not Qwen.

### E1: main evaluation, task 0, 50 episodes (15 eval inits × seeds)
Data: `data/earlier/nor180/E1_{B,C,D}/index.jsonl`

| Cond | Perception | n | Success | Recovery attempts / recovered | Cost | $/ep | Wall s/ep | Orchestrator | Advisor |
|---|---|---|---|---|---|---|---|---|---|
| B | GT | 50 | **13** (26%) | 135 / 54 | $0.1651 | 0.0033 | 34.4 | gpt-6-luna | – |
| C | GT | 50 | **22** (44%) | 63 / 5 | $0.1582 | 0.0032 | 17.6 | gpt-6-luna | – |
| D | GT | 50 | **28** (56%) | 68 / 16 | $0.2031 | 0.0041 | 25.3 | gpt-6-luna | gpt-6-luna |

Two-sided Fisher exact test (my calculation): D vs B p = 0.004, D vs C p = 0.32, C vs B p = 0.09.

### E2: library size, same 30 episodes (= E1 jobs 0–29; the plans are identical, checked)
Data: `nor180/E2_lib_{100,300,500}_{C,D}/index.jsonl`. Size 0 = E1 B jobs 0–29. Size 1000 = E1 C/D jobs 0–29.

| Library size | Perception | C success /30 | C cost, wall | D success /30 | D cost, wall |
|---|---|---|---|---|---|
| 0 (= B) | GT | 8 | (from E1 B) | 8 | (from E1 B) |
| 100 | GT | 13 | $0.0972, 19.0 s | 15 | $0.1165, 23.3 s |
| 300 | GT | 15 | $0.0962, 18.1 s | 15 | $0.1198, 24.1 s |
| 500 | GT | 14 | $0.0975, 16.9 s | 15 | $0.1610, 35.2 s |
| 1000 (= E1 jobs 0–29) | GT | 13 | (from E1) | 15 | (from E1) |

- Orchestrator gpt-6-luna; advisor (D) gpt-6-luna.
- Memory takes the success count from 8/30 to 13–15/30 by 100 episodes. After that it is flat; on 30 episodes, ±2–3 is noise.

### E3: start from 20 failure states taken from E1-B
Data: `nor180/E3_{B,C,D}/index.jsonl`.

| Cond | Perception | n | Task success | Attempts / recovered | Cost | Wall s/ep |
|---|---|---|---|---|---|---|
| B | GT | 20 | 6 | 52 / 8 | $0.0479 | 25.5 |
| C | GT | 20 | 4 | 59 / 6 | $0.0701 | 27.3 |
| D | GT | 20 | **10** | 44 / 11 | $0.0650 | 29.7 |

- Fisher: D vs B p = 0.33, D vs C p = 0.10.
- Orchestrator gpt-6-luna; advisor (D) gpt-6-luna.

### E4: task generalization ("put the milk in the basket", same scene)
The library holds only can memories (`lib_1000`). Data: `nor180/E4_{B,C,D}/index.jsonl`.

| Cond | Perception | n | Success | Attempts / recovered | Cost | Wall s/ep |
|---|---|---|---|---|---|---|
| B | GT | 30 | 22 | 35 / 16 | $0.0571 | 17.1 |
| C | GT | 30 | 29 | 12 / 8 | $0.0567 | 10.9 |
| D | GT | 30 | **30** | 13 / 11 | $0.0743 | 15.0 |

- Fisher: D vs B p = 0.005, C vs B p = 0.03, D vs C p = 1.0.
- Orchestrator gpt-6-luna; advisor (D) gpt-6-luna.

NOR-180 total cost from the indexes (E1–E4): **$1.5855**.

### Bottle task (NOR-181): unseen object, task id 100
- Task: "pick up the water bottle and put it in the basket".
- The bottle is a Tripo mesh at real-world proportion, 16.7 cm tall.
- Memory: `lib_1000`, which holds task-0 can memories only.

Non-LLM checks. Per-init `results.json` files are in `data/earlier/writeups/NOR-181/...` and `data/earlier/nor181_vla_only*/`.

| Run | Perception | n | Success |
|---|---|---|---|
| Code-skill macros as they are (v2 bottle) | GT | 10 | 1 |
| Hand-written precise code (v2) | GT | 10 | 10 |
| **A: SmolVLA alone** (v2 bottle) | – | 3 | 0 |
| A: SmolVLA alone (v1 bottle, can height) | – | 10 | 0 |
| v1 macros, clear spot / spot between the cans | GT | 10 / 10 | 10 / 7 |

LLM runs, 50 episodes per condition. Data: `nor181/{B,C,D}/index.jsonl`, `nor181/results.json`.

| Cond | Perception | n | Success | Attempts / recovered | Cost | Wall s/ep | Orchestrator | Advisor |
|---|---|---|---|---|---|---|---|---|
| B | GT | 50 | 9 (18%) | 96 / 7 | $0.1344 | 17.0 | gpt-6-luna | – |
| C | GT | 50 | 5 (10%) | 94 / 3 | $0.1666 | 15.3 | gpt-6-luna | – |
| D | GT | 50 | **15** (30%) | 84 / 10 | $0.1899 | 21.5 | gpt-6-luna | gpt-6-luna |

- Fisher: D vs C p = 0.023, D vs B p = 0.24, C vs B p = 0.39.
- Jobs 0–9 alone: B 2, C 1, D 4.
- The main failure in all three conditions is the tall bottle hitting the basket rim and tipping over (lying on the table): B 32, C 40, D 31. These counts come from the write-up's trajectory classifier and are stored in `results.json`.

Condition A on task 0 (SmolVLA alone on the 15 eval inits): **no run found** in these folders.

---

## (b) Model trials (camera-based perception, not GT)

**All runs in this section are camera-based:**
- `--perception gdino --perc-mode percall`: Grounding DINO + SAM 2 + depth, run on every call.
- The agent side gets no simulator coordinates; GT is used only to score success.
- Task 0, E1 plan (same inits and seeds as E1).
- The GT + gpt-6-luna baseline on the same plan was C 22/50, D 28/50.

| Run | Orchestrator (profile) | Advisor (D) | Cond | n finished / planned | Success | Cost | Wall s/ep | Status |
|---|---|---|---|---|---|---|---|---|
| `nor186_nothink` | qwen3.8-flash, thinking off (`orchestrator_qwen_nothink`) | gpt-6-luna | D | 10 / 10 | **0** | $0.0695 | 95.1 | complete |
| `nor186_think1500_partial` | qwen3.8-flash, thinking budget 1500 (`orchestrator_qwen`) | gpt-6-luna | C | 3 / 50 | 1 | $0.0161 | 99.0 | **partial** (stopped by Jeff) |
| ″ | ″ | ″ | D | 1 / 50 | 0 | $0.0092 | 200.0 | **partial** |
| `nor186_think400_cancelled` | qwen3.8-flash, thinking budget 400 | – | – | 0 | – | – | – | cancelled, no episodes |
| `nor187_flash_partial` | qwen3.8-flash, thinking off | – | C | 10 / 50 | 2 | $0.0525 | 80.4 | **partial** (stopped: "flash too weak") |
| ″ | ″ | qwen3.8-flash, thinking off (`agent_qwen_flash`) | D | 24 / 50 | 2 | $0.1713 | 100.3 | **partial** |
| `nor188_wristfix` | qwen3.8-flash, thinking off, + wrist fix | qwen3.8-flash | D | 2 / 50 | 1 | $0.0148 | 227.5 | **partial** (stopped to free a slot) |
| `nor189_q4max` (`_test1`, `_aborted_parsebug/{C,C2,D,D2}`) | qwen4-max, thinking off (`orchestrator_qwen4max_nothink`) | D: qwen3.8-flash (`agent_qwen_flash`) | C, D | 10 episodes started | **0** (all 10 ended in `invalid JSON twice`) | $0.1069 | – | **dropped** |

nor186 think on vs off (`nor186_think_compare.json`, per call, recomputed by the run's own script):

| Setting | Median latency per call | Median output tokens | Cost per episode |
|---|---|---|---|
| thinking off | 5.26 s | 251 | $0.007 |
| thinking budget 1500 | 14.8 s | 919 | $0.0092 |

The "1500" entry covers D only: 1 episode.

**qwen4-max with thinking off could not be used as the orchestrator:**
- It did not return the required JSON object. It returned JSON lists or several objects, and replies were missing `code`.
- The main 20-job nor189 run has no finished episodes (only pid files). It was dropped for these output-format failures.
- The qwen4-max thinking-on runs (`nor190_q4max_think`) are the main comparison. They are reported in the main results and not recomputed here.

**gpt-6-luna with camera perception (NOR-183 smoke tests)** (`nor183/*/index.jsonl`):
- Purpose: wiring checks for the gdino backend, with 1–5 episodes each. These are not evaluations, and the planned length was not checked.
- Success counts:
  - v3_can_D 0/5, v3_bottle_D 0/5
  - v2 gdino_can_D 0/2, v2 gdino_bottle_D 0/5
  - gdino_can_D_oldmodule 0/2
  - qwen_smoke_bottle_D 1/2 (qwen3.8-flash, think 1500)
  - qwen_smoke_can_D 0/1 (qwen3.8-flash, think 1500)
  - stub runs (GT + noise, wiring only): 1/1 and 0/1

---

## (c) Changes that showed no gain (bottle task, GT coordinates)

All three use the first 20 jobs of the NOR-181 bottle plan. The baseline is the existing `nor181/{B,D}` for the same jobs; it was not rerun. Orchestrator and advisor are gpt-6-luna, with `--no-vla-watch`.

| Run | Perception | Cond | n | Success | Baseline (nor181, same jobs) | Fisher p | Cost | Note |
|---|---|---|---|---|---|---|---|---|
| NOR-185: 720×720 `detail: high` images (`nor185/B_hi`) | GT | B | 20 | 2 | 3/20 | 1.0 | $0.0769 | about 1.4× cost per episode, no gain |
| NOR-185 (`nor185/D_hi`) | GT | D | 20 | 4 | 5/20 | 1.0 | $0.1008 | job 19 rerun alone after a memory-guard stop |
| NOR-184: + TOP and SIDE views (`nor184/B`) | GT | B | 20 | 2 | 3/20 | 1.0 | $0.0622 | rim tip-overs did not drop (12 vs 13) |
| NOR-184 (`nor184/D`) | GT | D | 20 | 3 | 5/20 | 0.69 | $0.0867 | median wall 35.4 s vs 22.4 s, with memory contention mixed in |
| NOR-188: wrist-camera fix (`nor188_wristfix/D`) | **camera-based (gdino)** | D | 2 | 1 | – | – | $0.0148 | **partial**, 2 episodes: inconclusive, not a result |

Reading: making the images bigger or adding views did not help. The main bottle failure is the release height at the basket rim, which is a motion problem, not a vision problem.

---

## (d) Perception accuracy (camera-based backend vs simulator GT)

### 20-frame bench (NOR-183, `nor183/det_*.json`, `writeups/NOR-183/det_gdino_wrist.json`)
- Frames: task 0 and the bottle task, at k0 and k70.
- Error = estimated position vs simulator GT. The xy numbers in this table are **before** the bias correction.

| Detector | Object | Found | xy error median | xy error max | top-z error median |
|---|---|---|---|---|---|
| Grounding DINO + SAM 2, front only | tomato sauce | 10/10 | 2.6 cm | 2.6 cm | −0.1 cm |
| ″ | alphabet soup | 6/10 | 2.4 cm | 2.9 cm | 0.0 cm |
| ″ | water bottle | 10/10 | 2.0 cm | 2.1 cm | −0.1 cm |
| ″ | basket | 20/20 | 7.1 cm | 7.1 cm | −1.1 cm |
| GDINO, front + wrist fallback | alphabet soup | 9/10 | 2.7 cm | 4.9 cm | 0.0 cm |
| gpt-6-luna (VLM boxes + depth) | alphabet soup / tomato / bottle / basket | 10/10, 10/10, 10/10, 20/20 | 18.0 / 13.6 / 1.1 / 6.8 cm | | |
| qwen3-vl-235b | same | 10/10, 10/10, 10/10, 20/20 | 20.5 / 19.1 / 1.2 / 6.7 cm | | |
| qwen3-vl-30b | same | 10/10, 10/10, 10/10, 20/20 | 24.1 / 11.8 / 1.2 / 6.7 cm | | |
| qwen3.7-plus | same | 0/10, 0/10, 10/10, 10/20 | – / – / 1.3 / 6.7 cm | | |
| qwen2.5-vl-72b | – | 0/20 frames (all HTTP 429) | – | | |

- The VLMs mix up the two cans: their median xy error is 12–24 cm.
- Bias correction (push each point back along its view ray by half the object width) on the same 20 frames: basket 0.3, bottle 0.8, tomato 1.1, alphabet soup 1.8 cm. **From write-up, data not found** (no output file).

### In-run perception, camera-based runs (my recomputation)
- Script: `_recompute/perception_error_from_runs.py`, output `_recompute/perception_error_from_runs.json` and `perception_error_pooled.txt`.
- Method: each `perception_log` estimate in `meta.json` is compared with the simulator object position at the same step in `steps.npz`. xy only; finished episodes only.
- Runs pooled: nor186_nothink, nor186_think1500_partial and nor187_flash_partial.

| Camera (source) | Object | n estimates | xy error median, before bias fix (`pos_raw`) | xy error median, after (`pos`) |
|---|---|---|---|---|
| front | all | 916 | 2.8 cm | **1.4 cm** |
| front | basket | 309 | 7.1 cm | 0.4 cm |
| front | tomato sauce | 317 | 2.6 cm | 1.1 cm |
| front | alphabet soup | 290 | 2.5 cm | 1.9 cm |
| wrist | all | 70 | (fix not applied to wrist) | **8.8 cm** |
| wrist | alphabet soup / basket / tomato sauce | 44 / 19 / 7 | | 2.3 / 8.8 / 39.0 cm |

- By run, the wrist "all" median is 20.6 cm in nor186_nothink (n = 14; alphabet soup 28.3 cm, n = 10), 2.2 cm in nor186_think1500 (n = 3) and 8.0 cm in nor187_flash (n = 53).
- Front is about 1.3–1.8 cm in every run.
- nor188 (wrist fix) has 10 cases where the wrist hit was rejected and the front estimate kept (`front_kept`); their median is 9.2 cm.
- The write-up says the wrist error is "y error median 23 cm, alphabet soup taken as another object" and front is "~1 cm". The front figure matches. **The 23 cm figure was not reproduced exactly:**
  - The nearest values are nor186_nothink: wrist y error median 19.3 cm, alphabet-soup wrist xy 28.3 cm.
  - Pooled over the runs, wrist alphabet-soup errors are small (2.3 cm). The large wrist errors are spread over runs and objects.
  - The overall conclusion still holds: the wrist camera is much worse than the front camera.

---

## (e) Models

| Role | Model | Profile (`prototype/llm_config.json`, `autorag_lib/agent_profile.py`) | Price per 1M tokens (in / out) | Used in |
|---|---|---|---|---|
| Low-level policy | SmolVLA `lerobot/smolvla_libero` | local | – | all runs |
| Orchestrator | gpt-6-luna, reasoning_effort low | `orchestrator` | $0.10 / $0.50 (profile value; the ledger multiplies luna by a 1.5 safety factor) | nor180, nor181, nor183 smoke, nor184, nor185, t0_roll1000 |
| Orchestrator | qwen3.8-flash, thinking budget 1500 | `orchestrator_qwen` | $0.15 / $0.47 (Model Studio International) | nor186_think1500, nor183 qwen_smoke |
| Orchestrator | qwen3.8-flash, thinking off | `orchestrator_qwen_nothink` | $0.15 / $0.47 | nor186_nothink, nor187, nor188 |
| Orchestrator | qwen3.8-flash, thinking budget 400 | `orchestrator_qwen_think400` | $0.15 / $0.47 | nor186_think400 (cancelled) |
| Orchestrator | qwen4-max, thinking off | `orchestrator_qwen4max_nothink` | $1.5 / $4.5 (Model Studio International) | nor189 (dropped) |
| Orchestrator | qwen4-max, thinking on (budget 1500) | `orchestrator_qwen4max_think` | $1.5 / $4.5 | nor190 (main results) |
| Advisor (D) | gpt-6-luna | `agent_luna` (default) | $0.10 / $0.50 | nor180, nor181, nor184, nor185, nor186 |
| Advisor (D) | qwen3.8-flash, thinking off | `agent_qwen_flash` | $0.15 / $0.47 | nor187 D, nor188, nor189 D |
| AutoRAG Agent / detector bench | qwen/qwen3.7-plus via OpenRouter | `agent_qwen` | $0.2208 / $0.8808 | ledger "autorag find", NOR-183 bench |
| Perception | Grounding DINO tiny + SAM 2.1 hiera small + depth | local (MPS) | – | `--perception gdino` runs |
| Detector bench only | qwen3-vl-235b, qwen3-vl-30b, qwen2.5-vl-72b (OpenRouter) | – | ledger cost only | NOR-183 bench |

---

## (f) Cost from the ledger

Source: `Qwen_hackathon/prototype/runs/cost_ledger.jsonl`.
- It is not copied, because it is 2.4 MB. The summary is in `_recompute/ledger_summary.json`.
- Snapshot: 12,053 rows, file time 2026-12-10 15:56.
- The ledger was still growing while the main runs were going, so a later sum will be higher.
- It covers every LLM call in the project, not only the runs on this page.
- Costs are token counts × list price, not invoices. gpt-6-luna rows include the 1.5× safety factor.

| Model (as logged) | Calls | Cost |
|---|---|---|
| qwen4-max | 894 | $10.3331 |
| gpt-6-luna (orchestrator) | 9,584 | $5.9628 |
| qwen/qwen3.7-plus (autorag find) | 81 | $1.5026 |
| qwen3.8-flash (orchestrator) | 424 | $0.3257 |
| gpt-6-luna (autorag_lib advisor answer) | 582 | $0.1054 |
| qwen3.8-flash (autorag_lib advisor answer) | 420 | $0.0792 |
| qwen/qwen3.7-plus (autorag) | 6 | $0.0573 |
| qwen/qwen3.7-plus | 20 | $0.0131 |
| qwen/qwen3-vl-235b-a22b-instruct | 20 | $0.0042 |
| qwen/qwen3-vl-30b-a3b-instruct | 20 | $0.0031 |
| gpt-6-luna (autorag find) | 2 | $0.0021 |
| **Total** | **12,053** | **$18.3886** |

All Qwen models together: $12.32. gpt-6-luna together: $6.07.

---

## Write-up vs data

| Item | Write-up | Data (used above) |
|---|---|---|
| E1, E2, E3, E4, NOR-181 50-episode counts | B13/C22/D28, 8–15/30, 6/4/10, 22/29/30, 9/5/15 | identical |
| NOR-180 total cost | "about $1.5" | $1.5855 from the indexes |
| NOR-181 10-episode D cost | $0.035 | $0.0345 (rounding) |
| NOR-185 D_hi cost | $0.096 | $0.1008. The index includes the solo rerun of job 19 ($0.0048); the write-up excludes it. The log line "D 4/19" was written before that rerun; the final count is 4/20. |
| NOR-184 Fisher p | "p ≥ 0.7" | D: 0.69, B: 1.0 |
| `nor187_flash_partial/results.json` | D 1/1 (stale, written early) | index: C 2/10, D 2/24 (matches `STOPPED.txt`) |
| `nor186_think1500_partial/results.json` and `nor186_think_compare.json` "1500" | C 0/1; 1500 = 1 episode | index: C 1/3, D 0/1 |
| Wrist camera error | "y error median 23 cm (alphabet soup)" | not reproduced exactly; see (d): nor186_nothink wrist dy 19.3 cm, pooled wrist xy 8.8 cm, front 1.4 cm |
| NOR-183 bias-corrected 20-frame errors | 0.3 / 0.8 / 1.1 / 1.8 cm | from write-up, data not found. The in-run front data agrees in direction (basket 7.1 → 0.4 cm). |
| Condition A on task 0 | – | not found |
