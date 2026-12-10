---
memory_id: "orchCVimg_t00_i02_t00_j0508_i02_r01"
hash: "3ceaccc63adb"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.191
event_id: "orchCVimg_t00_i02_t00_j0508_i02_e02"
evidence: "raw/t00_j0508_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 4cm behind, 19cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; a can-like object is at its rim, while the gripper is empty and the small soup package remains on the table.
Orchestrator reason: The gripper is open and empty. The tomato sauce appears perched at the basket edge rather than inside; the alphabet soup also appears disturbed. With limited steps remaining, move the tomato sauce into the basket interior and release below the rim.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
move_to([-0.0065, 0.2655, 0.59], max_steps=45)
open_gripper()
```
