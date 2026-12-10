import numpy as np
import pytest

from robomem.orchestrator.guard import Failure, FailureGuard
from robomem.orchestrator.loop import check_code
from robomem.orchestrator.skills import SkillAPI


class FakeArm:
    def __init__(self):
        self.grip_cmd, self.width, self.steps, self.pos = -1.0, 0.08, 0, np.zeros(3)

    def gripper_width(self):
        return self.width

    def eef(self):
        return self.pos


def test_grasp_miss_then_drop():
    arm = FakeArm()
    g = FailureGuard(arm)
    arm.grip_cmd, arm.width = 1.0, 0.005
    with pytest.raises(Failure) as e:
        for _ in range(10):
            g.on_step()
    assert e.value.event["failure_type"] == "grasp_miss"
    g.reset()
    arm.width = 0.04                     # holding
    g.held_name = "tomato sauce"
    for _ in range(6):
        g.on_step()
    arm.width = 0.005                    # slipped out
    with pytest.raises(Failure) as e:
        for _ in range(10):
            g.on_step()
    assert e.value.event["failure_type"] == "drop" and e.value.event["target"] == "tomato sauce"


def test_stall_in_vla():
    arm = FakeArm()
    g = FailureGuard(arm)
    with pytest.raises(Failure) as e:
        for _ in range(100):
            g.on_step(in_vla=True)
    assert e.value.event["failure_type"] == "stall"


def test_failure_not_caught_by_generated_code():
    def skill():
        raise Failure({"failure_type": "drop"})
    ns = {"skill": skill}
    with pytest.raises(Failure):
        exec("try:\n    skill()\nexcept Exception:\n    pass", ns)


@pytest.mark.parametrize("code,ok", [
    ("grasp('alphabet soup')\nplace_in('basket')", True),
    ("import os", False),
    ("x = ().__class__", False),
    ("open('f')", False),
    ("grasp(", False),
])
def test_check_code(code, ok):
    if ok:
        assert check_code({"code": code})
    else:
        with pytest.raises((ValueError, SyntaxError)):
            check_code({"code": code})


def test_resolve_names():
    api = SkillAPI(FakeArm(), None, None, ["alphabet soup", "tomato sauce", "basket"], "task")
    assert api.resolve("the tomato sauce can") == "tomato sauce" and api.resolve("Basket") == "basket"
    with pytest.raises(KeyError):
        api.resolve("milk")


def test_closing_through_band_is_grasp_miss():
    arm = FakeArm()
    g = FailureGuard(arm)
    arm.grip_cmd = 1.0
    with pytest.raises(Failure) as e:
        for w in [0.06, 0.04, 0.02] + [0.005] * 10:   # fingers pass the holding band while closing on nothing
            arm.width = w
            g.on_step()
    assert e.value.event["failure_type"] == "grasp_miss"
