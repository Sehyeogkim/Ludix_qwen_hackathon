---
memory_id: "orchCVimg_t00_i11_t00_j0601_i11_r01"
hash: "af17bf886542"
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
event_id: "orchCVimg_t00_i11_t00_j0601_i11_e01"
evidence: "raw/t00_j0601_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 18cm right, 21cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is already in the basket. The tomato sauce can remains upright on the table next to the basket, which is close enough to obstruct a direct grasp approach.
Orchestrator reason: The tomato sauce is still on the table beside the basket, and the previous grasp approach collided with the basket. Move the gripper to a clear position above the sauce before retrying the grasp and placement.
Code tried (did not recover) (code_skills):
```python
move_above("tomato_sauce_1", height=0.15, offset=[0, -0.08, 0])
grasp("tomato_sauce_1")
place_in("basket_1")
```
