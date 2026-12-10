---
memory_id: "orchCVimg_t00_i07_t00_j0922_i07_r01"
hash: "55ee37f89106"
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
event_id: "orchCVimg_t00_i07_t00_j0922_i07_e02"
evidence: "raw/t00_j0922_i07"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 27 degrees without being grasped (moved 3cm ahead, 4cm left, 4cm above) (not a task object); phase approach, t=17.9s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), adjusted 2cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the soup; the tomato-sauce package is visible on the table near the basket, and the gripper is empty.
Orchestrator reason: The soup is already in the basket. The tomato sauce appears back on the table near the basket after the failed placement, and the gripper is open; use the trained single-object policy for the remaining item.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 120)
```
