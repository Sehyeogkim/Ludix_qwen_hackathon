---
memory_id: "orchCVimg_t00_i21_t00_j0499_i21_r00"
hash: "37b3de59a1b5"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.1981
event_id: "orchCVimg_t00_i21_t00_j0499_i21_e03"
evidence: "raw/t00_j0499_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed to 6.3cm at the tomato sauce can but it did not lift; tomato sauce can 2cm below of gripper; fingers touched it; phase grasp, t=20.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce can remains on the table near the gripper and looks tilted.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can is still on the table and appears tilted after the failed grasp; reposition above it and retry, then place it in the basket.
Code tried (did not recover), already running when the failure happened (code_skills):
```python
move_above("tomato sauce", height=0.14, from_top=True)
grasp("tomato sauce")
place_in("basket", height=0.10)
```
