# results/ (data, not code)

Experiment results from 2026-12-10. Small files only: per-episode result rows, run configs, plans, memory files and notes.
No videos, raw episode folders, images or AutoRAG search index.

- [RESULTS.md](RESULTS.md): main comparison, learning from empty memory, cost, Korean summary. Generated from `data/summary_1210.json`.
- [EARLIER.md](EARLIER.md): earlier experiments (GT-coordinate runs, model trials, null results, perception accuracy, models, cost by model).

## How the numbers were computed

The code lives in the team's WEMINE repository, branch `qwen-hackathon`:

| What | Script (WEMINE `qwen-hackathon`) | Commit |
| --- | --- | --- |
| Rollouts + orchestrator, one row per episode in `index.jsonl` | `prototype/eval_t0.py` | 5df61ad8 |
| Shared learning pool (lock, rebuild, snapshots) | `prototype/nor191_learn.py` | 5df61ad8 |
| memory.md from the first N pool episodes | `prototype/nor191_memory_md.py` | 5df61ad8 |
| Merge eval parts | `prototype/nor191_merge_eval.py` | 5df61ad8 |
| Collect this folder + every number in `summary_1210.json` (success counts, curves, cost, mean time, Fisher exact two-sided p) | `prototype/nor191_results.py` | 27d9b526, efda31c9 |
| Write RESULTS.md from the summary | `prototype/nor191_results_md.py` | 27d9b526, efda31c9 |
| Failure analysis of D lib_1000 | `prototype/nor190_fail_analysis.py` | dea10935 |

- Success = `success` field of each `index.jsonl` row. Cost = sum of `cost_usd` (orchestrator + advisor calls of that episode). Episode time = `wall_s`.
- Rows are matched across machines by plan job number; 박상민's NOR-187 run used its own plan and is matched to `plan_eval.json` by (init, seed).
- Fisher p: two-sided exact test on the 2x2 table (successes / failures of the two conditions).

## File map (`data/`)

| Path | What |
| --- | --- |
| `summary_1210.json` | every headline number, per-episode learning table (`lib_seen`), cards over time |
| `nor190/C_lib1000`, `nor190/D_lib1000_k300` | NOR-190 eval, memory from lib_1000 (20 jobs) |
| `nor190/D_lib1000_k100_partial`, `nor190/D_lib1000_v2_partial` | stopped variants (k=100; bundle v2), partial |
| `nor190/plan.json`, `nor190/fail_analysis.md`, `nor190/bundle_check.json` | NOR-190 plan, failure analysis, v1/v2 bundle check |
| `nor191/plan_learn.json`, `nor191/plan_eval.json` | 50 learning jobs; eval jobs (same as nor190 plan) |
| `nor191/learn_D1`, `learn_D2`, `learn_D3` | the 3 AutoRAG learners (rows carry `lib_seen_start/end`, `learner`) |
| `nor191/learn_D_pool/index.jsonl`, `learn_log.jsonl` | pool order and every library update (time, cards) |
| `nor191/learn_D_pool/snapshots/epNN/` | memory.md + build.json at 5, 10, 15, 20, 30, 40, 50 pool episodes |
| `nor191/lib_ep50/` | the frozen ep50 AutoRAG library: cards + memory.sqlite (index not included; rebuild with `autorag_lib/build.py index`) |
| `nor191/memory_md_ep20.md`, `memory_md_ep50.md` (+ `.json`) | memory.md from the first 20 / 50 pool episodes |
| `nor191/eval_D_ep50_*`, `eval_C_ep50_*`, `eval_B_10_19` | frozen-memory evals on plan_eval (folders ending in a job range) |
| `nor191/learn_C_mini_stopped` | memory.md learning on the Mac mini, stopped after 9 episodes |
| `sangmin/` | 박상민's runs, copied from WEMINE `hakathon/sangmin` (commit in `sangmin/SOURCE.txt`): nor191s eval B, memory50.md eval, summary.json; nor187 C (lib_1000 memory.md, 50 jobs) |
| `earlier/` | data behind EARLIER.md |

Partial runs (still running when this branch was written) are marked in RESULTS.md and will be updated.
