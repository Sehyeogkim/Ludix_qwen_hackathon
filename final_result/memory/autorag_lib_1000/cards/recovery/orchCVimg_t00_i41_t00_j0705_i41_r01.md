---
memory_id: "orchCVimg_t00_i41_t00_j0705_i41_r01"
hash: "0a39b7d41ec9"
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
event_id: "orchCVimg_t00_i41_t00_j0705_i41_e02"
evidence: "raw/t00_j0705_i41"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 15cm right, 21cm below of gripper; fingers touched it; phase grasp, t=14.1s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is on the table just left of the basket; the robot and basket are close, so the approach should avoid the basket.
Orchestrator reason: The tomato sauce is still on the table beside the basket; the previous grasp collided with the basket. Approach the can from the side away from the basket, then place it inside.
Code tried (did not recover) (code_skills):
```python
open_gripper()
move_to([-0.095, 0.086, 0.61], max_steps=35)
move_to([-0.095, 0.086, 0.52], max_steps=35)
close_gripper()
move_to([-0.095, 0.086, 0.64], max_steps=30)
move_above("basket", height=0.10, from_top=True, max_steps=35)
open_gripper()
```
