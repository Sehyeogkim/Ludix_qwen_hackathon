---
memory_id: "orchCVimg_t00_i23_t00_j0235_i23_r01"
hash: "76e164473200"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "stall"
target_object: "tomato_sauce_1"
situation_key: "t00|stall|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0084
event_id: "orchCVimg_t00_i23_t00_j0235_i23_e04"
evidence: "raw/t00_j0235_i23"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: robot stopped moving for 4.0s with gripper open near the tomato sauce can; tomato sauce can 6cm behind, 10cm below of gripper; phase approach, t=22.0s (stalled, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after stalling, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains an item, but the tomato sauce remains outside; the gripper appears empty.
Orchestrator reason: Only 16 control steps remain. The tomato sauce is still outside the basket, and the gripper is open and empty; try the trained policy for the remaining budget.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 16)
```
