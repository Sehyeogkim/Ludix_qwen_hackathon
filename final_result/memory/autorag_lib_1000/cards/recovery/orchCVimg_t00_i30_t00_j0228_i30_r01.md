---
memory_id: "orchCVimg_t00_i30_t00_j0228_i30_r01"
hash: "0edadac9b90c"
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
event_id: "orchCVimg_t00_i30_t00_j0228_i30_e05"
evidence: "raw/t00_j0228_i30"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 30 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=14.8s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), adjusted 1cm ahead, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can is visible outside it, and the gripper is empty.
Orchestrator reason: The tomato sauce was grasped but did not register inside the basket; it appears outside the basket in the current view. Retry and release lower over the basket opening.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
move_above("basket", height=0.02, from_top=True)
open_gripper()
```
