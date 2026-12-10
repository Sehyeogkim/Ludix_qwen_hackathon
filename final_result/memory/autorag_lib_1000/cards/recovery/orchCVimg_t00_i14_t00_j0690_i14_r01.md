---
memory_id: "orchCVimg_t00_i14_t00_j0690_i14_r01"
hash: "02bbd06124aa"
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
event_id: "orchCVimg_t00_i14_t00_j0690_i14_e03"
evidence: "raw/t00_j0690_i14"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 34 degrees without being grasped (moved 2cm ahead, 2cm left, 4cm above) (not a task object); phase approach, t=18.5s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty above the table; the soup can and tomato sauce carton are still on the table, and the basket is beside them.
Orchestrator reason: The gripper is empty and neither item is in the basket. The items remain upright; switch to direct object-specific grasps and basket placement rather than the VLA sequence that missed both grasps.
Code tried (did not recover), already running when the failure happened (code_skills):
```python
grasp("alphabet_soup_1")
place_in("basket_1", height=0.10)
grasp("tomato_sauce_1")
place_in("basket_1", height=0.10)
```
