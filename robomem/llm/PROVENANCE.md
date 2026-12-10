# Provenance: robomem/llm

- Written on 2026-12-10 after 13:00 KST in this repository.
- Reference only (read, not copied): the pre-event prototype client `prototype/llm.py` on the Mac mini, which showed which
  reply shapes break JSON parsing (list-wrapped and split objects) and that a shared cost ledger is needed.
- Data reused: none. Prices come from the Alibaba Cloud Model Studio pricing page (International, checked 2026-12-10).
- Secrets: the key is read at call time from env / an untracked file; it is never logged or committed.
