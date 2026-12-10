---
memory_id: "orchCVimg_t00_i17_t00_j0058_i17_r01"
hash: "83ef31daf80d"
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
event_id: "orchCVimg_t00_i17_t00_j0058_i17_e02"
evidence: "raw/t00_j0058_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 18cm right, 27cm below of gripper; fingers touched it; phase grasp, t=13.3s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (6 failures in a row), adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; a small package is on the table near it, and the gripper is open and empty.
Orchestrator reason: The tomato sauce appears to have been released but is not in the basket; the alphabet soup also appears disturbed. Following the recovery instruction, use the trained VLA policy for the current tomato-sauce subtask.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
