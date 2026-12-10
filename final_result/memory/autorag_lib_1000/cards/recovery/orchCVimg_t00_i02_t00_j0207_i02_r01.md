---
memory_id: "orchCVimg_t00_i02_t00_j0207_i02_r01"
hash: "ffa06ef089e3"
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
event_id: "orchCVimg_t00_i02_t00_j0207_i02_e01"
evidence: "raw/t00_j0207_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 3cm behind, 19cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty beside the basket; a can is visible at the basket rim, while another small package remains on the table.
Orchestrator reason: The tomato sauce appears perched on or just inside the basket rim; the gripper is open and holding nothing. Recover it and lower it into the basket rather than using the high-release placement macro.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_above('basket', height=0.08, from_top=True)
move_to([-0.0065, 0.2657, 0.59], max_steps=60)
open_gripper()
```
