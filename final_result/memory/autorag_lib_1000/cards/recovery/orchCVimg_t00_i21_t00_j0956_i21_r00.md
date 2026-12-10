---
memory_id: "orchCVimg_t00_i21_t00_j0956_i21_r00"
hash: "7f42683d0ca4"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_far"
method: "vla"
motion: "regrasp"
recovered: false
final_success: false
utility: 0.2007
event_id: "orchCVimg_t00_i21_t00_j0956_i21_e03"
evidence: "raw/t00_j0956_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was knocked over by the fingers without being grasped (moved 2cm ahead, 3cm left); phase approach, t=16.7s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is still upright on the table near the gripper, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce remains on the table, and the previous grasp attempts failed; use the trained VLA policy as a different recovery method within the remaining step budget.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 160)
```
