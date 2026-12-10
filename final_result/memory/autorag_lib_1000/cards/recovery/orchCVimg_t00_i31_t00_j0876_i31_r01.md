---
memory_id: "orchCVimg_t00_i31_t00_j0876_i31_r01"
hash: "8a08b4a0d7a6"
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
event_id: "orchCVimg_t00_i31_t00_j0876_i31_e03"
evidence: "raw/t00_j0876_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 29 degrees without being grasped (moved 2cm ahead, 1cm above); phase approach, t=12.3s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (7 failures in a row), adjusted 2cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce appears upright beside the basket after the failed placement, and the gripper is open; use the trained VLA placement policy as a different recovery method.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=120)
```
