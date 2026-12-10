---
memory_id: "orchCVimg_t00_i11_t00_j0664_i11_r01"
hash: "4916c7c9a004"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|right_far"
method: "vla"
motion: "reapproach"
recovered: true
final_success: false
utility: 0.5643
event_id: "orchCVimg_t00_i11_t00_j0664_i11_e01"
evidence: "raw/t00_j0664_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 21cm right, 18cm below of gripper; fingers touched it; phase grasp, t=12.8s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (2 failures in a row), adjusted 2cm left, regrasped and lifted the tomato sauce can, recovered in 6.1s.
Result: recovered in 6.1s.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can remains upright on the table beside the basket, with the gripper empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can is upright and still on the table; the previous grasp attempt was blocked, so retry the trained single-object placement policy from the current position.
Code that worked (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=150)
```
