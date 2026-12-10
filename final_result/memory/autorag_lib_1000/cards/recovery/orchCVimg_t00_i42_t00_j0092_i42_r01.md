---
memory_id: "orchCVimg_t00_i42_t00_j0092_i42_r01"
hash: "2b212997355f"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "reposition_object"
recovered: true
final_success: false
utility: 0.5102
event_id: "orchCVimg_t00_i42_t00_j0092_i42_e02"
evidence: "raw/t00_j0092_i42"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 4cm right, 15cm below of gripper; fingers touched it; phase grasp, t=13.0s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (2 failures in a row), closed again but missed, pushed the tomato sauce can 3cm ahead, 3cm left, regrasped and lifted the tomato sauce can, recovered in 5.5s.
Result: recovered in 5.5s.
Orchestrator saw: The tomato sauce can is upright on the table near the gripper, and the basket contains the alphabet soup.
Orchestrator reason: The tomato sauce can remains upright on the table beside the gripper; the basket already contains the alphabet soup. The direct grasp was blocked, so retry with the trained single-object placement policy.
Code that worked (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 150)
```
