---
memory_id: "orchCVimg_t00_i14_t00_j0043_i14_r00"
hash: "9d899f74c13c"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "alphabet_soup_1"
situation_key: "t00|collision|alphabet_soup_1|behind_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: false
utility: 0.7471
event_id: "orchCVimg_t00_i14_t00_j0043_i14_e00"
evidence: "raw/t00_j0043_i14"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: milk carton was knocked over by the arm or another object without being grasped (moved 3cm ahead, 10cm right, 3cm below) (not a task object); phase approach, t=2.4s; recovered later (collision or push, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (2 failures in a row), closed again but missed, moved 17cm behind, 7cm right, 26cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 6.3s.
Result: recovered in 6.35s.
Orchestrator saw: The gripper is empty; the soup and tomato sauce remain on the table, and the basket is to their right.
Orchestrator reason: The previous policy reached toward the wrong item and disturbed nearby objects. The alphabet soup is still on the table and the gripper is empty, so use the named-object grasp macro and place it directly in the basket.
Code that worked (code_skills):
```python
grasp("alphabet_soup_1")
place_in("basket_1")
```
