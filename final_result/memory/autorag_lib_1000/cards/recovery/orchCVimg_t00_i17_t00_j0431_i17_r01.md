---
memory_id: "orchCVimg_t00_i17_t00_j0431_i17_r01"
hash: "e1491d86d2e3"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i17_t00_j0431_i17_e02"
evidence: "raw/t00_j0431_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 12cm behind, 19cm right, 25cm below of gripper; fingers touched it; phase grasp, t=14.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 2cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the tomato sauce carton is on the table near the basket, and the basket is to the right.
Orchestrator reason: The gripper is empty and the tomato sauce is still outside the basket; the previous placement disturbed the alphabet soup. Use the trained policy for the tomato sauce as requested, with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 90)
```
