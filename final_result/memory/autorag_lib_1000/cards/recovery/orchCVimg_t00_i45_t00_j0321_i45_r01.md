---
memory_id: "orchCVimg_t00_i45_t00_j0321_i45_r01"
hash: "bfe8b71b5f8e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|right_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.2301
event_id: "orchCVimg_t00_i45_t00_j0321_i45_e01"
evidence: "raw/t00_j0321_i45"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 19cm right, 18cm below of gripper; fingers touched it; phase grasp, t=9.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), adjusted 2cm behind, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is upright immediately to the left of the basket; the gripper is empty and close to the basket rim.
Orchestrator reason: The tomato sauce is next to the basket, and the prior grasp collided with the basket. The gripper is empty; approach the can from above and lift it clear before moving over the basket.
Code tried (did not recover) (code_skills):
```python
move_above("tomato_sauce_1", height=0.12)
move_to([-0.118, 0.061, 0.535], max_steps=50)
close_gripper()
if check_grasp("tomato_sauce_1"):
    move_above("basket_1", height=0.14, from_top=True)
    open_gripper()
```
