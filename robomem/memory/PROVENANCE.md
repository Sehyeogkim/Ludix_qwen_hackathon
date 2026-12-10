# Provenance: robomem/memory

- Written on 2026-12-10 after 13:00 KST in this repository.
- Reference only (read, not copied): the pre-event `autorag_lib/memlib.py`, `build.py`, `agent_profile.py` and
  `DESIGN.md` on the Mac mini, which describe the S8ko card design (event / recovery / lesson / pair / task cards),
  the query template with the failure first, distance bands instead of numbers, the utility weights
  0.6 / 0.3 / 0.1 with a 30 s speed cap, and shrinkage (k + 5 prior) / (n + 5) over four situation levels.
- New today: the store layout with records as the source of truth and incremental add (`add_episode` rewrites only
  changed cards, then `autorag lite refresh` without `--full`), snapshot for frozen evaluation, recovery cards that
  carry the orchestrator's code, the lesson restricted to the same failure type, the advisor prompt, tests.
- Tools: AutoRAG 2.17.2 (`autorag lite`, installed before the event) with the local embedder
  Qwen/Qwen3-Embedding-0.6B. Advisor model: qwen3.8-flash (thinking off).
- Data reused for the live check only (not committed): `autorag_lib/jsonl/harness_pairs/*.jsonl`, 60 recorded
  pre-event harness episodes in the same three-table format.

## Live check (2026-12-10, `check_store.py`, first 10 of those episodes)
- Incremental add: 8 -> 71 cards; index refresh 2.2-5.5 s per episode (first 8.2 s).
- Failure query (drop on alphabet soup): 71 candidates, search 1.3 s; frozen snapshot returns the same top 5.
- Advisor (qwen3.8-flash): answered in 1.7 s for $0.00015 and said the cards did not fit (only a failed recovery
  matched), which is the intended behaviour.
