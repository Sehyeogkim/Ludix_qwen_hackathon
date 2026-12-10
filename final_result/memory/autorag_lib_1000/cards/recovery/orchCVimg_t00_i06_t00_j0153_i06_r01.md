---
memory_id: "orchCVimg_t00_i06_t00_j0153_i06_r01"
hash: "401b92acb829"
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
event_id: "orchCVimg_t00_i06_t00_j0153_i06_e01"
evidence: "raw/t00_j0153_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was pushed 4cm ahead, 5cm left by the arm or another object without being grasped (not a task object); phase approach, t=13.0s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), opened, backed up 4cm and came back (1cm ahead, 4cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce can is upright on the table just to the right of the basket.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce is still upright on the table beside it, so use the trained single-object VLA instruction to place the remaining can in the basket.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=200)
```
