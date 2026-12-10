---
memory_id: "orchCVimg_t00_i21_t00_j0214_i21_r00"
hash: "4b8e13878eb0"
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
event_id: "orchCVimg_t00_i21_t00_j0214_i21_e03"
evidence: "raw/t00_j0214_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 4cm behind, 17cm right, 22cm below of gripper; fingers touched it; phase grasp, t=18.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce is still on the table and the gripper is empty; the previous grasp attempt was blocked. Retry with the trained single-object policy, which can approach the carton differently.
Code tried (did not recover), already running when the failure happened (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 140)
```
