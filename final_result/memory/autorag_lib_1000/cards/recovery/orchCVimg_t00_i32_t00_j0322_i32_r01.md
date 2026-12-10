---
memory_id: "orchCVimg_t00_i32_t00_j0322_i32_r01"
hash: "2ea71129d82a"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|right_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.2301
event_id: "orchCVimg_t00_i32_t00_j0322_i32_e02"
evidence: "raw/t00_j0322_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 19cm right, 17cm below of gripper; fingers touched it; phase grasp, t=13.0s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), adjusted 1cm ahead, 1cm left, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is near the gripper at the basket edge, and the gripper is open.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce appears at the gripper beside the basket after the failed placement, so retry grasping it and release it over the basket interior with extra clearance.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_to([0.0408, 0.2434, 0.77], max_steps=60)
open_gripper()
```
