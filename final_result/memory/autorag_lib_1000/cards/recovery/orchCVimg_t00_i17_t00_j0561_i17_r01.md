---
memory_id: "orchCVimg_t00_i17_t00_j0561_i17_r01"
hash: "472c350a50ec"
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
event_id: "orchCVimg_t00_i17_t00_j0561_i17_e01"
evidence: "raw/t00_j0561_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 34 degrees without being grasped (moved 2cm ahead, 2cm left, 4cm above) (not a task object); phase approach, t=13.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is lying outside the basket to its right.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is visibly outside it, so I’ll place the sauce directly into the basket interior rather than using the rim-level placement macro.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
move_to([0.0228, 0.2793, 0.59], max_steps=80)
open_gripper()
```
