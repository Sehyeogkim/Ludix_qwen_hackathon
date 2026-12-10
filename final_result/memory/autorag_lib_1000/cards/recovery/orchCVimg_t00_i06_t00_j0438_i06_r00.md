---
memory_id: "orchCVimg_t00_i06_t00_j0438_i06_r00"
hash: "8e266c79c733"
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
event_id: "orchCVimg_t00_i06_t00_j0438_i06_e02"
evidence: "raw/t00_j0438_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 30 degrees without being grasped (moved 2cm ahead, 4cm left, 4cm above) (not a task object); phase approach, t=18.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), opened, backed up 5cm and came back (5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce box is outside the basket on the table, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is on the table beside the basket, and the gripper is open; retry the single-object trained policy with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
