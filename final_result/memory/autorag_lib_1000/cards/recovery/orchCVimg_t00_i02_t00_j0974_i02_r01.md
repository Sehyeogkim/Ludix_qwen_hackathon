---
memory_id: "orchCVimg_t00_i02_t00_j0974_i02_r01"
hash: "2c4c7bd4398b"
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
event_id: "orchCVimg_t00_i02_t00_j0974_i02_e01"
evidence: "raw/t00_j0974_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 18cm right, 24cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the basket is at the right, with a can/carton close to its edge and another small item on the table.
Orchestrator reason: The gripper is open and empty. The tomato sauce appears perched at the basket edge after the previous placement, so I’ll pick it up and lower it carefully into the basket rather than use the placement macro that caused a knock-over.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
move_above("basket_1", height=0.12, from_top=True)
move_to([-0.0072, 0.2642, 0.60], max_steps=60)
open_gripper()
```
