---
memory_id: "orchCVimg_t00_i07_t00_j0295_i07_r01"
hash: "6cc81520a463"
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
event_id: "orchCVimg_t00_i07_t00_j0295_i07_e02"
evidence: "raw/t00_j0295_i07"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 5cm behind, 7cm below of gripper; fingers touched it; phase grasp, t=14.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can remains upright on the table near the basket; the gripper is above it and appears empty.
Orchestrator reason: The tomato sauce can is still on the table beneath the gripper; the previous VLA attempt closed without lifting it. Use the calibrated grasp and basket-placement macros instead.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1")
```
