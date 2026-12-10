---
memory_id: "orchCVimg_t00_i32_t00_j0479_i32_r01"
hash: "c305fb9d6db9"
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
event_id: "orchCVimg_t00_i32_t00_j0479_i32_e01"
evidence: "raw/t00_j0479_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 31 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=13.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), opened, backed up 5cm and came back (5cm ahead, 5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is still outside the basket, near the gripper.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce remains outside it, so recover by using the trained single-object VLA instruction for the tomato sauce.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=210)
```
