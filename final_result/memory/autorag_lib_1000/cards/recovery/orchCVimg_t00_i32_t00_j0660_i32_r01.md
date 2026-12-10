---
memory_id: "orchCVimg_t00_i32_t00_j0660_i32_r01"
hash: "c701ba3e9570"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "code_skills"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0921
event_id: "orchCVimg_t00_i32_t00_j0660_i32_e03"
evidence: "raw/t00_j0660_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was pushed 11cm left by the arm or another object without being grasped (not a task object); phase transport, t=8.7s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), closed again but missed, opened, backed up 6cm and came back (8cm behind, 9cm right, 6cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can remains upright near the center of the table; the gripper is empty and hovering above it, with the basket to the right.
Orchestrator reason: The tomato sauce is still on the table and the gripper is empty. The previous grasp was blocked while the arm was over the can, so first lift clear, then retry and place it in the basket.
Code tried (did not recover) (code_skills):
```python
move_to([-0.0668, 0.0548, 0.70], max_steps=35)
grasp("tomato sauce")
place_in("basket", height=0.10)
```
