---
memory_id: "orchCVimg_t00_i04_t00_j0822_i04_r01"
hash: "c8250c4fea34"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0504
event_id: "orchCVimg_t00_i04_t00_j0822_i04_e03"
evidence: "raw/t00_j0822_i04"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 37 degrees without being grasped (moved 1cm ahead, 2cm left, 5cm above) (not a task object); phase transport, t=18.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), opened, backed up 8cm and came back (2cm ahead, 8cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato sauce can is upright near it, and the gripper appears empty.
Orchestrator reason: The tomato sauce is still outside the basket and the gripper is empty; use the trained VLA policy for the remaining placement.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
