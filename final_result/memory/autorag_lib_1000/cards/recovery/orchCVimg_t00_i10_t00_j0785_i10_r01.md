---
memory_id: "orchCVimg_t00_i10_t00_j0785_i10_r01"
hash: "7e5a2fdb464f"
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
event_id: "orchCVimg_t00_i10_t00_j0785_i10_e02"
evidence: "raw/t00_j0785_i10"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 11cm right, 20cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains an item; the tomato sauce carton is upright on the table near the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is upright on the table beside it, and the gripper is empty; retry the trained single-object placement policy.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
