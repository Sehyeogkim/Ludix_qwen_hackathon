---
memory_id: "orchCVimg_t00_i16_t00_j0622_i16_r00"
hash: "a2dd80d29905"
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
utility: 0.7151
event_id: "orchCVimg_t00_i16_t00_j0622_i16_e00"
evidence: "raw/t00_j0622_i16"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 18cm away from the milk carton; nothing was grasped; milk carton 5cm ahead, 4cm right, 17cm below of gripper; phase grasp, t=3.4s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 12cm behind, 12cm right, 20cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 4.6s.
Result: recovered in 4.6s.
Orchestrator saw: The soup can remains upright on the table just left of the milk; the basket is to the right, and the gripper is empty.
Orchestrator reason: The alphabet soup can is still upright near the gripper; the previous policy missed it. Recover with the calibrated grasp and basket-placement macros, without VLA.
Code that worked (code_skills):
```python
grasp("alphabet soup")
place_in("basket", height=0.10)
```
