---
memory_id: "orchCVimg_t00_i38_t00_j0179_i38_r01"
hash: "afce2509d1ae"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "stall"
target_object: "tomato_sauce_1"
situation_key: "t00|stall|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0084
event_id: "orchCVimg_t00_i38_t00_j0179_i38_e01"
evidence: "raw/t00_j0179_i38"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: robot stopped moving for 6.6s with gripper open, away from any object; nearest tomato sauce can is 10cm behind, 5cm left, 11cm below of gripper; phase approach, t=19.4s (stalled, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after stalling, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce remains outside it, and the arm appears stalled over the basket; with only 28 steps left, retry the trained instruction briefly.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 28)
```
