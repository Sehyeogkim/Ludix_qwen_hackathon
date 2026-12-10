---
memory_id: "orchCVimg_t00_i02_t00_j0614_i02_r01"
hash: "14ce471635c7"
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
event_id: "orchCVimg_t00_i02_t00_j0614_i02_e01"
evidence: "raw/t00_j0614_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 3cm behind, 20cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the basket is at the right, and the tomato sauce appears at or just above its rim rather than securely inside.
Orchestrator reason: The previous placement appears to have left the tomato sauce perched at the basket rim rather than inside; the gripper is open and empty. Retry the tomato-sauce placement, aiming for the basket interior.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.04)
```
