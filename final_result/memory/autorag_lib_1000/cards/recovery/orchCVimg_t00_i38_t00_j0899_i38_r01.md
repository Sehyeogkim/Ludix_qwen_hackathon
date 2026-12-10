---
memory_id: "orchCVimg_t00_i38_t00_j0899_i38_r01"
hash: "22616960a025"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i38_t00_j0899_i38_e01"
evidence: "raw/t00_j0899_i38"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 14cm right, 21cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (2 failures in a row), adjusted 3cm ahead, 4cm right, 2cm below, closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The soup can is inside the basket; the basket is tipped toward the tomato sauce, with the gripper beside it.
Orchestrator reason: The alphabet soup is already in the basket. The basket is tilted close to the tomato sauce, and the prior grasp was blocked by basket contact; retry the trained placement policy from the current scene.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 130)
```
