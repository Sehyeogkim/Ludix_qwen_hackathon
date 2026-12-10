---
memory_id: "orchCVimg_t00_i02_t00_j0839_i02_r01"
hash: "88239962fe4f"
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
event_id: "orchCVimg_t00_i02_t00_j0839_i02_e01"
evidence: "raw/t00_j0839_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 3cm behind, 19cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), opened, backed up 4cm and came back (4cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the basket is beside the arm, and a can is visible at its rim, so the tomato sauce is not yet confirmed inside.
Orchestrator reason: The gripper is empty and the basket is beside the arm; the tomato sauce appears near/over the basket, but its containment check is still false. Use the trained policy to retry the tomato sauce placement.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
