---
memory_id: "orchCVimg_t00_i21_t00_j0023_i21_r01"
hash: "eafe57413ab2"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "drop"
target_object: "tomato_sauce_1"
situation_key: "t00|drop|tomato_sauce_1|below_mid"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0
event_id: "orchCVimg_t00_i21_t00_j0023_i21_e03"
evidence: "raw/t00_j0023_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can slipped out of the closed gripper while carrying and fell 16cm; tomato sauce can 2cm behind, 7cm below of gripper when it fell; phase transport, t=16.9s (object dropped, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after dropping it, closed again but missed, opened, backed up 9cm and came back (3cm ahead, 9cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can is upright on the table near the gripper, which is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can remains upright on the table; the previous grasp attempt was blocked, so retry the trained single-object policy from the current scene.
Code tried (did not recover), already running when the failure happened (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=210)
```
