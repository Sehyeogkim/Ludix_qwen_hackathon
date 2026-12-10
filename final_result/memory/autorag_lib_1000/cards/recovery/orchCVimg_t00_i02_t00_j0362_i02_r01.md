---
memory_id: "orchCVimg_t00_i02_t00_j0362_i02_r01"
hash: "4738934fad56"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i02_t00_j0362_i02_e01"
evidence: "raw/t00_j0362_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 3cm behind, 19cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (6 failures in a row), closed again but missed, moved 4cm right, 4cm below toward the tomato sauce can, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty above the basket; a small can lies on the table nearby, and the basket contains other items.
Orchestrator reason: The gripper is empty. The basket contains items, but neither required object currently passes its containment check; use the trained single-object policy for the tomato sauce with the remaining steps.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=115)
```
