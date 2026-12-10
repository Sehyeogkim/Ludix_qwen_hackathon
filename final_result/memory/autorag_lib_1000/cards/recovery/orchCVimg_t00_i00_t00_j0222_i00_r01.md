---
memory_id: "orchCVimg_t00_i00_t00_j0222_i00_r01"
hash: "b493aee48356"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.2007
event_id: "orchCVimg_t00_i00_t00_j0222_i00_e04"
evidence: "raw/t00_j0222_i00"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was knocked over by the fingers without being grasped (moved 4cm ahead, 1cm left); phase approach, t=13.9s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is still upright on the table near the gripper, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is upright beneath the gripper, but the grasp was blocked; retry the trained placement policy from the current state.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 190)
```
