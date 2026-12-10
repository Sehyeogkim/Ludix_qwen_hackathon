# NOR-181: an unseen object in LIBERO task 0, a Jeju Samdasoo 500 ml PET water bottle

The task: "pick up the water bottle and put it in the basket". It uses the same LIVING_ROOM_SCENE2 as task 0 (all original objects stay) with `water_bottle_1` added. Success = `In water_bottle_1 basket_1_contain_region`. In LiberoSim it is task id 100 (`water_bottle_obj.install()`).

**v2 (current) = real-world proportion to the cans.** v1 had the bottle at can height (0.083 m). Jeff said it looked too small; v1 is kept below.

## v2 results (10 eval inits 3/12/13/19/22/25/28/29/35/36, no LLM)

| Run | Result | What happens |
|---|---|---|
| Code-skill macros as they are (`grasp` → `place_in("basket", 0.10)`), grasp at centre + 5.5 cm | **1/10** | Grasp holds 10/10. Then `place_in` releases at "basket top + 10 cm". The bottle hangs 14 cm under the gripper, so its bottom is only 2 cm under the rim; it tips over the rim and falls back out (9/10). The 1 success lies inside the basket at 157°. |
| Precise code (2 mm xy alignment before going down, grasp at centre + 4.5 cm, lift straight up, carry with the bottom 3 cm above the rim, lower, open) | **10/10** | The bottle ends upright in the basket (tilt 2–8°) and sticks out **3.4–6.8 cm** above the rim. |
| SmolVLA alone (3 inits: 3, 12, 13) | **0/3** | Never touches the bottle (grasp_miss on other objects, one knock_over). Same as v1 (0/10). |

Fit checks:
- **Gripper:** the bottle is 5.2 cm wide (body) / 4.2 cm (shoulder); the Panda opens 8 cm.
  - That leaves about 1.4 cm per side at the body.
  - The macro's `move_above` stops within 1 cm, so going down to the body (centre + 2/3.5/4.5 cm) knocked the bottle over 9–10/10 times.
  - With the 2 mm alignment, centre + 3.5 cm still fails 0/10: the palm reaches the cap. The bottle (16.7 cm) is taller than the fingers.
  - What works is gripping the **shoulder** (centre + 4.5 to 5.5 cm, width 4.3 cm).
- **Basket:** the bottle fits inside the basket but always **sticks out above the rim** (3.4–6.8 cm). It must be lowered before release; dropping it from "basket top + 10 cm" tips it out.
- **Start:** upright (tilt 0.0°) and touching nothing in all 10 inits. It stays at the clear spot x −0.2, y 0.

What this means for B/C/D (my reading):
- With v2, the plain macros fail (1/10).
- A CV orchestrator has to align precisely, grip high, and lower the bottle into the basket.
- That is a real place for memory (C/D) to help, unlike v1, where the macros alone got 10/10.
- PM decides whether to run them.

### v2 images

| Front at reset (init 3) | Front zoom (bottle next to the tomato sauce can) | Wrist camera above the bottle |
|---|---|---|
| ![](img/v2_i03_front.png) | ![](img/v2_i03_front_zoom.png) | ![](img/v2_i03_wrist_above_bottle.png) |

| Held and lifted (precise code) | In the basket (upright, sticking out) | Wrist camera at reset |
|---|---|---|
| ![](img/v2_i03_front_lifted.png) | ![](img/v2_i03_front_in_basket.png) | ![](img/v2_i03_wrist.png) |

Videos:
- `check_v2_fine/i03_success.mp4`
- `check_v2_macro/i03_tips_over_rim.mp4`
- `vla_only_v2/i03.mp4`

Per-init results: `check_v2_macro/results.json`, `check_v2_fine/results.json`, `vla_only_v2/results.json`.

### v2 scale

- Sim cans: alphabet_soup 0.0835 m, tomato_sauce 0.0830 m tall (measured in the scene), average 0.0833 m.
- A real soup can is about 0.105 m, so **k = 0.0833 / 0.105 = 0.793**.
- Real 500 ml PET bottle: 0.21 m × 0.065 m → **0.1666 m tall × 0.052 m wide** in the sim. The mesh has the same proportions as Tripo's model.
- Collision cylinders come from the mesh radius profile:

  | Part | Radius | z range |
  |---|---|---|
  | Body | 0.0259 m | −0.083 to 0.042 |
  | Shoulder | 0.0212 m | 0.042 to 0.058 |
  | Neck/cap | 0.0150 m | 0.058 to 0.083 |

- Mass 0.12 kg. Friction and solref are the same as the cans.
- Init states were rebuilt with the new half height.

## How it was made (both versions)

1. **Reference image**
   - One product photo: SSG item 1000017614638, "삼다수 500ml", a single upright bottle on a white background.
   - Saved at `~/project/Qwen_hackathon/assets/samdasoo/ref/ssg_single.jpg`. Nothing was run from it.
   - The first two images I fetched (Kurly og images) were 20-bottle and 100-bottle packs. I deleted them.
2. **Tripo image-to-3D**
   - **1 generation, 30 credits. Balance 820 → 790.** No regeneration for v2.
   - Settings: intl `openapi.tripo3d.ai/v3`, model v3.1-20260211, standard texture, PBR, face_limit 20000, quad off.
   - DRY_RUN ran first. The key is read inside the script and never printed.
   - Script: `scripts/tripo_one.mjs`. Not imported into the game.
3. **MuJoCo object** (`prototype/assets/water_bottle/`, made by `scripts/convert.py`)
   - Tripo mesh converted from Y-up to Z-up, centred and scaled.
   - 19,864 faces with a 1024 px texture.
   - Collision cylinders and sites as above.
   - v1 files are in `prototype/assets/water_bottle_v1_h083/` and `scripts/water_bottle_v1_h083.xml`.
4. **Task**
   - BDDL: `prototype/bddl/LIVING_ROOM_SCENE2_pick_up_the_water_bottle_and_put_it_in_the_basket.bddl`, region (−0.215 −0.015 −0.185 0.015).
   - Registration and loading: `prototype/water_bottle_obj.py`.
     - Registers the object with LIBERO at runtime; site-packages and `sim_libero.py` are untouched.
     - Adds the bottle's grasp height to `harness.GRASP` at runtime.
   - Init states: `prototype/bddl/water_bottle_init_states.npy`, 50 of them.
     - Init i = task-0 init i plus the bottle at a seeded spot with a seeded yaw.
     - The table surface comes from a ray, and the bottom of the bottle is placed 1 mm above it.
     - Reason: LIBERO's own sampler puts the bottom inside the table.

## v1 (kept for reference): bottle at can height, 0.083 × 0.026 m, 0.1 kg

- Code-skill macros: **10/10** at the clear spot.
- At the first spot, between the cans: 7/10. In all 3 failures the open fingers hit the tomato sauce 7–8 cm away. See `img/v1_i25_front_blocked.png` and `check_v1/results_v1_region_near_cans.json`.
- SmolVLA alone: **0/10**.

| v1 front | v1 zoom | v1 wrist above the bottle |
|---|---|---|
| ![](img/v1_i03_front.png) | ![](img/v1_i03_front_zoom.png) | ![](img/v1_i03_wrist_above_bottle.png) |

Tripo output: ![](img/tripo_preview.png)  Reference: ![](img/ref_ssg_single.jpg)

## Rerun

```
cd ~/project/GAES_Loop/eval && export MUJOCO_GL=cgl LIBERO_CONFIG_PATH=runs/rollout_pilot/libero_cfg HF_HUB_OFFLINE=1 PYTHONPATH=~/project/Qwen_hackathon/prototype
P=~/project/Qwen_hackathon/prototype
.venv-libero/bin/python -W ignore $P/bottle_check.py $P/runs/nor181_check_macro            # macros as they are
.venv-libero/bin/python -W ignore $P/bottle_check.py $P/runs/nor181_check_fine --fine     # precise code
.venv-libero/bin/python -W ignore $P/bottle_vla_only.py $P/runs/nor181_vla_only 3,12,13
```

Cost: 30 Tripo credits (one generation, v1). v2 had no paid calls.

## LLM runs (Jeff approved): B / C / D, 10 episodes each, v2 bottle

Setup:
- Same 10 eval inits (3, 12, 13, 19, 22, 25, 28, 29, 35, 36) and one seed per init (`llm_runs/plan.json`), the same for all three conditions.
- Orchestrator: CV_img gpt-6-luna with the default code skills, as in E4.
- The bottle's grasp height (centre + 5.5 cm) is set as object data in `harness.GRASP`. The precise procedure above was **not** given to the orchestrator.
- C = memory.md of lib_1000. D = AutoRAG over lib_1000: 100 candidates → rerank → top 5, plus a luna advisor.
- Rerun: `eval_t0.py --plan runs/nor181/plan/plan.json --cond B|C|D [--lib .../lib_1000] --out runs/nor181/<cond>` (`eval_t0.py --make N181` makes the plan).

| Condition | Success | Recovery attempts / recovered | Cost (from index) |
|---|---|---|---|
| B no memory | **2/10** | 20 / 2 | $0.028 |
| C memory.md | **1/10** | 20 / 1 | $0.033 |
| D AutoRAG | **4/10** | 14 / 2 | $0.035 |

- The ledger went from $6.697 to $6.788, so **$0.091** for all 30 episodes.
- 10 episodes per condition is a small sample. 4 vs 2 vs 1 is **not a significant difference** (Fisher's exact test, D vs C: p ≈ 0.3). Read it as a trend at most.

Main failure mode (the same in all three conditions):
1. `grasp` works. Then `place_in` carries the tall bottle low, and it hits the basket rim. The harness reports `collision`, and the bottle is knocked over.
2. After that the bottle lies on the table (tilt 90°). Re-grasping it with `grasp` or `vla` does not work.

Episodes that ended with the bottle lying on the table: B 8/8 of its failures, C 9/9, D 5/6. The other D failure ended leaning on the basket at 29°.

The successes released the bottle from higher up:
- D j003: `move_above('basket_1', height=0.16, from_top=True); open_gripper()`
- D j005: `move_above(..., 0.15)`, then `place_in`
- B j001 and j006 also succeeded with a higher drop.

What D retrieved:
- Memory has no bottle, so D got **basket cards**.
- At the start (all episodes), the top 5 were "basket was pushed 3–4 cm / got hooked on the open fingers (not a task object)" events, all marked recovered, utility 0.9.
  - The orchestrator cited them in `used_memory`, for example in j003, which succeeded with a high release.
- At the anomaly in D j001, the harness event was "basket was knocked over by the arm or another object". D's top 5 were basket knock-over events (code_skills recovered 1, vla 1/0/0, code_skills 0).
  - The lesson card said: "collision on basket_1 … code_skills recovered 14/116; vla 3/45".
  - The orchestrator lifted higher (height 0.22) but the bottle still tipped.
- My reading: D's warnings about basket contact fit its higher releases, but 10 episodes cannot show that memory caused them.

Videos:
- `llm_runs/D_j003_i19_success.mp4`
- `llm_runs/C_j003_i19_tipped.mp4`

Per-episode results: `llm_runs/{B,C,D}.index.jsonl`.

Raw data: `~/project/Qwen_hackathon/prototype/runs/nor181/{B,C,D}/raw/`. It includes the full LLM I/O, and for D the retrieval inputs, cards and prompts.

### Extended to 50 episodes per condition (Jeff)

Setup:
- The first 10 episodes above are jobs 0–9.
- Jobs 10–49 add new seeds on the 15 eval inits only (3, 12, 13, 19, 22, 25, 28, 29, 35, 36, 40, 44, 46, 47, 49), 3–4 episodes per init. The plan is identical for B, C and D.
- All other settings are unchanged.

| Condition | Success | Recovery attempts / recovered | Cost |
|---|---|---|---|
| B no memory | **9/50 (18%)** | 96 / 7 | $0.134 |
| C memory.md | **5/50 (10%)** | 94 / 3 | $0.167 |
| D AutoRAG | **15/50 (30%)** | 84 / 10 | $0.190 |

Fisher exact test (two-sided):

| Comparison | p |
|---|---|
| D vs C | **0.023** |
| D vs B | 0.24 |
| C vs B | 0.39 |

Failures by mode, classified from the bottle trajectory:

| Failure mode | B | C | D |
|---|---|---|---|
| Lifted, then tipped over and lying (rim collision / release) | 32 | 40 | 31 |
| Never lifted | 6 | 3 | 1 |
| Lifted, ended standing or leaning outside the goal | 3 | 2 | 3 |

- Ledger: $6.788 → $7.164, so $0.376 for the 120 new episodes. The whole NOR-181 LLM run (150 episodes) cost $0.467.
- The UI file is `runs/nor181/results.json` (copy: `llm_runs/results_50.json`), keyed `conditions.{B,C,D}.{label, success, n, rate, …}`.

## vla_watch: early failure detection inside vla() (smoke test)

How it works:
- `vla_watch.install(sim)` wraps `LiberoSim._vla`. `sim_libero.py` is not edited.
- Every 10 control steps it runs the same detector (`sim._events()`).
- On a new event (not already reported, `k > start_k`) it stops the chunk and returns `interrupted` plus the event.
- The event is not marked as reported. The next `detect_failure()` in `Runner.vla` therefore returns it, and the run takes the normal path: `Anomaly("detect_failure:…")` → orchestrator / AutoRAG.
- Grace for `grasp_miss`: it only interrupts when the gripper has been closed for at least 5 steps and is holding nothing. drop, knock_over, collision and stall interrupt at once.

Flag:
- `eval_t0.py` turns it **on by default**. `--no-vla-watch` turns it off.
- Each episode's `meta.json` records `vla_watch` and `vla_watch_log`.
- Earlier results are unchanged (they were run before this existed).

Smoke test (cond B, luna; 3 can-task and 3 bottle episodes, watch on and off):

| Run | Success | Total steps per episode | Lag from event k to detection |
|---|---|---|---|
| can, watch on | 2/3 | 268 / 364 / 307 | grasp_miss 15–20 steps; stall 63 |
| can, watch off | 1/3 | 399 / 459 / 520 | grasp_miss 30–35 (only at the 100-step chunk boundary) |
| bottle, watch on | 0/3 | 156 / 150 / 184 | 1 interrupt (grasp_miss, 24 steps) |
| bottle, watch off | 1/3 | 197 / 188 / 162 | — |

Notes:
- Before this change, failures were not caught only at the end of `vla()`. `Runner.vla` already checked every CHUNK = 100 steps. So the gain is about 10–20 steps per event, plus fewer wasted VLA steps per chunk (20–90 instead of 100).
- No errors or crashes. Success counts on 3 episodes are noise.
- Cost: $0.034 (ledger $7.164 → $7.198).
