---
memory_id: "orchCVimg_t00_i08_t00_j0464_i08_r01"
hash: "f4c9c9cf4e51"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.3381
event_id: "orchCVimg_t00_i08_t00_j0464_i08_e03"
evidence: "raw/t00_j0464_i08"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 18cm away from the alphabet soup can; nothing was grasped; alphabet soup can 5cm ahead, 7cm left, 16cm below of gripper; phase grasp, t=13.2s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (2 failures in a row), pushed the alphabet soup can 3cm behind, 4cm left, 4cm below, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can remains on the table left of the basket; the gripper is empty, and the basket is immediately to the right.
Orchestrator reason: The tomato sauce is still on the table, and the basket is close enough that the grasp macro’s approach collided with it. Approach the can from above with a direct path, grasp it, and place it in the basket.
Code tried (did not recover) (code_skills):
```python
move_to([-0.1208, 0.0475, 0.62], max_steps=45)
move_to([-0.1208, 0.0475, 0.49], max_steps=45)
close_gripper()
if check_grasp('tomato_sauce_1'):
    place_in('basket_1', height=0.10)
else:
    print('Tomato sauce grasp not confirmed')
```
