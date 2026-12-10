---
memory_id: "orchCVimg_t00_i24_t00_j0539_i24_r01"
hash: "778fcd34f54b"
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
event_id: "orchCVimg_t00_i24_t00_j0539_i24_e03"
evidence: "raw/t00_j0539_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 11cm behind, 22cm right, 20cm below of gripper; fingers touched it; phase grasp, t=13.3s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (4 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is open; the tomato sauce is on the table near the basket, whose rim is visible at the right.
Orchestrator reason: The tomato sauce is back on the table beside the basket, and the gripper is empty. The previous placement appears to have contacted the basket rim, so I’ll grasp it again and release over the basket’s interior.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_to([0.0253, 0.2896, 0.74], max_steps=30)
move_to([0.0253, 0.2896, 0.60], max_steps=30)
open_gripper()
```
