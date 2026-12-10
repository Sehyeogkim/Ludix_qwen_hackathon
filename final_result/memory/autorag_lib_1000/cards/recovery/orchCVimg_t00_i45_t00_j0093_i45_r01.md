---
memory_id: "orchCVimg_t00_i45_t00_j0093_i45_r01"
hash: "cada67c93684"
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
event_id: "orchCVimg_t00_i45_t00_j0093_i45_e01"
evidence: "raw/t00_j0093_i45"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 17cm right, 18cm below of gripper; fingers touched it; phase grasp, t=10.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is on the table just left of the basket; the basket is close enough that a direct grasp approach risks contact.
Orchestrator reason: The tomato sauce is still on the table beside the basket. The previous grasp was blocked by the basket, so approach the sauce from the side opposite the basket and lift it before moving over the basket.
Code tried (did not recover) (code_skills):
```python
open_gripper()
move_to([-0.17, 0.03, 0.66], max_steps=60)
move_to([-0.112, 0.075, 0.55], max_steps=60)
move_to([-0.112, 0.075, 0.515], max_steps=40)
close_gripper()
move_to([-0.112, 0.075, 0.66], max_steps=50)
move_to([0.028, 0.201, 0.76], max_steps=70)
open_gripper()
move_to([0.028, 0.201, 0.70], max_steps=40)
```
