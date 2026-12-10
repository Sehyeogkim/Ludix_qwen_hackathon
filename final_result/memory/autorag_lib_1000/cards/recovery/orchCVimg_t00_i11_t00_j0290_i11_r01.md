---
memory_id: "orchCVimg_t00_i11_t00_j0290_i11_r01"
hash: "2236afe545e6"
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
event_id: "orchCVimg_t00_i11_t00_j0290_i11_e02"
evidence: "raw/t00_j0290_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 29 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=17.9s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The soup is inside the basket, while the tomato sauce can is on the table just to the right of the basket; the gripper is empty.
Orchestrator reason: The tomato sauce was grasped but ended up outside the basket; the image shows it beside the basket. I’ll pick it up again and release it over the basket interior.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_to([0.0161, 0.2771, 0.72], max_steps=35)
move_to([0.0161, 0.2771, 0.60], max_steps=25)
open_gripper()
```
