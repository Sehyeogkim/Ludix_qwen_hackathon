"""One episode: perceive -> ask qwen4-max for a program -> run it under the failure guard -> repeat.

Memory modes:
  none      no memory
  md        memory.md (summary of all learned episodes) in every call
  autorag   AutoRAG retrieval at the start and at every failure, cards + qwen3.8-flash advice
Learning vs evaluation is the caller's business: it adds the returned records to the store (learning) or not (eval).
"""
import re
import time
import traceback
from dataclasses import dataclass, field

import numpy as np

from robomem.llm import MODELS, QwenClient, image_part
from robomem.perception import CONTAINERS
from robomem.memory import Advisor, memory_md, pattern_of, query_failure, query_start, to_prompt
from robomem.sim.libero_arm import HorizonReached

from .guard import Failure, FailureGuard
from .prompt import SYSTEM, user_text
from .skills import SkillAPI

FORBID = re.compile(r"\bimport\b|__|\bopen\s*\(|\bexec\b|\beval\b|\bglobals\b|\blocals\b|\bgetattr\b|\bsetattr\b|\bcompile\b")
SAFE_BUILTINS = {k: __builtins__[k] if isinstance(__builtins__, dict) else getattr(__builtins__, k) for k in
                 ("abs", "min", "max", "range", "len", "round", "float", "int", "bool", "str", "list", "dict", "tuple",
                  "enumerate", "zip", "sorted", "sum", "any", "all", "print", "isinstance", "Exception", "ValueError",
                  "KeyError", "RuntimeError")}
MAX_CALLS = 8
MIN_STEPS_LEFT = 20


@dataclass
class EpisodeResult:
    episode: dict
    events: list = field(default_factory=list)
    recoveries: list = field(default_factory=list)
    calls: list = field(default_factory=list)


def check_code(p: dict) -> dict:
    code = p.get("code")
    if not isinstance(code, str) or not code.strip():
        raise ValueError("code missing")
    if FORBID.search(code):
        raise ValueError("code uses a forbidden name (import, dunder, open, exec, eval, getattr...)")
    compile(code, "<orchestrator>", "exec")
    return p


class Orchestrator:
    def __init__(self, arm, perceiver, memory_mode="none", store=None, client=None, advisor=None, run_id="run"):
        assert memory_mode in ("none", "md", "autorag")
        self.arm, self.per, self.mode, self.store = arm, perceiver, memory_mode, store
        self.llm = client or QwenClient(MODELS["orchestrator"])
        self.advisor = advisor or (Advisor() if memory_mode == "autorag" else None)
        self.run_id = run_id

    # ------------------------------------------------------------ helpers
    def _scene(self, api, guard, start_seen):
        seen = api.perceive()
        held = guard.held_name if guard.holding_now() else None
        flags = guard.scene_flags(seen, start_seen, held, api.in_container) if start_seen else []
        objs = {n: s.as_dict() for n, s in seen.items()}
        for d in objs.values():
            d.pop("name", None)
        goals = {f"{o} in {c}": api.in_container(o, c) for o, c in self.arm.goal_pairs()}
        scene = {"objects": objs, "gripper": {"pos": np.round(self.arm.eef(), 4).tolist(), "state": guard.gripper_word(),
                                              "holding": held}, "goals_perceived": goals,
                 "steps_used": self.arm.steps, "steps_left": self.arm.steps_left()}
        return scene, seen, flags

    def _memory(self, kind, failure, rel):
        """-> (memory text, advice, info)"""
        task = self.arm.language
        if self.mode == "md":
            return memory_md(self.store), None, {"mode": "md"}
        if self.mode != "autorag" or kind == "continue":
            return None, None, {}
        if kind == "start":
            b = self.store.bundle(query_start(task), "start", task_id=self.arm.task_id)
        else:
            q = query_failure(task, failure["failure_type"], failure.get("target"), rel, failure.get("gripper"),
                              failure.get("phase"))
            b = self.store.bundle(q, "failure", failure["failure_type"], failure.get("target"), self.arm.task_id)
        adv = self.advisor.advise(b)
        info = {"mode": "autorag", "query": b["query"], "n_candidates": b["n_candidates"],
                "cards": [c["memory_id"] for c in b["items"]], "lesson": b["lesson"] and b["lesson"]["memory_id"],
                "pairs": [c["memory_id"] for c in b["pairs"]], "advice": adv.get("advice"), "advisor_usd": adv.get("usd"),
                "search_ms": b["latency_ms"]["search"]}
        return to_prompt(b), adv.get("advice") or None, info

    def _ask(self, kind, scene, failure, history, memory, advice, api):
        v = self.arm.views()
        content = [{"type": "text", "text": user_text(kind, self.arm.language, scene, failure, history, memory, advice)},
                   {"type": "text", "text": "FRONT now:"}, image_part(v["front"].rgb),
                   {"type": "text", "text": "WRIST now:"}, image_part(v["wrist"].rgb)]
        if failure:
            k = failure["k"]
            for step, rgb in [f for f in api.frames if f[0] < k][-3:]:
                content += [{"type": "text", "text": f"FRONT {k - step} steps before the failure:"}, image_part(rgb)]
        msgs = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": content}]
        plan, replies = self.llm.ask_json(msgs, check_code, tag=f"orch_{kind}")
        return plan, {"usd": round(sum(r.usd for r in replies), 6), "seconds": round(sum(r.seconds for r in replies), 2),
                      "prompt_tokens": sum(r.prompt_tokens for r in replies),
                      "completion_tokens": sum(r.completion_tokens for r in replies), "tries": len(replies)}

    def _run_code(self, code, api):
        ns = {"__builtins__": SAFE_BUILTINS, **api.namespace()}
        t0 = self.arm.steps
        try:
            exec(compile(code, "<orchestrator>", "exec"), ns)
            return {"status": "done", "steps": self.arm.steps - t0}, None
        except Failure as f:
            return {"status": "failure", "steps": self.arm.steps - t0, "failure": f.event["failure_type"]}, f.event
        except HorizonReached:
            return {"status": "horizon", "steps": self.arm.steps - t0}, None
        except Exception as e:  # noqa: BLE001 - code errors are reported back to the orchestrator
            tb = traceback.format_exception_only(type(e), e)[-1].strip()
            return {"status": "error", "steps": self.arm.steps - t0, "error": tb[:400]}, None

    # ------------------------------------------------------------ episode
    def run_episode(self, task_id, init_id, mode_tag="learn", seed=None) -> EpisodeResult:
        t_start = time.time()
        info = self.arm.reset(task_id, init_id, seed)
        self.per.new_episode()
        guard = FailureGuard(self.arm)
        names = self.arm.goal_objects()
        api = SkillAPI(self.arm, self.per, guard, names, self.arm.language)
        ep_id = f"{self.run_id}_t{task_id:03d}_i{init_id:02d}"
        res = EpisodeResult({"episode_id": ep_id, "run_id": self.run_id, "task_id": task_id, "task": self.arm.language,
                             "init_id": init_id, "seed": info["seed"], "mode": mode_tag, "memory_mode": self.mode})
        history, failure, start_seen, pending = [], None, None, None   # pending: recovery waiting for its outcome
        n_calls = 0
        while n_calls < MAX_CALLS and self.arm.steps_left() > MIN_STEPS_LEFT and not self.arm.success():
            scene, seen, flags = self._scene(api, guard, start_seen)
            if start_seen is None:
                start_seen = {n: s for n, s in seen.items() if s.pos is not None and not s.stale}
            if failure is None and flags:
                failure = flags[0]
                for n in names:             # re-anchor so the same displacement is reported once
                    if seen.get(n) and seen[n].pos is not None:
                        start_seen[n] = seen[n]
            if failure is not None:
                ev_id = f"{ep_id}_e{len(res.events):02d}"
                tgt = failure.get("target")
                if not tgt:                    # e.g. a SmolVLA miss: the goal object nearest to the gripper
                    near = [(float(np.linalg.norm(np.asarray(s.pos) - self.arm.eef())), n) for n, s in seen.items()
                            if s.pos is not None and n not in CONTAINERS]
                    if near:
                        tgt = failure["target"] = min(near)[1]
                rel = None
                if tgt and tgt in seen and seen[tgt].pos is not None:
                    rel = np.round(np.asarray(seen[tgt].pos) - self.arm.eef(), 4).tolist()
                res.events.append({"event_id": ev_id, "episode_id": ep_id, **failure, "rel": rel,
                                   "recovery_id": f"{ep_id}_r{len(res.recoveries):02d}"})
                if pending:                    # the previous recovery ended in this new failure
                    pending["recovered"] = False
                    pending = None
            kind = "start" if n_calls == 0 else "failure" if failure else "continue"
            memory, advice, minfo = self._memory(kind, failure, res.events[-1]["rel"] if failure else None)
            try:
                plan, cost = self._ask(kind, scene, failure, history, memory, advice, api)
            except Exception as e:  # noqa: BLE001 - an LLM error ends the episode as an infrastructure error
                res.episode["infra_error"] = repr(e)[:300]
                break
            n_calls += 1
            step0 = self.arm.steps
            run, new_failure = self._run_code(plan["code"], api)
            call = {"call": n_calls, "kind": kind, "step": step0, "seen": plan.get("seen"), "reason": plan.get("reason"),
                    "used_memory": plan.get("used_memory", []), "code": plan["code"], "run": run, "memory": minfo,
                    "llm": cost, "failure_in": failure, "trace": api.trace[-12:]}
            res.calls.append(call)
            history.append({"call": kind, "code": plan["code"][:1200], "result": run})
            if kind == "failure":
                ev = res.events[-1]
                pending = {"recovery_id": ev["recovery_id"], "event_id": ev["event_id"], "episode_id": ep_id,
                           "attempt": sum(1 for r in res.recoveries if r["event_id"] == ev["event_id"]) + 1,
                           "pattern": pattern_of(plan["code"]), "code": plan["code"],
                           "used_memory": plan.get("used_memory", []), "recovered": None,
                           "failure_k": ev["k"], "llm_s": cost["seconds"]}
                res.recoveries.append(pending)
                if new_failure is None and run["status"] in ("done", "horizon"):
                    # recovered = the recovery program ran to its end with no new failure
                    pending["recovered"] = run["status"] == "done"
                    pending["seconds_to_recover"] = round((self.arm.steps - ev["k"]) / 20.0, 2)
                    pending = None
            failure = new_failure
            if run["status"] == "horizon":
                break
        ok = self.arm.success()
        if ok and res.recoveries and res.events and res.recoveries[-1]["event_id"] == res.events[-1]["event_id"]:
            last = res.recoveries[-1]          # the task succeeded after the last recovery: it recovered
            last["recovered"] = True
            end = self.arm.success_step or self.arm.steps
            last["seconds_to_recover"] = round((end - last["failure_k"]) / 20.0, 2)
        for r in res.recoveries:
            if r["recovered"] is None:
                r["recovered"] = False
            r["final_success"] = ok
            r.setdefault("seconds_to_recover", None)
        res.episode.update(final_success=ok, steps_used=self.arm.steps, n_calls=n_calls, n_failures=len(res.events),
                           wall_s=round(time.time() - t_start, 1),
                           llm_usd=round(sum(c["llm"]["usd"] for c in res.calls), 6),
                           advisor_usd=round(sum((c["memory"] or {}).get("advisor_usd") or 0 for c in res.calls), 6))
        return res
