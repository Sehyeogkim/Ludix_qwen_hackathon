---
memory_id: "orchCVimg_t00_i15_t00_j0665_i15_r01"
hash: "3f9ae0bf5ca6"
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
event_id: "orchCVimg_t00_i15_t00_j0665_i15_e02"
evidence: "raw/t00_j0665_i15"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 35 degrees without being grasped (moved 2cm ahead, 3cm left, 5cm above) (not a task object); phase approach, t=19.1s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce carton is on the table and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is back on the table and the gripper is empty; retry grasping it, then release it higher over the basket to avoid disturbing the contents.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_above('basket', height=0.18, from_top=True)
open_gripper()
```
