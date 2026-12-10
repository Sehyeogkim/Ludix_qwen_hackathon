---
memory_id: "orchCVimg_t00_i37_t00_j0082_i37_r01"
hash: "91be8ed20071"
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
event_id: "orchCVimg_t00_i37_t00_j0082_i37_e04"
evidence: "raw/t00_j0082_i37"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 36 degrees without being grasped (moved 1cm left, 5cm above) (not a task object); phase transport, t=15.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), opened, backed up 5cm and came back (1cm ahead, 5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains a tipped can, and another can is perched high at the basket rim; the gripper is empty.
Orchestrator reason: The tomato sauce appears perched at the basket rim rather than contained, while the alphabet soup is tipped inside. Retry the tomato-sauce placement with the trained single-object policy.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 150)
```
