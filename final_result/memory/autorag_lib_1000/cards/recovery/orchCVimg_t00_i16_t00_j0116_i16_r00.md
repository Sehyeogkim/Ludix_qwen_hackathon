---
memory_id: "orchCVimg_t00_i16_t00_j0116_i16_r00"
hash: "f10d9682b6e7"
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
utility: 0.7123
event_id: "orchCVimg_t00_i16_t00_j0116_i16_e00"
evidence: "raw/t00_j0116_i16"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 19cm away from the milk carton; nothing was grasped; milk carton 6cm ahead, 4cm right, 17cm below of gripper; phase grasp, t=3.0s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 11cm behind, 18cm right, 20cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 5.2s.
Result: recovered in 5.15s.
Orchestrator saw: The gripper is empty and raised above the table; the cans and basket remain on the table.
Orchestrator reason: The previous policy missed the alphabet soup; the gripper is now empty and raised. Retry with the direct grasp-and-place macros.
Code that worked (code_skills):
```python
grasp("alphabet soup")
place_in("basket")
```
