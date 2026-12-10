# Working rules for this repository

Applies to every person and coding agent working here. Hackathon: Build with Qwen (AutoRAG), 2026-12-10, Seoul.

## Written today
- All service code in this repository is written on 2026-12-10 during the event. Earlier prototype code may be read
  as a reference but is not copied, ported line by line or pasted in. Rewrite it.
- Data and assets made before the event may be reused as data (experience cards, memory files, scene assets, BDDL
  task files, plans, recorded rollouts). Record where they came from.
- Each code folder has a short `PROVENANCE.md`: when it was written, what was read as reference, what data was
  reused (with source path and checksum for files).

## Secrets
- API keys are read at run time from the environment or an untracked file (`~/.config/qwen_hackathon/qwen.env`,
  or `./.env`). Never commit, print or log a key. `.env*` is git-ignored.
- Client-side code (`ui/`) gets no secrets.

## Honesty
- Report only what was run. Keep condition labels with every number (model, perception or ground-truth
  coordinates, memory frozen or learning, number of episodes).
- Simulator ground truth is used only for scoring, never as an input to the orchestrator, unless a run says so.

## Areas
- `robomem/`: the agent (llm, perception, memory, orchestrator, eval). `tests/`: offline tests.
- `ui/`: the web UI, owned by another teammate. Do not edit it from robomem work.
- Commits are local; the PM reviews and pushes. No force push.

## Machine limits (Mac mini)
- Keep at least 20% RAM free (`memory_pressure | tail -1`); do not start a simulator below 30% free.
- One simulator process with perception models at a time.
