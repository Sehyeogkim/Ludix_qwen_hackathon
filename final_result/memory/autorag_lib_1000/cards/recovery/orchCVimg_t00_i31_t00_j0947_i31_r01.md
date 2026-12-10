---
memory_id: "orchCVimg_t00_i31_t00_j0947_i31_r01"
hash: "06967839db91"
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
event_id: "orchCVimg_t00_i31_t00_j0947_i31_e05"
evidence: "raw/t00_j0947_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: gripper closed in mid-air 14cm away from the tomato sauce can; nothing was grasped; tomato sauce can 8cm behind, 2cm right, 12cm below of gripper; phase grasp, t=19.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce carton is tipped on its side in front of the basket; the alphabet soup is already in the basket and the gripper is empty.
Orchestrator reason: The tomato sauce carton is lying on its side in front of the basket, and the gripper is empty. With only 62 steps left, retry the trained single-object policy to attempt the pickup and placement.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=62)
```
