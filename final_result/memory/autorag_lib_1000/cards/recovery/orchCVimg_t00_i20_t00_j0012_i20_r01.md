---
memory_id: "orchCVimg_t00_i20_t00_j0012_i20_r01"
hash: "ccad2edac9d2"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|behind_mid"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.7326
event_id: "orchCVimg_t00_i20_t00_j0012_i20_e02"
evidence: "raw/t00_j0012_i20"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: tomato sauce can was knocked over by the arm or another object without being grasped (moved 6cm ahead); phase grasp, t=12.4s; recovered later (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (2 failures in a row), closed again but missed, moved 6cm behind, 21cm right, 17cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 6.0s.
Result: recovered in 5.95s.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can is tipped on its side on the table, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce can is lying on its side on the table, while the gripper is empty; use a direct grasp rather than the policy that targeted butter.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1")
```
