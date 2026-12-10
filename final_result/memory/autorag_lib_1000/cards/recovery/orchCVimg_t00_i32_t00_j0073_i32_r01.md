---
memory_id: "orchCVimg_t00_i32_t00_j0073_i32_r01"
hash: "490c1c37d428"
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
event_id: "orchCVimg_t00_i32_t00_j0073_i32_e03"
evidence: "raw/t00_j0073_i32"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 13cm right, 20cm below of gripper; fingers touched it; phase grasp, t=13.1s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce can remains upright on the table, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can is still upright on the table beside the milk, and the gripper is empty; retry with a direct grasp and placement.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.10)
```
