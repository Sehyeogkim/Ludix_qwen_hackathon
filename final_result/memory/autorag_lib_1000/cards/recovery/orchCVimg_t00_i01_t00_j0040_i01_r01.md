---
memory_id: "orchCVimg_t00_i01_t00_j0040_i01_r01"
hash: "1f75071ebf57"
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
utility: 0.5688
event_id: "orchCVimg_t00_i01_t00_j0040_i01_e03"
evidence: "raw/t00_j0040_i01"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the basket but it did not lift; basket 6cm ahead, 8cm left, 16cm below of gripper; fingers touched it; phase grasp, t=14.1s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), adjusted 1cm below, regrasped and lifted the tomato sauce can, recovered in 5.2s.
Result: recovered in 5.2s.
Orchestrator saw: The gripper is holding the tomato sauce above the table next to the basket; the basket appears empty.
Orchestrator reason: The tomato sauce is visibly held under the gripper and the basket is beside it; use the trained policy to finish placing it in the basket.
Code that worked (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=130)
```
