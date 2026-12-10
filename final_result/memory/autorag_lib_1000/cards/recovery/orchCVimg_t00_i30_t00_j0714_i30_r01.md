---
memory_id: "orchCVimg_t00_i30_t00_j0714_i30_r01"
hash: "2b9bc56ef92a"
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
event_id: "orchCVimg_t00_i30_t00_j0714_i30_e04"
evidence: "raw/t00_j0714_i30"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 30 degrees without being grasped (moved 2cm ahead, 2cm left, 4cm above) (not a task object); phase approach, t=14.7s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), adjusted 2cm ahead, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket opening is to the right of the arm; the tomato sauce is lying on the table in front of it, and the alphabet soup is already in the basket.
Orchestrator reason: The tomato sauce was grasped but released outside the basket. The soup is already in the basket; the sauce appears on the table, so I’ll pick it up and lower it into the basket opening before releasing.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
move_to([0.0304, 0.2853, 0.60], max_steps=80)
open_gripper()
```
