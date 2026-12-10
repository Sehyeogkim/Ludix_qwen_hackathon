---
memory_id: "orchCVimg_t00_i26_t00_j0343_i26_r01"
hash: "0a397c103166"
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
event_id: "orchCVimg_t00_i26_t00_j0343_i26_e02"
evidence: "raw/t00_j0343_i26"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 35 degrees without being grasped (moved 1cm left, 5cm above) (not a task object); phase approach, t=15.8s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty above the cans; the alphabet soup and tomato sauce remain on the table beside the basket.
Orchestrator reason: The prior policy missed the alphabet soup grasp. The gripper is empty, and both cans are still on the table; retry with the grasp macro, then place each item in the basket.
Code tried (did not recover), already running when the failure happened (code_skills):
```python
grasp("alphabet_soup_1")
place_in("basket_1")
grasp("tomato_sauce_1")
place_in("basket_1")
```
