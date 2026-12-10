---
memory_id: "orchCVimg_t00_i21_t00_j0377_i21_r01"
hash: "09a2aba702af"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_mid"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0969
event_id: "orchCVimg_t00_i21_t00_j0377_i21_e02"
evidence: "raw/t00_j0377_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was knocked over by the arm or another object without being grasped (moved 8cm behind, 15cm below); phase approach, t=21.8s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it, adjusted 1cm ahead, 2cm right, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can remains upright on the table near the gripper, which is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can is upright on the table, and the gripper is empty; recover with the trained VLA policy rather than another grasp macro.
Code tried (did not recover), already running when the failure happened (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 150)
```
