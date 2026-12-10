---
memory_id: "orchCVimg_t00_i04_t00_j0635_i04_r01"
hash: "1cb014fac9f1"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0504
event_id: "orchCVimg_t00_i04_t00_j0635_i04_e03"
evidence: "raw/t00_j0635_i04"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 37 degrees without being grasped (moved 1cm ahead, 2cm left, 5cm above) (not a task object); phase transport, t=18.7s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), adjusted 4cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty. The basket is at the right edge of the view; a can-like item is visible near it, while the alphabet soup appears tipped outside the basket.
Orchestrator reason: The tomato sauce was grasped and released, but the basket placement did not register; the alphabet soup appears tipped near the basket. With 114 steps left, retry the tomato-sauce placement using the trained policy.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 100)
```
