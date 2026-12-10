---
memory_id: "orchCVimg_t00_i24_t00_j0580_i24_r01"
hash: "6890b750b101"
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
event_id: "orchCVimg_t00_i24_t00_j0580_i24_e01"
evidence: "raw/t00_j0580_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 11cm behind, 12cm right, 24cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right, and the small tomato sauce can remains outside it on the table; the gripper is empty.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce can is still outside it on the table; the previous placement did not satisfy the basket check, so place it deeper inside the basket.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
move_above("basket_1", height=0.02, from_top=True)
move_to([0.0248, 0.2828, 0.57])
open_gripper()
```
