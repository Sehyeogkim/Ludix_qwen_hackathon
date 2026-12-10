---
memory_id: "orchCVimg_t00_i05_t00_j0029_i05_r00"
hash: "9d65b3be2573"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "vla"
motion: "other"
recovered: false
final_success: true
utility: 0.0504
event_id: "orchCVimg_t00_i05_t00_j0029_i05_e02"
evidence: "raw/t00_j0029_i05"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 36 degrees without being grasped (moved 1cm ahead, 1cm left, 5cm above) (not a task object); phase transport, t=18.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is open; the tomato sauce can is beside the basket rather than inside it.
Orchestrator reason: The tomato sauce is not in the basket; the gripper is open and the sauce appears beside the basket after the stalled placement. Retry the trained placement policy from the current state.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 105)
```
