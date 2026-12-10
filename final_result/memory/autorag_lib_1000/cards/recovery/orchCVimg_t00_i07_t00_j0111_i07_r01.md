---
memory_id: "orchCVimg_t00_i07_t00_j0111_i07_r01"
hash: "5ce7d8a24398"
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
event_id: "orchCVimg_t00_i07_t00_j0111_i07_e01"
evidence: "raw/t00_j0111_i07"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 6cm behind, 18cm right, 22cm below of gripper; fingers touched it; phase grasp, t=13.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), adjusted 1cm right, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: Alphabet soup appears inside the tipped basket; tomato sauce remains on the tabletop just in front of it, with the gripper empty.
Orchestrator reason: The tomato sauce is still on the table, immediately in front of the displaced basket. The grasp macro collided with the basket, so approach the sauce from the side away from it and place it in the basket.
Code tried (did not recover) (code_skills):
```python
move_to([-0.084, 0.025, 0.56], max_steps=40)
open_gripper()
move_to([-0.084, 0.025, 0.49], max_steps=40)
close_gripper()
if check_grasp('tomato sauce'):
    move_to([-0.05, 0.12, 0.62], max_steps=35)
    place_in('basket')
```
