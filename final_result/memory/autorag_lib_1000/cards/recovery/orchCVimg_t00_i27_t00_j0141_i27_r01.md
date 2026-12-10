---
memory_id: "orchCVimg_t00_i27_t00_j0141_i27_r01"
hash: "03426f1eb09f"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|right_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: false
utility: 0.7423
event_id: "orchCVimg_t00_i27_t00_j0141_i27_e03"
evidence: "raw/t00_j0141_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: tomato sauce can was bumped by the fingers and tilted 45 degrees without being grasped (moved 4cm ahead); phase approach, t=12.4s; recovered later (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), closed again but missed, moved 5cm behind, 21cm right, 21cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 6.0s.
Result: recovered in 6.05s.
Orchestrator saw: The basket contains the alphabet soup; the gripper is empty. A small carton is on the table near the basket, and the previous attempt targeted a different item.
Orchestrator reason: Alphabet soup is already in the basket. The gripper is empty; the previous policy targeted butter, so use the named tomato-sauce object directly and place it in the basket.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1", height=0.10)
```
