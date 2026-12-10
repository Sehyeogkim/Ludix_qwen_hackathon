---
memory_id: "orchCVimg_t00_i39_t00_j0692_i39_r01"
hash: "5e86ae238fc1"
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
event_id: "orchCVimg_t00_i39_t00_j0692_i39_e03"
evidence: "raw/t00_j0692_i39"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 24 degrees without being grasped (moved 3cm ahead, 4cm left, 3cm above) (not a task object); phase approach, t=13.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is holding the alphabet soup above the table; the basket is to the right, and the tomato sauce can is upright near the center.
Orchestrator reason: The alphabet soup is securely held and the basket is clear. Place it in the basket, then grasp the tomato sauce directly; the previous policy attempted to grasp the wrong item and knocked over the milk.
Code tried (did not recover), already running when the failure happened (code_skills):
```python
place_in("basket", height=0.10)
grasp("tomato sauce")
place_in("basket", height=0.10)
```
