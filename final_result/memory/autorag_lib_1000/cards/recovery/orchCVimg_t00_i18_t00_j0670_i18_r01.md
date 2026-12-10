---
memory_id: "orchCVimg_t00_i18_t00_j0670_i18_r01"
hash: "6f7121680cca"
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
event_id: "orchCVimg_t00_i18_t00_j0670_i18_e03"
evidence: "raw/t00_j0670_i18"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 30 degrees without being grasped (moved 2cm ahead, 2cm left, 4cm above) (not a task object); phase approach, t=13.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is holding the alphabet soup; the basket is to the right, and the tomato sauce can is on the table near the center.
Orchestrator reason: The alphabet soup is currently held, so place it in the basket first, then grasp and place the tomato sauce. Avoid the previous VLA policy, which attempted to grasp the orange juice instead.
Code tried (did not recover), already running when the failure happened (code_skills):
```python
place_in("basket_1", height=0.10)
grasp("tomato_sauce_1")
place_in("basket_1", height=0.10)
```
