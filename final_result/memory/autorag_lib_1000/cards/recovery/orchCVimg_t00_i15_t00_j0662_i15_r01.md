---
memory_id: "orchCVimg_t00_i15_t00_j0662_i15_r01"
hash: "8456ef3c9055"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|behind_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.1553
event_id: "orchCVimg_t00_i15_t00_j0662_i15_e03"
evidence: "raw/t00_j0662_i15"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 6cm behind, 3cm right, 5cm below of gripper; no finger contact; phase grasp, t=14.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), opened, backed up 8cm and came back (2cm ahead, 2cm left, 4cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato-sauce carton is outside it, visible on the table in the wrist view, and the gripper is empty.
Orchestrator reason: The tomato sauce is still outside the basket, and the gripper is empty. The previous placement attempt disturbed the alphabet soup, so use the trained VLA policy for the remaining tomato-sauce subtask.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=120)
```
