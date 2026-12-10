---
memory_id: "orchCVimg_t00_i37_t00_j0026_i37_r01"
hash: "de1f2df84596"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.0921
event_id: "orchCVimg_t00_i37_t00_j0026_i37_e03"
evidence: "raw/t00_j0026_i37"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 31 degrees without being grasped (moved 1cm ahead, 2cm left, 4cm above) (not a task object); phase approach, t=14.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), pushed the basket 1cm right, 2cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is still upright on the table beside the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce is still on the table just to the left of the basket, so grasp it and place it in the basket using the code skills rather than VLA.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
place_in('basket_1')
```
