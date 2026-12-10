---
memory_id: "orchCVimg_t00_i27_t00_j0328_i27_r02"
hash: "0c9a936022f9"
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
event_id: "orchCVimg_t00_i27_t00_j0328_i27_e05"
evidence: "raw/t00_j0328_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was knocked over by the arm or another object without being grasped (moved 8cm behind, 15cm below); phase approach, t=22.0s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is holding the tomato sauce above the table; the alphabet soup is in the basket to the right.
Orchestrator reason: The tomato sauce is already held, and the alphabet soup is visibly in the basket. Use the trained tomato-sauce sentence to guide placement into the basket.
Code tried (did not recover), already running when the failure happened (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 150)
```
