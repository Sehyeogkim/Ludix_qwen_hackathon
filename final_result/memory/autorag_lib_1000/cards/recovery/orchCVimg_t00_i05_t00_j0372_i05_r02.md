---
memory_id: "orchCVimg_t00_i05_t00_j0372_i05_r02"
hash: "1d618d86277e"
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
event_id: "orchCVimg_t00_i05_t00_j0372_i05_e03"
evidence: "raw/t00_j0372_i05"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 43 degrees without being grasped (moved 2cm right, 6cm below) (not a task object); phase approach, t=21.6s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), moved 6cm right, 5cm below toward the basket, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The basket appears empty and the tomato sauce is still on the table; the previous placement attempt knocked the alphabet soup over. Use the trained tomato-sauce policy for this recovery.
Code tried (did not recover), already running when the failure happened (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
