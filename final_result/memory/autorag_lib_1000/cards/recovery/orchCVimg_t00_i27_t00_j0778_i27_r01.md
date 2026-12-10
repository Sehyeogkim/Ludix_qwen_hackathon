---
memory_id: "orchCVimg_t00_i27_t00_j0778_i27_r01"
hash: "75aba3df3628"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "code_skills"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.0921
event_id: "orchCVimg_t00_i27_t00_j0778_i27_e03"
evidence: "raw/t00_j0778_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 36 degrees without being grasped (moved 1cm left, 5cm above) (not a task object); phase transport, t=14.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), closed again but missed, moved 1cm behind, 2cm right, 11cm below toward the basket, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The soup is in the basket; the tomato sauce box remains on the table beside it, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce box is still on the table beside the basket, and the gripper is empty. The VLA attempt used the remaining budget, so try the direct grasp-and-place recovery.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket")
```
