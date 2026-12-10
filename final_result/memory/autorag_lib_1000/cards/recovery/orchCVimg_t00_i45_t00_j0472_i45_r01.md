---
memory_id: "orchCVimg_t00_i45_t00_j0472_i45_r01"
hash: "97fd2437f768"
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
event_id: "orchCVimg_t00_i45_t00_j0472_i45_e01"
evidence: "raw/t00_j0472_i45"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 16cm right, 20cm below of gripper; fingers touched it; phase grasp, t=9.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can remains on the table beside the basket; the gripper is empty and the basket appears tipped or shifted.
Orchestrator reason: The tomato sauce can is still on the table beside the basket, and the gripper is empty. The basket is tipped/shifted near the can, so retrying the trained VLA policy is preferable to the blocked grasp macro.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 190)
```
