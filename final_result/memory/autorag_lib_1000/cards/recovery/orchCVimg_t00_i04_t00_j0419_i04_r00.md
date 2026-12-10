---
memory_id: "orchCVimg_t00_i04_t00_j0419_i04_r00"
hash: "022e8fe64e3f"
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
event_id: "orchCVimg_t00_i04_t00_j0419_i04_e02"
evidence: "raw/t00_j0419_i04"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 37 degrees without being grasped (moved 1cm ahead, 2cm left, 5cm above) (not a task object); phase transport, t=18.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), opened, backed up 4cm and came back (4cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is open; the basket is at the right with an object inside, and the tomato-sauce can appears near the basket area.
Orchestrator reason: The robot is empty-handed. The basket is crowded, and the previous placement appears to have disturbed the alphabet soup; retry the tomato-sauce placement with the trained policy.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 110)
```
