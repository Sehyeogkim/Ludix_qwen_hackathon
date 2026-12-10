---
memory_id: "orchCVimg_t00_i27_t00_j0833_i27_r01"
hash: "f96d6b8ddfe7"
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
event_id: "orchCVimg_t00_i27_t00_j0833_i27_e03"
evidence: "raw/t00_j0833_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 18cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 2cm ahead, 4cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce appears perched at the basket opening, while the alphabet soup looks tipped near or inside the basket; with little time left, retry the trained tomato-sauce placement policy.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
