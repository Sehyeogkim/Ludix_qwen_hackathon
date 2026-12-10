---
memory_id: "orchCVimg_t00_i39_t00_j0799_i39_r01"
hash: "44b9ca89eabf"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i39_t00_j0799_i39_e03"
evidence: "raw/t00_j0799_i39"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 11cm right, 22cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), opened, backed up 7cm and came back (2cm ahead, 7cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce was grasped but appears to have been knocked out of the basket during placement; the gripper is now open and empty, with the sauce lying beside the basket. Retry the trained single-object policy with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 115)
```
