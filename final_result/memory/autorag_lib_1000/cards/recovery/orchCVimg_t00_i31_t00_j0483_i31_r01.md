---
memory_id: "orchCVimg_t00_i31_t00_j0483_i31_r01"
hash: "537b697f3092"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.2529
event_id: "orchCVimg_t00_i31_t00_j0483_i31_e02"
evidence: "raw/t00_j0483_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 28 degrees without being grasped (moved 2cm ahead, 1cm above); phase approach, t=12.4s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (7 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket already contains the alphabet soup. The tomato sauce is not confirmed inside; the wrist view shows the basket and a can near its rim.
Orchestrator reason: The tomato sauce is not registered inside the basket; it appears to have been left at or above the basket rim. Re-grasp it and lower it into the basket before releasing.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
move_above("basket_1", height=0.12, from_top=True)
move_to([0.0316, 0.2771, 0.56], max_steps=60)
open_gripper()
```
