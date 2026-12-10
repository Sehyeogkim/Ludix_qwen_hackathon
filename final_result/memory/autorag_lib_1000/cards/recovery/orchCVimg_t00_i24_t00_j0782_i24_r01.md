---
memory_id: "orchCVimg_t00_i24_t00_j0782_i24_r01"
hash: "5d055246eed6"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "retreat_and_retry"
recovered: true
final_success: true
utility: 0.6415
event_id: "orchCVimg_t00_i24_t00_j0782_i24_e01"
evidence: "raw/t00_j0782_i24"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 12cm behind, 11cm right, 24cm below of gripper; fingers touched it; phase grasp, t=13.2s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 5cm and came back (6cm behind, 18cm right, 18cm below net), closed again but missed, moved 10cm behind, 11cm right, 17cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 9.9s.
Result: recovered in 9.9s.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can remains upright on the table near the robot, and the gripper is empty.
Orchestrator reason: The tomato sauce can is still upright on the table, while the alphabet soup is already in the basket. The trained policy has missed the sauce twice; make one direct calibrated grasp attempt, then place it in the basket.
Code that worked (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.10)
```
