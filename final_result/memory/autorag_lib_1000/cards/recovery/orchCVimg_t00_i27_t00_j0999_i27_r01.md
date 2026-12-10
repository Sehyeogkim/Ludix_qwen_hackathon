---
memory_id: "orchCVimg_t00_i27_t00_j0999_i27_r01"
hash: "cb68be72ac94"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.191
event_id: "orchCVimg_t00_i27_t00_j0999_i27_e02"
evidence: "raw/t00_j0999_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 19cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is visibly tipped and the tomato sauce can remains upright nearby; the gripper is empty.
Orchestrator reason: The tomato sauce is still upright near the basket, while the basket appears tipped or disturbed. Carefully re-grasp the sauce and release it over the basket interior rather than using the placement macro that triggered the knock-over.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_above('basket_1', height=0.08, from_top=True)
move_to([0.0041, 0.2866, 0.62], max_steps=35)
open_gripper()
```
