---
memory_id: "orchCVimg_t00_i30_t00_j0738_i30_r01"
hash: "634cb9252fc0"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "regrasp"
recovered: false
final_success: false
utility: 0.191
event_id: "orchCVimg_t00_i30_t00_j0738_i30_e04"
evidence: "raw/t00_j0738_i30"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 14cm right, 22cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is holding the tomato sauce beside a visibly tilted basket; the alphabet soup appears upright on the table.
Orchestrator reason: The tomato sauce is securely held. The basket is visibly tipped and displaced, so avoid another grasp and release the sauce from safely above its opening.
Code tried (did not recover) (code_skills):
```python
move_above("basket_1", height=0.18, from_top=True, max_steps=80)
open_gripper()
```
