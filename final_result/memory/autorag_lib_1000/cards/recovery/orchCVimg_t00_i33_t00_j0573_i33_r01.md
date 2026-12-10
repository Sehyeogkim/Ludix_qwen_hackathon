---
memory_id: "orchCVimg_t00_i33_t00_j0573_i33_r01"
hash: "dd168bfefe59"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i33_t00_j0573_i33_e03"
evidence: "raw/t00_j0573_i33"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 17cm away from the tomato sauce can; nothing was grasped; tomato sauce can 8cm behind, 5cm right, 14cm below of gripper; phase grasp, t=14.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce is upright on the table beside the basket, and the gripper is empty; use the trained single-object policy to retry the placement.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=170)
```
