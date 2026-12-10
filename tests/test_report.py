import json

from robomem.eval.report import curve, load, main


def _run(tmp_path, with_summary):
    run = tmp_path / "D_learn"
    run.mkdir(parents=True)
    eps = [{"episode_id": f"e{i}", "init_id": i, "final_success": i % 3 == 0, "steps_used": 300, "n_calls": 1,
            "n_failures": 0, "llm_usd": 0.01, "advisor_usd": 0.001, "wall_s": 30} for i in range(7)]
    eps.append({**eps[0], "init_id": 99, "infra_error": "HTTP 500"})
    (run / "episodes.jsonl").write_text("".join(json.dumps(e) + "\n" for e in eps))
    (run / "config.json").write_text(json.dumps({"condition": "D", "mode": "learn", "task": 0}))
    if with_summary:
        from types import SimpleNamespace
        from robomem.eval.run import summarize
        summarize(run, SimpleNamespace(condition="D", mode="learn", task=0, store="s"))
    return run


def test_curve():
    per = [{"ok": x} for x in [1, 0, 0, 1, 0, 1, 1]]
    assert curve(per) == [(1, 5, 2, 5, 2, 5), (6, 7, 2, 2, 4, 7)]


def test_load_both_sources(tmp_path, capsys):
    for flag in (False, True):
        run = _run(tmp_path / str(flag), flag)
        d = load(run)
        assert (d["episodes"], d["success"], d["infra_errors"]) == (7, 3, 1)
    main([str(run)])
    out = capsys.readouterr().out
    assert "success      3/7" in out and "episodes  1-5   2/5" in out
    main([str(run), "--md"])
    assert "| `D_learn` | D (AutoRAG) | learn | 3/7 |" in capsys.readouterr().out
