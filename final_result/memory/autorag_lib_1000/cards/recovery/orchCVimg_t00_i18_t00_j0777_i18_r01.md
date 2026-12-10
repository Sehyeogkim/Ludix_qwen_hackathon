---
memory_id: "orchCVimg_t00_i18_t00_j0777_i18_r01"
hash: "971fd18b33b8"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0033
event_id: "orchCVimg_t00_i18_t00_j0777_i18_e04"
evidence: "raw/t00_j0777_i18"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the fingers and tilted 22 degrees without being grasped (moved 3cm behind, 2cm left) (not a task object); phase approach, t=16.5s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the soup can; the tomato sauce carton is lying on the table outside the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is now visibly in the basket, but the tomato sauce carton is still outside it; retry the single-object trained instruction with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
