---
memory_id: "orchCVimg_t00_i34_t00_j0901_i34_r01"
hash: "3c3572ee66d8"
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
event_id: "orchCVimg_t00_i34_t00_j0901_i34_e02"
evidence: "raw/t00_j0901_i34"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 13cm right, 25cm below of gripper; fingers touched it; phase grasp, t=12.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (6 failures in a row), adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty beside the basket; a small tomato-sauce carton appears on the table to the right of the basket, while another can is visible inside it.
Orchestrator reason: The tomato sauce is no longer held and appears outside the basket; the basket is crowded and the previous place_in motion stalled. Retry with the trained single-object policy from the current state.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 120)
```
