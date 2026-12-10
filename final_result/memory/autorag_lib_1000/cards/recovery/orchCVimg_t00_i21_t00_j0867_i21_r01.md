---
memory_id: "orchCVimg_t00_i21_t00_j0867_i21_r01"
hash: "c6915b4acb60"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0504
event_id: "orchCVimg_t00_i21_t00_j0867_i21_e02"
evidence: "raw/t00_j0867_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was pushed 3cm ahead, 4cm left by the arm or another object without being grasped (not a task object); phase approach, t=18.5s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), opened, backed up 5cm and came back (7cm ahead, 1cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is on the table just to the right of the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce is still on the table beside it, and the gripper is empty; recover with the trained VLA action as requested.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=105)
```
