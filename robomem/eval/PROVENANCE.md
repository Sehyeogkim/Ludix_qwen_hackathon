# Provenance: robomem/eval

- Written on 2026-12-10 after 13:00 KST in this repository.
- Reference only: the pre-event `prototype/eval_t0.py` (conditions B/C/D, append-only result files, resume).
- New today: learn mode (memory grows after each episode, snapshots after 5/10/15/20) and eval mode (frozen store),
  memory-pressure guard (no start below 30 % free, pause below 20 % until 30 %), summary with condition labels.

## Smoke runs (2026-12-10, LIBERO-10 task 0, perception, qwen4-max) - wiring checks, not results
| Run | Inits | Outcome |
| --- | --- | --- |
| D learn, empty store | 1, 2 | 2/2 succeeded; store 0 -> 3 cards; snapshot after 2 |
| D eval, frozen 2-episode store | 30, 31 | 0/2 (arm blocked by the milk carton, SmolVLA misses); store unchanged |
| C learn (memory.md) | 30 | 1/1 succeeded in one call |
Total spend for all checks and smoke runs today: $0.14 (runs/cost_ledger.jsonl).
Fixes found by these runs: a tilted can inside the basket was flagged as knocked over; a SmolVLA close on nothing
was labelled drop; failures during SmolVLA had no target; success after a recovery now counts as recovered.
