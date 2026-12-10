---
memory_id: "orchCVimg_t00_i32_t00_j0107_i32_r01"
hash: "ae5543156f35"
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
event_id: "orchCVimg_t00_i32_t00_j0107_i32_e01"
evidence: "raw/t00_j0107_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 16cm right, 24cm below of gripper; fingers touched it; phase grasp, t=13.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), opened, backed up 4cm and came back (3cm ahead, 4cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce is no longer held and appears at the basket’s edge rather than inside; use the trained VLA instruction to retry placement from the current scene.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 120)
```
