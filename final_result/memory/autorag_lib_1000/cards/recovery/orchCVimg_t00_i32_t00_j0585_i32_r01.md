---
memory_id: "orchCVimg_t00_i32_t00_j0585_i32_r01"
hash: "2d304b861641"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.191
event_id: "orchCVimg_t00_i32_t00_j0585_i32_e04"
evidence: "raw/t00_j0585_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 14cm right, 22cm below of gripper; fingers touched it; phase grasp, t=13.0s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), opened, backed up 6cm and came back (4cm behind, 2cm right, 6cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is next to the basket, which is tilted and very close to it; the gripper is empty.
Orchestrator reason: The tomato sauce is still on the table beside the basket; the previous grasp was blocked by contact with the basket. Approach the sauce from the side away from the basket and place it inside.
Code tried (did not recover) (code_skills):
```python
move_above("tomato_sauce_1", height=0.10, offset=[-0.04, -0.04, 0])
move_to([-0.0739, 0.0644, 0.56])
close_gripper()
if check_grasp("tomato_sauce_1"):
    move_above("basket_1", height=0.10, from_top=True)
    open_gripper()
```
