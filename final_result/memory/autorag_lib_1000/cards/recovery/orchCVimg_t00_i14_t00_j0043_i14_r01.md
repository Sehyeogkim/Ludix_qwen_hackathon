---
memory_id: "orchCVimg_t00_i14_t00_j0043_i14_r01"
hash: "3166c88417d1"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|behind_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.2441
event_id: "orchCVimg_t00_i14_t00_j0043_i14_e02"
evidence: "raw/t00_j0043_i14"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed to 5.1cm at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 4cm right, 2cm below of gripper; no finger contact; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce carton appears outside it, near the foreground.
Orchestrator reason: The tomato sauce was grasped but the previous placement missed the basket; it appears outside the basket in the current view. Regrasp it and release directly over the basket interior at a low height.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
move_to([0.0285, 0.2724, 0.67], max_steps=45)
move_to([0.0285, 0.2724, 0.61], max_steps=35)
open_gripper()
```
