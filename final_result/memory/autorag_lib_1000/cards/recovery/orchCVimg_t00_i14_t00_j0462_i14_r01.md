---
memory_id: "orchCVimg_t00_i14_t00_j0462_i14_r01"
hash: "8e374a707934"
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
utility: 0.6643
event_id: "orchCVimg_t00_i14_t00_j0462_i14_e02"
evidence: "raw/t00_j0462_i14"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 4cm right, 9cm below of gripper; no finger contact; phase grasp, t=12.4s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (2 failures in a row), closed again but missed, moved 10cm behind, 7cm right, 13cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.3s.
Result: recovered in 5.35s.
Orchestrator saw: The gripper is closed around the tomato sauce above the table; the basket beside it already contains the alphabet soup.
Orchestrator reason: The alphabet soup is already inside the basket, and the gripper is holding the tomato sauce despite the grasp-miss report. Place the held sauce into the basket.
Code that worked (code_skills):
```python
place_in('basket', height=0.10)
```
