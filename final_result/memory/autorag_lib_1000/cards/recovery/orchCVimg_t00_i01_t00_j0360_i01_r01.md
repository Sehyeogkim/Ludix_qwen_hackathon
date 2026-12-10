---
memory_id: "orchCVimg_t00_i01_t00_j0360_i01_r01"
hash: "ee8d29168c3f"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|behind_far"
method: "code_skills"
motion: "push_correct"
recovered: true
final_success: true
utility: 0.8257
event_id: "orchCVimg_t00_i01_t00_j0360_i01_e03"
evidence: "raw/t00_j0360_i01"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: tomato sauce can was knocked over by the arm or another object without being grasped (moved 7cm behind); phase approach, t=12.2s; recovered later (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (2 failures in a row), pushed the tomato sauce can 9cm below, goal 'in tomato_sauce_1 basket_1_contain_region' became true, recovered in 4.8s.
Result: recovered in 4.75s.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce carton is still on the table, and the gripper is open.
Orchestrator reason: Alphabet soup is already in the basket. The tomato sauce carton remains on the table; the previous policy collided with it, so use the calibrated grasp and basket-placement macros instead.
Code that worked (code_skills):
```python
grasp('tomato sauce')
place_in('basket', height=0.10)
```
