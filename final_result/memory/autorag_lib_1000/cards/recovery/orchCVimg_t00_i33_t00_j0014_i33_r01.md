---
memory_id: "orchCVimg_t00_i33_t00_j0014_i33_r01"
hash: "6ad1286a1acd"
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
event_id: "orchCVimg_t00_i33_t00_j0014_i33_e03"
evidence: "raw/t00_j0014_i33"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 19cm away from the tomato sauce can; nothing was grasped; tomato sauce can 9cm behind, 7cm right, 15cm below of gripper; phase grasp, t=14.1s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can remains on the table in front of the arm, the basket is to the right, and the gripper appears empty.
Orchestrator reason: The tomato sauce is still on the table beside the basket, and the gripper is empty; use the trained VLA instruction as a different recovery method after the blocked grasp.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 170)
```
