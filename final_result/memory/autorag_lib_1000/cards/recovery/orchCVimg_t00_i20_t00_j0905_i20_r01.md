---
memory_id: "orchCVimg_t00_i20_t00_j0905_i20_r01"
hash: "7c6882c435ae"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "regrasp"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i20_t00_j0905_i20_e01"
evidence: "raw/t00_j0905_i20"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 14cm right, 21cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), hovered in place, closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is still on the table near the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce remains outside it, and the prior grasp was blocked by the basket; retry the trained single-object policy with the remaining steps.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=150)
```
