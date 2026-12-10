---
memory_id: "orchCVimg_t00_i15_t00_j0910_i15_r01"
hash: "6066d393c8d5"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla+code_skills"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.0135
event_id: "orchCVimg_t00_i15_t00_j0910_i15_e03"
evidence: "raw/t00_j0910_i15"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 14cm away from the tomato sauce can; nothing was grasped; tomato sauce can 7cm behind, 4cm right, 11cm below of gripper; phase grasp, t=14.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla+code_skills: after the missed grasp (2 failures in a row), closed again but missed, moved 8cm behind, 10cm right, 16cm below toward the tomato sauce can, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can remains upright on the table under the gripper; the basket is to the right, and the gripper appears empty.
Orchestrator reason: The tomato sauce can is still on the table beneath the gripper, and the basket is immediately to its right. Recover with the trained VLA policy rather than another grasp/place macro.
Code tried (did not recover) (vla+code_skills):
```python
open_gripper()
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
