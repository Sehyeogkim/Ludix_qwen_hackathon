---
memory_id: "orchCVimg_t00_i09_t00_j0219_i09_r01"
hash: "0ecc445ae954"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|behind_far"
method: "vla"
motion: "regrasp"
recovered: false
final_success: false
utility: 0.1553
event_id: "orchCVimg_t00_i09_t00_j0219_i09_e04"
evidence: "raw/t00_j0219_i09"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 5cm below of gripper; no finger contact; phase grasp, t=14.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is already in the basket. The tomato sauce packet remains on the table near the basket, and the gripper is empty.
Orchestrator reason: The tomato sauce is still on the table just in front of the basket; the previous grasp attempt was blocked, so use the trained VLA policy as requested.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 120)
```
