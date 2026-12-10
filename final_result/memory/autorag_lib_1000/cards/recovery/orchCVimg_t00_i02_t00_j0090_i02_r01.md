---
memory_id: "orchCVimg_t00_i02_t00_j0090_i02_r01"
hash: "6a9a3b1bf5ab"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.191
event_id: "orchCVimg_t00_i02_t00_j0090_i02_e01"
evidence: "raw/t00_j0090_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 4cm behind, 19cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.7s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right side of the scene; the tomato sauce can is beside/over its rim, and the gripper is empty.
Orchestrator reason: The gripper is open and empty; the tomato sauce appears near the basket, but neither item is confirmed inside. Avoid the placement macro that caused a knock-over: grasp the tomato sauce, move over the basket interior, and release just below its rim.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_to([-0.0066, 0.2654, 0.61], max_steps=40)
open_gripper()
```
