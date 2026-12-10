---
memory_id: "orchCVimg_t00_i24_t00_j0752_i24_r01"
hash: "ce1abe00f351"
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
event_id: "orchCVimg_t00_i24_t00_j0752_i24_e02"
evidence: "raw/t00_j0752_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 11cm behind, 13cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 1cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: Tomato sauce is upright on the table just left of the basket; basket already contains the alphabet soup, and the gripper is empty.
Orchestrator reason: The tomato sauce is still upright on the table beside the basket, and the gripper is empty. Use the trained visual policy to pick it up and place it in the basket; only 115 steps remain.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=110)
```
