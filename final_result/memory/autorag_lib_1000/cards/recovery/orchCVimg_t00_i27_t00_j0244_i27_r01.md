---
memory_id: "orchCVimg_t00_i27_t00_j0244_i27_r01"
hash: "8dc508991f17"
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
utility: 0.6745
event_id: "orchCVimg_t00_i27_t00_j0244_i27_e04"
evidence: "raw/t00_j0244_i27"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 5cm behind, 3cm right, 9cm below of gripper; fingers touched it; phase grasp, t=14.6s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 5cm behind, 4cm right, 7cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 3.3s.
Result: recovered in 3.3s.
Orchestrator saw: The tomato sauce can remains upright on the table beneath the gripper; the basket is immediately to the right.
Orchestrator reason: The tomato sauce can is still upright on the table beneath the gripper, and the basket is to its right. The first grasp missed, so retry with the grasp macro and place it in the basket.
Code that worked (code_skills):
```python
grasp('tomato_sauce_1')
place_in('basket_1')
```
