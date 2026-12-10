---
memory_id: "orchCVimg_t00_i04_t00_j0987_i04_r00"
hash: "fc12317931b0"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0504
event_id: "orchCVimg_t00_i04_t00_j0987_i04_e02"
evidence: "raw/t00_j0987_i04"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 37 degrees without being grasped (moved 2cm left, 5cm above) (not a task object); phase transport, t=18.7s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; the gripper is empty, and the tomato sauce carton remains outside the basket.
Orchestrator reason: The tomato sauce is not in the basket, and the gripper is empty. Use the trained VLA instruction as a different recovery method; the basket is visible to the right.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 100)
```
