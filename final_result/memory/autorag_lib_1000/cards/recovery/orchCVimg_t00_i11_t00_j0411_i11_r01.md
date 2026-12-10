---
memory_id: "orchCVimg_t00_i11_t00_j0411_i11_r01"
hash: "89c0f5a59e62"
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
event_id: "orchCVimg_t00_i11_t00_j0411_i11_e01"
evidence: "raw/t00_j0411_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 23cm right, 20cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce is still upright on the table, but the basket is tipped close behind it and the grasp macro collided with both. Try a controlled approach from the open front side, then place it in the basket.
Code tried (did not recover) (code_skills):
```python
open_gripper()
move_to([-0.1105, -0.055, 0.63], max_steps=35)
move_to([-0.1105, 0.0288, 0.59], max_steps=30)
move_to([-0.1105, 0.0288, 0.535], max_steps=25)
close_gripper()
if check_grasp("tomato_sauce_1"):
    move_to([-0.08, 0.02, 0.68], max_steps=25)
    place_in("basket_1", height=0.10)
```
