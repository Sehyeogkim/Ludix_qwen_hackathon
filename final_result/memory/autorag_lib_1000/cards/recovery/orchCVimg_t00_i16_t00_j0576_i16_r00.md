---
memory_id: "orchCVimg_t00_i16_t00_j0576_i16_r00"
hash: "4500acb90093"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|behind_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: false
utility: 0.7197
event_id: "orchCVimg_t00_i16_t00_j0576_i16_e01"
evidence: "raw/t00_j0576_i16"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: tomato sauce can was bumped by the fingers and tilted 21 degrees without being grasped (moved 4cm behind, 1cm left); phase approach, t=12.3s; recovered later (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), closed again but missed, moved 6cm behind, 21cm right, 12cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 6.0s.
Result: recovered in 5.95s.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can remains upright on the table and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can is still upright on the table, and the gripper is empty after missing it; retry with the direct grasp-and-place macros.
Code that worked (code_skills):
```python
grasp('tomato sauce')
place_in('basket', height=0.10)
```
