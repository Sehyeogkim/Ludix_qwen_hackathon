---
memory_id: "orchCVimg_t00_i26_t00_j0845_i26_r00"
hash: "e83795329c3e"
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
event_id: "orchCVimg_t00_i26_t00_j0845_i26_e01"
evidence: "raw/t00_j0845_i26"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 15cm right, 21cm below of gripper; fingers touched it; phase grasp, t=13.3s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), opened, backed up 5cm and came back (5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; a small package is on the table in front of it, and a can/package is visible near the basket.
Orchestrator reason: The tomato sauce was grasped but the basket placement disturbed the alphabet soup, and neither object currently satisfies its containment check. Retry the tomato placement with the trained single-object policy, which has the remaining budget.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=110)
```
