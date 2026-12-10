---
memory_id: "orchCVimg_t00_i20_t00_j0989_i20_r00"
hash: "046794590e44"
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
utility: 0.7146
event_id: "orchCVimg_t00_i20_t00_j0989_i20_e00"
evidence: "raw/t00_j0989_i20"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 19cm away from the milk carton; nothing was grasped; milk carton 7cm ahead, 9cm right, 15cm below of gripper; phase grasp, t=3.4s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 9cm behind, 20cm right, 17cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 4.7s.
Result: recovered in 4.7s.
Orchestrator saw: The gripper is empty above the table; the alphabet soup can remains on the table and the basket is to the right.
Orchestrator reason: The alphabet soup can is still on the table and the gripper is empty. The previous policy missed it, so use the calibrated grasp and basket-placement macros instead of VLA.
Code that worked (code_skills):
```python
grasp("alphabet soup")
place_in("basket", height=0.10)
```
