---
memory_id: "orchCVimg_t00_i14_t00_j0970_i14_r01"
hash: "a237f4a1cd02"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|behind_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.7171
event_id: "orchCVimg_t00_i14_t00_j0970_i14_e02"
evidence: "raw/t00_j0970_i14"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 13cm away from the tomato sauce can; nothing was grasped; tomato sauce can 10cm behind, 5cm right, 6cm below of gripper; phase grasp, t=12.4s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, adjusted 2cm right, 9cm below, closed again but missed, moved 12cm behind, 11cm right, 15cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.4s.
Result: recovered in 5.4s.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce carton remains on the table near the center, and the gripper is empty.
Orchestrator reason: The previous VLA attempt went toward the butter and missed. The tomato sauce is still on the table, the basket already contains the alphabet soup, and the gripper is empty; use the explicit object-grasp and basket-placement macros.
Code that worked (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.10)
```
