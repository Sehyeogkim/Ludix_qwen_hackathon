---
memory_id: "orchCVimg_t00_i11_t00_j0467_i11_r00"
hash: "1da6614707f4"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|right_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.1948
event_id: "orchCVimg_t00_i11_t00_j0467_i11_e01"
evidence: "raw/t00_j0467_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 22cm right, 20cm below of gripper; fingers touched it; phase grasp, t=12.7s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce carton remains on the table, and the basket appears upright; retry the trained single-object policy for the remaining item.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 155)
```
