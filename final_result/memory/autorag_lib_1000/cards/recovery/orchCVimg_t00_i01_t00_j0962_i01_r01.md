---
memory_id: "orchCVimg_t00_i01_t00_j0962_i01_r01"
hash: "d1ec3595b26e"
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
event_id: "orchCVimg_t00_i01_t00_j0962_i01_e06"
evidence: "raw/t00_j0962_i01"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: gripper closed in mid-air 13cm away from the tomato sauce can; nothing was grasped; tomato sauce can 9cm left, 10cm below of gripper; phase grasp, t=21.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp, closed again but missed, opened, backed up 8cm and came back (1cm ahead, 1cm right, 8cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains an item; the blue-and-yellow soup can is still on the table, and the gripper is empty.
Orchestrator reason: The tomato sauce is already in the basket. The alphabet soup can remains on the table; the previous policy targeted the tomato sauce instead, so retry the trained soup instruction with the remaining steps.
Code tried (did not recover) (vla):
```python
vla('pick up the alphabet soup and place it in the basket', 78)
```
