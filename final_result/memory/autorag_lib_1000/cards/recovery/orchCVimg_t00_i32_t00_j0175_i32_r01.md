---
memory_id: "orchCVimg_t00_i32_t00_j0175_i32_r01"
hash: "4e1152d7ad71"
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
event_id: "orchCVimg_t00_i32_t00_j0175_i32_e03"
evidence: "raw/t00_j0175_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 14cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), opened, backed up 4cm and came back (4cm ahead, 4cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato sauce appears near its edge, not clearly inside.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce appears beside or at the edge of the basket rather than inside it, so retry the trained single-object placement.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=100)
```
