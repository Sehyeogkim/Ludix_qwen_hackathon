---
memory_id: "orchCVimg_t00_i24_t00_j0181_i24_r01"
hash: "7ab645f3015e"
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
utility: 0.664
event_id: "orchCVimg_t00_i24_t00_j0181_i24_e01"
evidence: "raw/t00_j0181_i24"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 13cm right, 22cm below of gripper; fingers touched it; phase grasp, t=13.3s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 9cm behind, 23cm right, 14cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.4s.
Result: recovered in 5.4s.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce can remains upright on the table in front of the gripper.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce is still upright on the table, and the gripper is empty after the failed policy grasp; retry with the calibrated grasp macro, then place it in the basket.
Code that worked (code_skills):
```python
grasp('tomato sauce')
place_in('basket', height=0.10)
```
