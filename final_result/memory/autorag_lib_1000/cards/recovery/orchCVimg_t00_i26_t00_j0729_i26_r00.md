---
memory_id: "orchCVimg_t00_i26_t00_j0729_i26_r00"
hash: "210a4ecd7ce3"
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
event_id: "orchCVimg_t00_i26_t00_j0729_i26_e01"
evidence: "raw/t00_j0729_i26"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 17cm right, 21cm below of gripper; fingers touched it; phase grasp, t=12.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the tomato sauce can is upright at the basket edge, and the alphabet soup packet is still outside the basket.
Orchestrator reason: The tomato sauce can appears perched at the basket edge after the prior placement, while the gripper is open and empty. Regrasp it and place it more centrally in the basket.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket", 0.10)
```
