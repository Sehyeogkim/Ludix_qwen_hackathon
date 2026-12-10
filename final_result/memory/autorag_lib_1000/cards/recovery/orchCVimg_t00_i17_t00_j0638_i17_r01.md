---
memory_id: "orchCVimg_t00_i17_t00_j0638_i17_r01"
hash: "4527d7a9394d"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_mid"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0969
event_id: "orchCVimg_t00_i17_t00_j0638_i17_e02"
evidence: "raw/t00_j0638_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 25 degrees without being grasped (moved 2cm ahead); phase approach, t=12.4s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (7 failures in a row), adjusted 5cm right, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce is lying on the table beside the basket, and the basket appears to contain a tipped item; retry the tomato-sauce placement carefully with the trained policy and limited remaining steps.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 110)
```
