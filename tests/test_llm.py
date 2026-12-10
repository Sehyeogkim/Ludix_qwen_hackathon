import json

import pytest

from robomem.llm import CostLedger, BudgetExceeded, extract_json


@pytest.mark.parametrize("text,want", [
    ('{"a": 1}', {"a": 1}),
    ('```json\n{"a": 1}\n```', {"a": 1}),
    ('Sure! {"a": 1, "b": [1, 2]} hope it helps', {"a": 1, "b": [1, 2]}),
    ('[{"a": 1}]', {"a": 1}),
    ('{"a": 1}\n{"b": 2}', {"a": 1, "b": 2}),
    ('[{"a": 1}, {"a": 2, "c": 3}]', {"a": 2, "c": 3}),
    ('{"code": "x = {1: 2}"}', {"code": "x = {1: 2}"}),
    ('bad { here {"a": 1}', {"a": 1}),
])
def test_extract_json(text, want):
    assert extract_json(text) == want


def test_extract_json_none():
    with pytest.raises(ValueError):
        extract_json("no json [1, 2]")


def test_ledger_cap(tmp_path):
    led = CostLedger(tmp_path / "l.jsonl", cap_usd=0.01)
    assert led.check() == 0.0
    led.add(model="m", usd=0.006)
    led.add(model="m", usd=0.005)
    assert abs(led.total() - 0.011) < 1e-9
    with pytest.raises(BudgetExceeded):
        led.check()
    assert all("time" in json.loads(l) for l in (tmp_path / "l.jsonl").read_text().splitlines())
