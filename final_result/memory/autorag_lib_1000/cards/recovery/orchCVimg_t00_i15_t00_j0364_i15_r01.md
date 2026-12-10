---
memory_id: "orchCVimg_t00_i15_t00_j0364_i15_r01"
hash: "d521cf58850c"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_far"
method: "code_skills"
motion: "retreat_and_retry"
recovered: true
final_success: true
utility: 0.7346
event_id: "orchCVimg_t00_i15_t00_j0364_i15_e03"
evidence: "raw/t00_j0364_i15"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: tomato sauce can was knocked over by the arm or another object without being grasped (moved 9cm behind, 2cm left); phase approach, t=12.1s; recovered later (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, opened, backed up 11cm and came back (8cm behind, 3cm right, 4cm above net), regrasped and lifted the tomato sauce can, recovered in 3.6s.
Result: recovered in 3.65s.
Orchestrator saw: The basket contains the alphabet soup. The tomato sauce carton remains upright on the table near the center; the gripper is empty.
Orchestrator reason: The tomato sauce is still on the table, and the earlier policy collided with it while approaching. The alphabet soup is already in the basket; use the calibrated grasp and place macros for the remaining item.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1")
```
