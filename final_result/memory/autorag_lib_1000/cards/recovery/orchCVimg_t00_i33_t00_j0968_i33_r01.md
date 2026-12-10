---
memory_id: "orchCVimg_t00_i33_t00_j0968_i33_r01"
hash: "da75b213ea0e"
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
event_id: "orchCVimg_t00_i33_t00_j0968_i33_e03"
evidence: "raw/t00_j0968_i33"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 21cm away from the tomato sauce can; nothing was grasped; tomato sauce can 11cm behind, 5cm right, 17cm below of gripper; phase grasp, t=14.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is upright in front of the arm, the basket is to the right, and the gripper is empty.
Orchestrator reason: The tomato sauce remains upright on the table and the gripper is empty after the failed grasp. Retry with the trained visual policy as requested, allowing it to pick up the sauce and place it in the basket.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 160)
```
