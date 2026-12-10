---
memory_id: "orchCVimg_t00_i27_t00_j0607_i27_r02"
hash: "390090762f58"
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
event_id: "orchCVimg_t00_i27_t00_j0607_i27_e06"
evidence: "raw/t00_j0607_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 44 degrees without being grasped (moved 2cm right, 6cm below) (not a task object); phase approach, t=21.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right edge of the FRONT view; the tomato sauce appears near the center of the table, and the gripper is empty.
Orchestrator reason: The tomato sauce is still not confirmed inside the basket, and the previous placement tipped the alphabet soup. The basket is beside the gripper; retry the tomato-sauce task with the trained policy while time remains.
Code tried (did not recover), already running when the failure happened (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 100)
```
