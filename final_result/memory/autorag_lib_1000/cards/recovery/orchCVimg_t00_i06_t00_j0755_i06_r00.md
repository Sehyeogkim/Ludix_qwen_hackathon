---
memory_id: "orchCVimg_t00_i06_t00_j0755_i06_r00"
hash: "2ebeb834c8f9"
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
event_id: "orchCVimg_t00_i06_t00_j0755_i06_e02"
evidence: "raw/t00_j0755_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 31 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=18.3s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; the tomato sauce is no longer held, and the previous placement did not satisfy the basket check.
Orchestrator reason: The tomato sauce was grasped but was not left inside the basket; retry and release it lower over the basket interior.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_to([0.009, 0.291, 0.59], max_steps=40)
open_gripper()
```
