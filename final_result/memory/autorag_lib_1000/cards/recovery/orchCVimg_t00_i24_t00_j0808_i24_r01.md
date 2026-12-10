---
memory_id: "orchCVimg_t00_i24_t00_j0808_i24_r01"
hash: "14466ca6c414"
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
event_id: "orchCVimg_t00_i24_t00_j0808_i24_e02"
evidence: "raw/t00_j0808_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 34 degrees without being grasped (moved 2cm ahead, 2cm left, 4cm above) (not a task object); phase approach, t=18.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right with the alphabet soup already inside; the tomato sauce box remains on the table in front of it, and the gripper is empty.
Orchestrator reason: The tomato sauce is still on the table beside the basket, and the gripper is empty. The previous grasp-and-place attempt disturbed the basket; use the trained VLA policy for this recovery.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 110)
```
