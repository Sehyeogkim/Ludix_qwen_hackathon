---
memory_id: "orchCVimg_t00_i31_t00_j0985_i31_r01"
hash: "1ef3767adbf0"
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
event_id: "orchCVimg_t00_i31_t00_j0985_i31_e03"
evidence: "raw/t00_j0985_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 17cm right, 17cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato sauce carton is still on the table nearby, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce carton remains on the table beside the basket; use the trained policy to retry the placement with the requested recovery method.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
