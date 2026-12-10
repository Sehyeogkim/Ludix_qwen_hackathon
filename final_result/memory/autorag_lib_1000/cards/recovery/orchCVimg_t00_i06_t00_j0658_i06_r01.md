---
memory_id: "orchCVimg_t00_i06_t00_j0658_i06_r01"
hash: "5f2e014e4865"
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
event_id: "orchCVimg_t00_i06_t00_j0658_i06_e03"
evidence: "raw/t00_j0658_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 25 degrees without being grasped (moved 3cm ahead, 4cm left, 3cm above) (not a task object); phase approach, t=18.1s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), opened, backed up 7cm and came back (2cm behind, 8cm right, 6cm below net), closed again but missed, adjusted 2cm ahead, 3cm right, 2cm below, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right with the alphabet soup inside; the tomato sauce can is still outside the basket near the arm.
Orchestrator reason: The tomato sauce is not in the basket; the previous placement appears to have knocked it loose. The alphabet soup check is already satisfied, so retry the tomato sauce placement with the trained single-object policy.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
