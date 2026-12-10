---
memory_id: "orchCVimg_t00_i38_t00_j0699_i38_r00"
hash: "ba7d9bf72757"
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
event_id: "orchCVimg_t00_i38_t00_j0699_i38_e00"
evidence: "raw/t00_j0699_i38"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 6cm behind, 11cm right, 18cm below of gripper; fingers touched it; phase grasp, t=9.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (4 failures in a row), pushed the tomato sauce can 3cm behind, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is already inside the basket. The tomato sauce can is on the table just to the basket’s left, and the gripper is empty.
Orchestrator reason: The tomato sauce remains on the table immediately beside the basket; the prior grasp was blocked by basket contact. Approach the can from the side away from the basket, then place it inside.
Code tried (did not recover) (code_skills):
```python
move_above("tomato sauce", height=0.08, offset=[-0.045, 0, 0])
move_to([-0.1122, 0.0446, 0.535])
close_gripper()
if check_grasp("tomato sauce"):
    place_in("basket", height=0.12)
```
