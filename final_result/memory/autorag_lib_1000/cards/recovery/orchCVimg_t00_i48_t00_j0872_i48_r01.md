---
memory_id: "orchCVimg_t00_i48_t00_j0872_i48_r01"
hash: "9ca8edf79096"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: true
utility: 0.191
event_id: "orchCVimg_t00_i48_t00_j0872_i48_e03"
evidence: "raw/t00_j0872_i48"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 10cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.0s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right of the view, and the tomato-sauce carton is outside it; the gripper is empty.
Orchestrator reason: Tomato sauce is no longer held and appears outside the basket after the prior placement collision. The alphabet soup is already in the basket; recover the sauce and lower it over the basket opening before releasing.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_to([0.0375, 0.2943, 0.665], max_steps=60)
open_gripper()
```
