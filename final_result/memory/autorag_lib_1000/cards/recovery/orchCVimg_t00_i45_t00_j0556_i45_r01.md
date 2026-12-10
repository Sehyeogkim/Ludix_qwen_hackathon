---
memory_id: "orchCVimg_t00_i45_t00_j0556_i45_r01"
hash: "019b622008c0"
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
event_id: "orchCVimg_t00_i45_t00_j0556_i45_e01"
evidence: "raw/t00_j0556_i45"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 11cm right, 22cm below of gripper; fingers touched it; phase grasp, t=9.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is tilted on the right, the alphabet soup is inside it, and the tomato sauce can remains on the table in front of the gripper.
Orchestrator reason: The alphabet soup is already in the basket. The basket appears tipped near the tomato sauce, so retry the single-object policy for the remaining item.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=180)
```
