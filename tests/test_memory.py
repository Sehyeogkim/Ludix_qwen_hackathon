from robomem.memory import MemoryStore, memory_md, own_score, pattern_of, rel_bin, rerank, to_prompt
from robomem.memory.cards import build_cards
from robomem.memory.retrieval import make_bundle
from robomem.memory.situation import query_failure

TASK = "put both the alphabet soup and the tomato sauce in the basket"


def episode(i, ok, rec_ok, pattern="code_pick_place", ft="grasp_miss", target="tomato_sauce_1"):
    ep = f"L_t000_i{i:02d}"
    e = {"episode_id": ep, "task_id": 0, "task": TASK, "init_id": i, "mode": "learn", "final_success": ok}
    v = {"event_id": f"{ep}_e00", "episode_id": ep, "k": 100, "failure_type": ft, "phase": "grasp", "target": target,
         "rel": [0.0, 0.0, -0.05], "gripper": "closed", "recovery_id": f"{ep}_r00"}
    code = "grasp('tomato sauce')\nplace_in('basket')" if pattern == "code_pick_place" else "vla('pick up the tomato sauce', 120)"
    r = {"recovery_id": f"{ep}_r00", "event_id": f"{ep}_e00", "episode_id": ep, "attempt": 1, "pattern": pattern,
         "code": code, "used_memory": [], "recovered": rec_ok, "seconds_to_recover": 6.0 if rec_ok else None,
         "final_success": ok}
    return e, [v], [r]


def test_helpers():
    assert abs(own_score(True, True, 0) - 1.0) < 1e-9 and own_score(False, False, None) == 0
    assert rel_bin([0, 0, -0.05]) == "2-_mid" and rel_bin(None) == "unknown"
    assert pattern_of("grasp('x')\nvla('y', 10)") == "code_and_vla" and pattern_of("vla('y')") == "vla_retry"
    q = query_failure(TASK, "grasp_miss", "tomato_sauce_1", [0, 0, -0.05], "closed")
    assert q.startswith("Failure: grasp_miss on tomato sauce; object below the gripper (3-8 cm)")


def _records(n=6):
    E, V, R = [], [], []
    for i in range(n):
        e, v, r = episode(i, i % 2 == 0, i % 2 == 0, "code_pick_place" if i % 2 == 0 else "vla_retry")
        E.append(e); V += v; R += r
    return E, V, R


def test_cards_and_rerank():
    E, V, R = _records()
    cards, model = build_cards(E, V, R)
    layers = {c.layer for c in cards}
    assert {"event", "recovery", "lesson", "pair", "task"} <= layers
    lesson = next(c for c in cards if c.layer == "lesson")
    assert lesson.meta["pattern"] == "code_pick_place" and "recovered 3/3" in lesson.text
    rec = [dict(c.meta, memory_id=c.memory_id, layer=c.layer, text=c.text, rank=i) for i, c in enumerate(cards)
           if c.layer == "recovery"]
    top = rerank(rec, "grasp_miss", "tomato sauce", top=5)
    assert top[0]["recovered"] and top[0]["pattern"] == "code_pick_place"
    assert len({c["episode_id"] for c in top}) == len(top)          # one card per episode


def test_eval_episodes_are_not_memory():
    E, V, R = _records(2)
    E[1]["mode"] = "eval"
    cards, _ = build_cards(E, V, R)
    assert all(E[1]["episode_id"] not in c.memory_id for c in cards)


def test_store_offline(tmp_path):
    s = MemoryStore(tmp_path / "mem")
    for i in range(4):
        out = s.add_episode(*episode(i, True, True), refresh_index=False)
    assert s.n_episodes() == 4 and out["cards"] > 0
    cands = [{**c, "rank": i} for i, c in enumerate(s.cards().values())]
    b = make_bundle(s, cands, "q", "failure", "grasp_miss", "tomato sauce", 0, 5)
    assert b["items"] and b["lesson"] and "Memory (failure" in to_prompt(b)
    assert "grasp_miss on tomato_sauce_1: code_pick_place 4/4" in memory_md(s)
    snap = s.snapshot.__func__  # snapshot needs the AutoRAG CLI; covered by the live check
    assert callable(snap)


def test_empty_store_prompt(tmp_path):
    s = MemoryStore(tmp_path / "empty")
    b = make_bundle(s, [], "q", "failure", "grasp_miss", None, 0, 5)
    assert to_prompt(b) == "Memory: no matching experience yet."
