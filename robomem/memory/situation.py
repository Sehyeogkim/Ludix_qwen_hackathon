"""Words for situations. Cards and queries use the same sentence template so that embedding search lines them up.
The failure comes first in the sentence: with the task first, the nearest cards were other failures of the same task.
Relative position is given as a direction and a distance band, never raw numbers (numbers hurt retrieval)."""
import math
import re

NEAR_M, FAR_M = 0.03, 0.08
DIRECTION = {(0, 1): "in front of", (0, -1): "behind", (1, 1): "left of", (1, -1): "right of",
             (2, 1): "above", (2, -1): "below"}
BAND = {"near": "under 3 cm", "mid": "3-8 cm", "far": "over 8 cm"}
PHASE = {"grasp_miss": "grasp", "blocked": "grasp", "stall": "grasp", "drop": "transport",
         "knock_over": "place", "collision": "place", "goal_not_reached": "place"}


def plain(name) -> str:
    """tomato_sauce_1 -> tomato sauce"""
    s = re.sub(r"_\d+$", "", (name or "none").strip()).replace("_", " ")
    return " ".join(s.split()) or "none"


def rel_bin(rel) -> str:
    """Object position relative to the gripper -> 'below_mid' etc. ('unknown' when missing)."""
    if not rel or all(abs(float(v)) < 1e-6 for v in rel):
        return "unknown"
    axis = max(range(3), key=lambda i: abs(rel[i]))
    d = math.sqrt(sum(float(v) ** 2 for v in rel))
    band = "near" if d < NEAR_M else "mid" if d < FAR_M else "far"
    return f"{axis}{'+' if rel[axis] >= 0 else '-'}_{band}"


def rel_words(rb: str) -> str:
    if rb == "unknown":
        return "object position unknown"
    head, band = rb.split("_")
    return f"object {DIRECTION[(int(head[0]), 1 if head[1] == '+' else -1)]} the gripper ({BAND[band]})"


def situation_sentence(task, phase, failure_type, target, rb, gripper) -> str:
    return (f"Failure: {failure_type} on {plain(target)}; {rel_words(rb)}; gripper {gripper or 'unknown'}. "
            f"Phase: {phase or PHASE.get(failure_type, 'grasp')}. Task: {task}.")


def query_failure(task, failure_type, target=None, rel=None, gripper=None, phase=None) -> str:
    return situation_sentence(task, phase, failure_type, target, rel_bin(rel), gripper)


def query_start(task) -> str:
    return f"Task: {task}. Phase: start. Which failures happen in this task and which recovery worked?"


def situation_keys(task_id, failure_type, target, rb) -> dict:
    """Four levels from specific to general; utility statistics back off to the next level when data are thin."""
    t, o = f"t{int(task_id):03d}", plain(target).replace(" ", "_")
    return {"L1": f"{t}|{failure_type}|{o}|{rb}", "L2": f"{t}|{failure_type}|{o}", "L3": f"{failure_type}|{o}",
            "L4": failure_type}


def describe_key(key: str) -> str:
    p = key.split("|")
    if len(p) == 4:
        return f"{p[1]} on {p[2].replace('_', ' ')} in task {int(p[0][1:])}, {rel_words(p[3])}"
    if len(p) == 3:
        return f"{p[1]} on {p[2].replace('_', ' ')} in task {int(p[0][1:])}"
    if len(p) == 2:
        return f"{p[0]} on {p[1].replace('_', ' ')} (any task)"
    return f"{p[0]} (any task, any object)"


def pattern_of(code: str) -> str:
    """Recovery pattern from the orchestrator's code: which kinds of skill it called."""
    uses_vla = bool(re.search(r"\bvla\s*\(", code or ""))
    uses_code = bool(re.search(r"\b(grasp|place_in|move_above|move_to|lift)\s*\(", code or ""))
    if uses_vla and uses_code:
        return "code_and_vla"
    if uses_code:
        return "code_pick_place"
    if uses_vla:
        return "vla_retry"
    return "other"
