---
memory_id: "orchCVimg_t00_i20_t00_j0905_i20_r00"
hash: "5486b6d13c12"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: false
utility: 0.7116
event_id: "orchCVimg_t00_i20_t00_j0905_i20_e00"
evidence: "raw/t00_j0905_i20"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 19cm away from the milk carton; nothing was grasped; milk carton 9cm ahead, 5cm right, 15cm below of gripper; phase grasp, t=2.9s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 7cm behind, 25cm right, 18cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 5.3s.
Result: recovered in 5.3s.
Orchestrator saw: The gripper is empty above the table; the upright alphabet soup can remains among the groceries, and the basket is to the right.
Orchestrator reason: The alphabet soup can is still upright on the table, and the gripper is empty; the previous policy missed during grasp. Retry with the calibrated grasp macro, then place it in the basket.
Code that worked (code_skills):
```python
grasp('alphabet soup')
place_in('basket')
```
