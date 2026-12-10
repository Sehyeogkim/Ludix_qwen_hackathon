---
memory_id: "orchCVimg_t00_i14_t00_j0024_i14_r01"
hash: "4b4bd9321909"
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
utility: 0.7154
event_id: "orchCVimg_t00_i14_t00_j0024_i14_e01"
evidence: "raw/t00_j0024_i14"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 13cm away from the butter box; nothing was grasped; butter box 8cm ahead, 5cm right, 8cm below of gripper; phase grasp, t=13.2s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (2 failures in a row), closed again but missed, moved 9cm behind, 16cm right, 15cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.8s.
Result: recovered in 5.75s.
Orchestrator reason: The tomato sauce is still upright on the table beside the basket; the previous VLA attempt missed it. The gripper is empty, and the alphabet soup is already in the basket. Retry with the direct grasp-and-place macros.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1")
```
