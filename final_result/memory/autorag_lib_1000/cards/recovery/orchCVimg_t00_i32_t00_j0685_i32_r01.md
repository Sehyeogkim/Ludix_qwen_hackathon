---
memory_id: "orchCVimg_t00_i32_t00_j0685_i32_r01"
hash: "15af5703e3af"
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
event_id: "orchCVimg_t00_i32_t00_j0685_i32_e01"
evidence: "raw/t00_j0685_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 15cm right, 26cm below of gripper; fingers touched it; phase grasp, t=13.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), opened, backed up 5cm and came back (5cm behind, 7cm right, 16cm below net), closed again but missed, adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce is no longer held and its basket check is still false; the previous placement also disturbed the alphabet soup, so retry the tomato-sauce placement directly with the trained policy.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
