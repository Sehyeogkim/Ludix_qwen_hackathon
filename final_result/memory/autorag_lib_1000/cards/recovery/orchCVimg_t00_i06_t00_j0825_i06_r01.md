---
memory_id: "orchCVimg_t00_i06_t00_j0825_i06_r01"
hash: "fc82503d09bf"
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
event_id: "orchCVimg_t00_i06_t00_j0825_i06_e03"
evidence: "raw/t00_j0825_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 29 degrees without being grasped (moved 3cm ahead, 4cm left, 4cm above) (not a task object); phase approach, t=18.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), opened, backed up 5cm and came back (1cm ahead, 5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right, and the tomato sauce carton is on the table in front of it; the gripper is empty.
Orchestrator reason: The tomato sauce is still outside the basket; the previous placement appears to have disturbed it. Retry the trained single-object instruction from the current scene.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
