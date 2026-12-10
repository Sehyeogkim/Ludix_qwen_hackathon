---
memory_id: "orchCVimg_t00_i16_t00_j0407_i16_r00"
hash: "a027d6266c8e"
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
event_id: "orchCVimg_t00_i16_t00_j0407_i16_e02"
evidence: "raw/t00_j0407_i16"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 35 degrees without being grasped (moved 2cm ahead, 2cm left, 5cm above) (not a task object); phase approach, t=18.3s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce carton is lying just outside the basket, and the gripper is open.
Orchestrator reason: The tomato sauce was grasped but missed the basket on release; it appears just outside the basket. Re-grasp it and lower it over the basket interior before releasing.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_to([0.019, 0.283, 0.59], max_steps=60)
open_gripper()
```
