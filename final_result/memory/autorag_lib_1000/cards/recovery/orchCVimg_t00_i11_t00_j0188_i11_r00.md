---
memory_id: "orchCVimg_t00_i11_t00_j0188_i11_r00"
hash: "55a12212311e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|right_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.1948
event_id: "orchCVimg_t00_i11_t00_j0188_i11_e01"
evidence: "raw/t00_j0188_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 22cm right, 20cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can remains upright on the table immediately left of it, with the arm and basket close by.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can is upright on the table just left of the basket; the previous grasp attempt was blocked, so retry the trained single-object policy from the current scene.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 140)
```
