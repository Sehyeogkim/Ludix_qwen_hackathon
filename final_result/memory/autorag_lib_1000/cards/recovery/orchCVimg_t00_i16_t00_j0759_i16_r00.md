---
memory_id: "orchCVimg_t00_i16_t00_j0759_i16_r00"
hash: "24cf995a43ec"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|behind_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.1832
event_id: "orchCVimg_t00_i16_t00_j0759_i16_e01"
evidence: "raw/t00_j0759_i16"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was knocked over by the fingers without being grasped (moved 9cm behind, 2cm left); phase approach, t=12.3s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce carton is still on the table in front of the basket, while a can lies on its side nearby.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce remains outside it, and only 24 control steps remain, so make one short trained-policy attempt to place it.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=24)
```
