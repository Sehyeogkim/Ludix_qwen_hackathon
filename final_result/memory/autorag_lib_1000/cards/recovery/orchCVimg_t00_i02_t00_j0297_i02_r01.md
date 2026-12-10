---
memory_id: "orchCVimg_t00_i02_t00_j0297_i02_r01"
hash: "d87fe2313d6d"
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
event_id: "orchCVimg_t00_i02_t00_j0297_i02_e01"
evidence: "raw/t00_j0297_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 4cm behind, 19cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; a can is at its edge, while the small alphabet-soup box remains on the table in front.
Orchestrator reason: The tomato sauce appears perched at the basket’s edge and the alphabet soup is still outside the basket; the previous placement disturbed the soup. Retry the trained tomato-sauce action from the current scene, with the remaining step budget.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 115)
```
