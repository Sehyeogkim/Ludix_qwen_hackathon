# NOR-185 Higher-resolution orchestrator images (arm "hi")

Question: do larger images help the orchestrator (gpt-6-luna)?

Setup:
- Old setup: FRONT and WRIST images at 360×360, sent with `detail: low`.
- New setup ("hi"): the same cameras rendered at 720×720 from the same MuJoCo state, sent with `detail: high`.
- SmolVLA's input is unchanged: the env keeps its own 360 observations, and the hi-res images are a separate `MjSim.render` call.
- Flip is still `[::-1]`. I checked it: the 720 image scaled down to 360 differs from `raw[::-1]` by a mean of 1.4/255, and from `raw` by 48.6.
- Task: bottle, task 100. Conditions B and D, the first 20 jobs of `runs/nor181/plan/plan.json`, `--no-vla-watch` (NOR-181 ran before vla_watch existed).
- Baseline: the existing `runs/nor181/{B,D}` results. They were not rerun.

## Results (first 20 jobs)

| | Success | Failure modes | Recovered / attempts | $ per episode | Prompt tokens per call | Orchestrator latency per call |
|---|---|---|---|---|---|---|
| B 360 low (NOR-181) | 3/20 | tipped_rim 13, never_lifted 2, outside_up 2 | 3/40 | $0.00279 | 2725 | 3.0 s |
| **B 720 high** | **2/20** | tipped_rim 12, never_lifted 3, outside_up 3 | 2/42 | $0.00384 | 4324 | 3.7 s |
| D 360 low (NOR-181) | 5/20 | tipped_rim 11, tipped_other 3, outside_up 1 | 3/33 | $0.00369 | 3612 | 2.74 s |
| **D 720 high** | **4/20** | tipped_rim 14, tipped_other 2 | 2/34 | $0.00504 | 5077 | 2.6 s |

- D job 19 was stopped partway by the memory guard. I reran it alone with one process, and it failed (tipped_rim).

- Fisher p = 1.0 for both B and D.
- Paired episodes (same job, both arms):

  | | Both succeeded | Only hi | Only 360 | Neither |
  |---|---|---|---|---|
  | B | 0 | 2 | 3 | 15 |
  | D | 1 | 3 | 4 | 12 |

- **Conclusion: there is no gain.** Cost goes up about 1.4× (prompt tokens +1.4–1.6k per call), and latency is about the same.
- The main failure is still the tall bottle hitting the basket rim and tipping over (tipped_rim). That is a problem with the motion (release height), not with what the orchestrator can see.
- Caveats:
  - 20 episodes is a small sample.
  - Since NOR-181 the harness files may have been changed by their owner (I did not rerun the baseline).
  - Wall time per episode is not comparable: the hi runs had 2 processes running in parallel with other workers' sims.

## Files
- Code (monkeypatch only; owner files not edited): `~/project/Qwen_hackathon/prototype/hires.py`, `eval_hires.py`, `nor185_report.py`
- Rerun: `eval_hires.py --plan runs/nor181/plan/plan.json --cond B|D [--lib .../lib_1000] --limit 20 --no-vla-watch --out runs/nor185/<B|D>_hi`. Environment variables `HIRES_PX` (default 720) and `HIRES_DETAIL` (default high).
- Raw data: `~/project/Qwen_hackathon/prototype/runs/nor185/{B_hi,D_hi}/raw/` (full LLM I/O and 720 images). Summary: `results.json`.
- Image comparison: `img/front_360.jpg`, `img/front_720.jpg`, `img/wrist_720.jpg`

## Memory pauses
- During the runs, free memory dropped to 6–13% four times. My watcher paused the processes with SIGSTOP and resumed them (pauses lasted 20 s to 1.5 min).
- No episode has an error, and no LLM call needed a retry.
- Two calls ran long (B j007 16 s, B j017 25 s), probably because of a pause. They push B's mean latency up a little.
- After PM's instruction, I stopped D at 19 episodes and am rerunning the last one with one process only.

Cost: from the index, B_hi $0.077 and D_hi $0.096. The shared ledger went from $7.228 to $7.563, but that includes other workers' spending.
