---
memory_id: "orchCVimg_t00_i42_t00_j0501_i42_r01"
hash: "d94ec796decd"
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
event_id: "orchCVimg_t00_i42_t00_j0501_i42_e01"
evidence: "raw/t00_j0501_i42"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 12cm behind, 18cm right, 24cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 2cm behind, 2cm right, 2cm below, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the basket is at the right, and the tomato sauce is visible near the center of the table.
Orchestrator reason: The basket is visible at the right, and the tomato sauce appears to be back on the table rather than inside it; the gripper is open and empty. With only 113 steps left, retry the matching single-object trained action.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=108)
```
