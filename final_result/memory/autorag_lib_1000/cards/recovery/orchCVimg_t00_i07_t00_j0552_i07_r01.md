---
memory_id: "orchCVimg_t00_i07_t00_j0552_i07_r01"
hash: "b4cf3463723d"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.6748
event_id: "orchCVimg_t00_i07_t00_j0552_i07_e03"
evidence: "raw/t00_j0552_i07"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 5cm behind, 7cm below of gripper; no finger contact; phase grasp, t=14.7s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 5cm behind, 6cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 3.2s.
Result: recovered in 3.25s.
Orchestrator saw: The alphabet soup is already in the basket. The tomato sauce can remains upright on the table beneath the gripper, and the basket is beside it.
Orchestrator reason: The tomato sauce can is upright on the table near the gripper; the basket is immediately to its right. The previous policy missed the grasp, so use the direct grasp and placement macros.
Code that worked (code_skills):
```python
grasp('tomato sauce')
place_in('basket')
```
