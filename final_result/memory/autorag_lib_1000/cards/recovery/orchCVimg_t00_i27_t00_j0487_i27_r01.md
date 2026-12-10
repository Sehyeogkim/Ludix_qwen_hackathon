---
memory_id: "orchCVimg_t00_i27_t00_j0487_i27_r01"
hash: "ed66ed521987"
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
event_id: "orchCVimg_t00_i27_t00_j0487_i27_e03"
evidence: "raw/t00_j0487_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 20cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 2cm ahead, 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the basket is at the right, with a small carton on the table in front and another carton near the basket.
Orchestrator reason: The tomato sauce was grasped but placement failed to satisfy the basket check; the gripper is now empty, and the basket is beside the objects. Retry the sauce placement with the trained policy within the remaining step budget.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
