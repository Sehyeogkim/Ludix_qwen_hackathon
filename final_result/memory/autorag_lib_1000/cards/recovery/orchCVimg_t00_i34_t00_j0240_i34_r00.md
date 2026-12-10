---
memory_id: "orchCVimg_t00_i34_t00_j0240_i34_r00"
hash: "4f75b6524b6b"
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
event_id: "orchCVimg_t00_i34_t00_j0240_i34_e01"
evidence: "raw/t00_j0240_i34"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 14cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.1s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), opened, backed up 5cm and came back (5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato sauce is on the table near the center-right, outside the basket, and the gripper is open.
Orchestrator reason: The tomato sauce appears to have been grasped but was released beside the basket; the gripper is now open. Retry the trained tomato-sauce transfer from the current scene with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
