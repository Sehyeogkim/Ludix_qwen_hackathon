"""Rerank AutoRAG candidates and assemble what the orchestrator sees.

Failure: from ~300 candidates keep recovery/event cards ordered by (same failure type, same object, utility,
AutoRAG rank), at most one card per episode and two per (situation, pattern, outcome) -> top 5; add one lesson card
and up to two contrast pairs. Start: top 5 over all layers plus the task card."""
import re
from collections import Counter

from .situation import plain


def _episode(memory_id: str) -> str:
    return re.sub(r"_[er]\d+$", "", memory_id)


def rerank(cands, failure_type=None, target=None, top=5, layers=("recovery", "event"), max_same=2):
    tgt = plain(target) if target else None

    def order(c):
        same_type = bool(failure_type) and c.get("failure_type") == failure_type
        same_obj = bool(tgt) and plain(c.get("target")) == tgt
        return (-same_type, -same_obj, -(c.get("utility") or 0.0), c.get("rank", 10 ** 6))

    out, episodes, seen = [], set(), Counter()
    for c in sorted((c for c in cands if c["layer"] in layers), key=order):
        if c["layer"] in ("recovery", "event"):
            ep = c.get("episode_id") or _episode(c["memory_id"])
            sig = (c.get("situation_key"), c.get("pattern"), c.get("recovered"))
            if ep in episodes or seen[sig] >= max_same:
                continue
            episodes.add(ep)
            seen[sig] += 1
        out.append(c)
        if len(out) == top:
            break
    return out


def make_bundle(store, cands, query, mode, failure_type, target, task_id, top) -> dict:
    lesson, pairs, task = None, [], None
    if mode == "failure":
        items = rerank(cands, failure_type, target, top)
        if items:
            # the lesson must be about this failure type; prefer one for the same situation as the top cards
            keys = {c.get("situation_key") for c in items if c.get("failure_type") == failure_type}
            lessons = [c for c in cands if c["layer"] == "lesson" and c.get("failure_type") == failure_type]
            if not lessons:
                lessons = [c for c in store.cards().values()
                           if c["layer"] == "lesson" and c.get("failure_type") == failure_type]
            lesson = max(lessons, key=lambda c: (c.get("situation_key") in keys, c.get("n") or 0), default=None)
            rids = {c["memory_id"] for c in items if c["layer"] == "recovery"}
            pairs = [c for c in cands if c["layer"] == "pair" and c.get("failure_type") == failure_type][:2]
            if len(pairs) < 2 and rids:
                have = {c["memory_id"] for c in pairs}
                more = [c for c in store.cards().values() if c["layer"] == "pair" and c["memory_id"] not in have
                        and (c.get("success_id") in rids or c.get("failure_id") in rids)]
                pairs += sorted(more, key=lambda c: -(c.get("utility") or 0))[: 2 - len(pairs)]
    else:
        items = rerank(cands, None, None, top, ("recovery", "event", "lesson", "task"))
        if task_id is not None:
            task = store.cards([f"task_t{int(task_id):03d}"]).get(f"task_t{int(task_id):03d}")
    slim = lambda c: c and {k: c.get(k) for k in ("memory_id", "layer", "pattern", "recovered", "utility", "text")}
    return {"mode": mode, "query": query, "n_candidates": len(cands), "items": [slim(c) for c in items],
            "lesson": slim(lesson), "pairs": [slim(c) for c in pairs], "task": slim(task)}


def to_prompt(b: dict, max_chars: int = 3000) -> str:
    """Bundle -> text block for the orchestrator / advisor prompt."""
    if not (b["items"] or b.get("task")):
        return "Memory: no matching experience yet."
    lines = [f"Memory ({b['mode']}; utility = 0.6 recovered + 0.3 task finished + 0.1 speed, measured):"]
    if b.get("task"):
        lines.append(f"[{b['task']['memory_id']}] {b['task']['text']}")
    for c in b["items"]:
        lines.append(f"[{c['memory_id']} {c['layer']} u={c['utility'] or 0:.2f}] {c['text']}")
    if b.get("lesson"):
        lines.append(f"[{b['lesson']['memory_id']}] {b['lesson']['text']}")
    for c in b.get("pairs") or []:
        lines.append(f"[{c['memory_id']}] {c['text']}")
    out = ""
    for line in lines:
        if len(out) + len(line) + 1 > max_chars:
            break
        out += line + "\n"
    return out.rstrip()
