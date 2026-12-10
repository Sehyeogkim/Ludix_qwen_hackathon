---
memory_id: "orchCVimg_t00_i41_t00_j0396_i41_r01"
hash: "474858ce2b53"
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
event_id: "orchCVimg_t00_i41_t00_j0396_i41_e02"
evidence: "raw/t00_j0396_i41"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 14cm right, 22cm below of gripper; fingers touched it; phase grasp, t=15.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce remains on the table just to the left of the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce is still on the table beside the basket; the grasp macro was blocked by contact with the basket and soup, so approach the tomato from above and place it directly.
Code tried (did not recover) (code_skills):
```python
move_to([-0.085, 0.049, 0.64], max_steps=30)
move_to([-0.085, 0.049, 0.51], max_steps=30)
close_gripper()
if check_grasp('tomato_sauce_1'):
    move_above('basket_1', height=0.12, from_top=True, max_steps=35)
    open_gripper()
```
