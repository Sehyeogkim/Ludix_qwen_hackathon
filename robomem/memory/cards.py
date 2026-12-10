"""Records -> cards. One Markdown file per card: a YAML-ish header the code reads (not used by search) and a short
English body that AutoRAG indexes.

Card layers
  event     one detected failure: situation, final outcome, which recoveries were tried
  recovery  one re-plan after a failure: situation, pattern, the code the orchestrator ran, the result
  lesson    one situation: success counts per pattern and the best pattern
  pair      one situation: a recovery that worked next to one that did not (DO / AVOID)
  task      one task: common failures and the best first recovery pattern (for the start query)
"""
import hashlib
import json
import math
import statistics
from collections import Counter, defaultdict
from dataclasses import dataclass, field

from .situation import describe_key, plain, rel_bin, situation_keys, situation_sentence
from .utility import UtilityModel, own_score

CODE_LINES = 14


@dataclass
class Card:
    memory_id: str
    layer: str
    text: str
    meta: dict = field(default_factory=dict)

    def markdown(self) -> str:
        head = "".join(f"{k}: {json.dumps(v, ensure_ascii=False)}\n" for k, v in {"memory_id": self.memory_id,
                                                                                  "layer": self.layer, **self.meta}.items())
        return f"---\n{head}---\n{self.text}\n"


def _code_excerpt(code: str) -> str:
    lines = [l for l in (code or "").strip().splitlines() if l.strip()]
    if not lines:
        return ""
    more = len(lines) > CODE_LINES
    return "```python\n" + "\n".join(lines[:CODE_LINES]) + ("\n# ..." if more else "") + "\n```"


def _result_line(r, next_failure=None) -> str:
    if r["recovered"]:
        t = f" in {r['seconds_to_recover']:.1f} s" if r.get("seconds_to_recover") is not None else ""
        return f"recovered{t}; task {'finished' if r['final_success'] else 'not finished'}"
    return ("not recovered" + (f" (next failure: {next_failure})" if next_failure else "")
            + ("; task finished later" if r["final_success"] else "; task failed"))


def _dist(a, b):
    return math.dist(a, b) if a and b else 9.0


def build_cards(episodes, events, recoveries):
    """-> (cards, model). Only learning-split episodes (mode != 'eval') become memory."""
    E = {e["episode_id"]: e for e in episodes if e.get("mode", "learn") != "eval"}
    V = {v["event_id"]: v for v in events if v["episode_id"] in E}
    rows = []
    for r in recoveries:
        v = V.get(r["event_id"])
        if v is None:
            continue
        ep = E[r["episode_id"]]
        rb = rel_bin(v.get("rel"))
        rows.append({**r, "task_id": ep["task_id"], "task": ep["task"], "failure_type": v["failure_type"],
                     "target": v.get("target"), "phase": v.get("phase"), "gripper": v.get("gripper"), "rel": v.get("rel"),
                     "rel_bin": rb, "keys": situation_keys(ep["task_id"], v["failure_type"], v.get("target"), rb)})
    model = UtilityModel(rows)

    next_failure = {}
    by_ep = defaultdict(list)
    for v in sorted(V.values(), key=lambda v: (v["episode_id"], v.get("k") or 0)):
        by_ep[v["episode_id"]].append(v)
    for vs in by_ep.values():
        for a, b in zip(vs, vs[1:]):
            next_failure[a["event_id"]] = b["failure_type"]

    cards, rec_rows = [], []
    for r in rows:
        lv = model.level(r["keys"])
        key = r["keys"][lv]
        stat = model.rate.get((lv, key, r["pattern"]), {"u": 0.0, "n": 0})
        own = own_score(r["recovered"], r["final_success"], r.get("seconds_to_recover"))
        u = round(0.5 * stat["u"] + 0.5 * own, 4)
        situation = situation_sentence(r["task"], r["phase"], r["failure_type"], r["target"], r["rel_bin"], r["gripper"])
        result = _result_line(r, next_failure.get(r["event_id"]))
        body = [situation, f"Recovery pattern: {r['pattern']}. Result: {result}."]
        if r.get("code"):
            body.append(_code_excerpt(r["code"]))
        rec_rows.append({**r, "level": lv, "situation_key": key, "utility": u, "situation": situation, "result": result})
        cards.append(Card(r["recovery_id"], "recovery", "\n".join(body), {
            "episode_id": r["episode_id"], "task_id": r["task_id"], "failure_type": r["failure_type"],
            "target": plain(r["target"]), "situation_key": key, "level": lv, "pattern": r["pattern"],
            "recovered": bool(r["recovered"]), "final_success": bool(r["final_success"]), "utility": u}))

    by_event = defaultdict(list)
    for c in rec_rows:
        by_event[c["event_id"]].append(c)
    for v in V.values():
        ep = E[v["episode_id"]]
        tried = by_event.get(v["event_id"], [])
        recovered = any(c["recovered"] for c in tried)
        best = max(tried, key=lambda c: (c["recovered"], c["utility"]), default=None)
        rb = rel_bin(v.get("rel"))
        keys = situation_keys(ep["task_id"], v["failure_type"], v.get("target"), rb)
        lv = model.level(keys)
        u = round(own_score(recovered, ep["final_success"], best and best.get("seconds_to_recover")), 4)
        body = [situation_sentence(ep["task"], v.get("phase"), v["failure_type"], v.get("target"), rb, v.get("gripper")),
                f"Outcome: task {'finished' if ep['final_success'] else 'failed'}; recovered after this failure: "
                f"{'yes' if recovered else 'no'}.",
                "Recoveries tried: " + ("; ".join(f"{c['pattern']} ({'recovered' if c['recovered'] else 'not recovered'})"
                                                  for c in tried) or "none") + "."]
        cards.append(Card(v["event_id"], "event", "\n".join(body), {
            "episode_id": v["episode_id"], "task_id": ep["task_id"], "failure_type": v["failure_type"],
            "target": plain(v.get("target")), "situation_key": keys[lv], "level": lv,
            "pattern": best["pattern"] if best else None, "recovered": recovered,
            "final_success": bool(ep["final_success"]), "utility": u}))

    # lessons: one per situation in use with at least 3 tries
    for (lv, key), _ in sorted(Counter((c["level"], c["situation_key"]) for c in rec_rows).items()):
        stats = model.patterns(lv, key)
        n = sum(s["n"] for s in stats.values())
        if n < 3:
            continue
        best_p = max(stats, key=lambda p: stats[p]["u"])
        parts = "; ".join(f"{p} recovered {s['k_rec']}/{s['n']}, task finished {s['k_fin']}/{s['n']}"
                          for p, s in sorted(stats.items()))
        lid = "lesson_" + hashlib.sha1(f"{lv}|{key}".encode()).hexdigest()[:10]
        cards.append(Card(lid, "lesson", f"Lesson for {describe_key(key)}: {parts}. Prefer {best_p} "
                                         f"(utility {stats[best_p]['u']:.2f}).", {
            "situation_key": key, "level": lv, "pattern": best_p, "n": n, "utility": round(stats[best_p]["u"], 4),
            "failure_type": key.split("|")[1] if key.startswith("t") else key.split("|")[0]}))

    # contrast pairs: in one situation, a recovery that worked next to the closest one that did not
    groups = defaultdict(list)
    for c in rec_rows:
        groups[(c["level"], c["situation_key"])].append(c)
    n_pair = 0
    for (lv, key), cs in sorted(groups.items()):
        wins = sorted((c for c in cs if c["recovered"]), key=lambda c: -c["utility"])[:3]
        losses = [c for c in cs if not c["recovered"]]
        for w in wins:
            cand = [l for l in losses if l["episode_id"] != w["episode_id"]]
            if not cand:
                continue
            l = min(cand, key=lambda l: _dist(l.get("rel"), w.get("rel")))
            diff = ("same pattern, different outcome" if w["pattern"] == l["pattern"]
                    else f"the success used {w['pattern']}, the failure used {l['pattern']}")
            pid = "pair_" + hashlib.sha1(f"{w['recovery_id']}|{l['recovery_id']}".encode()).hexdigest()[:10]
            cards.append(Card(pid, "pair", f"Situation: {w['situation']} DO: {w['pattern']} ({w['result']}). "
                                           f"AVOID: {l['pattern']} ({l['result']}). Difference: {diff}.", {
                "situation_key": key, "level": lv, "success_id": w["recovery_id"], "failure_id": l["recovery_id"],
                "utility": w["utility"], "failure_type": w["failure_type"]}))
            n_pair += 1

    # task cards for the start query
    by_task = defaultdict(list)
    for c in rec_rows:
        by_task[(c["task_id"], c["task"])].append(c)
    for (tid, task), cs in sorted(by_task.items()):
        fts = Counter(c["failure_type"] for c in cs).most_common(4)
        pats = defaultdict(lambda: [0, 0])
        for c in cs:
            pats[c["pattern"]][0] += bool(c["recovered"])
            pats[c["pattern"]][1] += 1
        best_p = max(pats, key=lambda p: (pats[p][0] + 1.5) / (pats[p][1] + 5))
        txt = (f"Task: {task}. Phase: start. Common failures: " + ", ".join(f"{f} ({n})" for f, n in fts)
               + ". Recovery by pattern: " + "; ".join(f"{p} {a}/{b}" for p, (a, b) in sorted(pats.items()))
               + f". Best first recovery pattern so far: {best_p}.")
        cards.append(Card(f"task_t{int(tid):03d}", "task", txt, {
            "task_id": tid, "n": len(cs), "pattern": best_p,
            "utility": round(statistics.mean(c["utility"] for c in cs), 4)}))
    return cards, model
