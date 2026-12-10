---
memory_id: "orchCVimg_t00_i20_t00_j0989_i20_r02"
hash: "d7ecf3fcaf13"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "butter_1"
situation_key: "collision"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.195
event_id: "orchCVimg_t00_i20_t00_j0989_i20_e03"
evidence: "raw/t00_j0989_i20"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: butter box was pushed 2cm behind, 7cm right by the arm or another object without being grasped (not a task object); phase approach, t=19.6s (collision or push, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can remains beside the basket; the gripper is empty and positioned over the basket area.
Orchestrator reason: The tomato sauce can is still on the table immediately beside the basket, and the gripper is empty. The previous grasp was blocked by basket contact, so use the trained VLA policy as requested rather than another grasp/place macro.
Code tried (did not recover), already running when the failure happened (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 145)
```
