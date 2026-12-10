---
memory_id: "orchCVimg_t00_i01_t00_j0944_i01_r01"
hash: "3872fda5e117"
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
event_id: "orchCVimg_t00_i01_t00_j0944_i01_e03"
evidence: "raw/t00_j0944_i01"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 15cm right, 14cm below of gripper; fingers touched it; phase grasp, t=13.1s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce is lying on the table just left of the basket; the basket contains the alphabet soup, and the gripper is empty.
Orchestrator reason: The tomato sauce is on the table outside the basket and the gripper is empty. Recover it, then place it over the basket interior to avoid catching the rim.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_above('basket', height=0.16, from_top=True)
move_to([0.0515, 0.27, 0.72], max_steps=60)
open_gripper()
```
