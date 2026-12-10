---
memory_id: "orchCVimg_t00_i02_t00_j0584_i02_r01"
hash: "98ea96755fe1"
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
event_id: "orchCVimg_t00_i02_t00_j0584_i02_e01"
evidence: "raw/t00_j0584_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 4cm behind, 19cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), moved 1cm ahead, 8cm right, 3cm below toward the tomato sauce can, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; a small orange tomato-sauce carton remains on the table, while the basket contents look disturbed.
Orchestrator reason: The prior placement knocked over the alphabet soup, and neither object currently satisfies its basket check. The tomato sauce appears near the basket in the current view; retry its placement with the trained single-object policy and remaining steps.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 115)
```
