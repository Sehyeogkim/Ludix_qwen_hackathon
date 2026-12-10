---
memory_id: "orchCVimg_t00_i18_t00_j0474_i18_r00"
hash: "1537e707d764"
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
event_id: "orchCVimg_t00_i18_t00_j0474_i18_e01"
evidence: "raw/t00_j0474_i18"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 35 degrees without being grasped (moved 2cm ahead, 2cm left, 5cm above) (not a task object); phase approach, t=18.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), adjusted 3cm ahead, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is at the basket edge/on its rim, while the alphabet soup is already inside; the gripper is empty.
Orchestrator reason: The tomato sauce is perched on the basket rim rather than inside it; the soup is already in the basket. Re-grasp the sauce and lower it into the basket interior before releasing.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_above('basket', height=0.03, from_top=True)
move_to([0.015, 0.2817, 0.56], max_steps=40)
open_gripper()
```
