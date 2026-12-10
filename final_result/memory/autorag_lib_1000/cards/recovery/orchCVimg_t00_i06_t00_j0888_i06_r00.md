---
memory_id: "orchCVimg_t00_i06_t00_j0888_i06_r00"
hash: "3a7aa5a6f260"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "butter_1"
situation_key: "grasp_miss"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.1285
event_id: "orchCVimg_t00_i06_t00_j0888_i06_e02"
evidence: "raw/t00_j0888_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 13cm away from the butter box; nothing was grasped; butter box 2cm ahead, 2cm right, 13cm below of gripper; phase grasp, t=19.9s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce packet remains on the table in front of the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce packet is still on the table beside the basket; the gripper is empty, and only 59 steps remain, so retry the trained single-object action for the remaining budget.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 59)
```
