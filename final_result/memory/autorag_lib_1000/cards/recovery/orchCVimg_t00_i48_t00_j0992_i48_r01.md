---
memory_id: "orchCVimg_t00_i48_t00_j0992_i48_r01"
hash: "f22f76483352"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i48_t00_j0992_i48_e03"
evidence: "raw/t00_j0992_i48"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 10cm right, 25cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), opened, backed up 6cm and came back (2cm ahead, 9cm right, 3cm below net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right, the alphabet soup is inside, and the small tomato-sauce carton is on the table near the center; the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce appears to have been released outside the basket after the collision; the gripper is open and empty, so use the trained VLA policy to recover and place it.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 120)
```
