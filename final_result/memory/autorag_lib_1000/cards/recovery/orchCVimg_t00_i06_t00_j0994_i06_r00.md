---
memory_id: "orchCVimg_t00_i06_t00_j0994_i06_r00"
hash: "5b7bed10f46e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: true
utility: 0.0921
event_id: "orchCVimg_t00_i06_t00_j0994_i06_e02"
evidence: "raw/t00_j0994_i06"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 28 degrees without being grasped (moved 3cm ahead, 4cm left, 4cm above) (not a task object); phase approach, t=18.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (2 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce is lying on the table just to its left, with the gripper open.
Orchestrator reason: The tomato sauce was grasped but appears to have been knocked out beside the basket during placement. The alphabet soup is already inside. Regrasp the sauce and lower it into the basket interior before releasing.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_to([0.0195, 0.2949, 0.76], max_steps=30)
move_to([0.0195, 0.2949, 0.57], max_steps=30)
open_gripper()
move_to([0.0195, 0.2949, 0.72], max_steps=20)
```
