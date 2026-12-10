---
memory_id: "orchCVimg_t00_i01_t00_j0199_i01_r01"
hash: "ebb8137f965f"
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
event_id: "orchCVimg_t00_i01_t00_j0199_i01_e03"
evidence: "raw/t00_j0199_i01"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 12cm right, 18cm below of gripper; fingers touched it; phase grasp, t=13.1s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce carton remains on the table beneath the arm; the basket is tipped over beside it, with the alphabet soup already inside.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce carton is still upright on the table, and the basket is tipped; use the trained single-object policy to place the carton inside.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 145)
```
