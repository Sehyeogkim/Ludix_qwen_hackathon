---
memory_id: "orchCVimg_t00_i11_t00_j0571_i11_r01"
hash: "3d4f10068309"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.0921
event_id: "orchCVimg_t00_i11_t00_j0571_i11_e01"
evidence: "raw/t00_j0571_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 29 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=12.8s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is closed and the soup is reported held; the basket is on the right, and the tomato sauce can is upright on the table.
Orchestrator reason: The simulator reports the alphabet soup is currently held despite the grasp-miss event; the images show the basket to the right and the tomato sauce can upright on the table. Place the held soup first, then grasp and place the tomato sauce.
Code tried (did not recover), already running when the failure happened (code_skills):
```python
place_in("basket_1")
grasp("tomato_sauce_1")
place_in("basket_1")
```
