---
memory_id: "orchCVimg_t00_i17_t00_j0234_i17_r01"
hash: "e6cb12f0e2b0"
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
event_id: "orchCVimg_t00_i17_t00_j0234_i17_e02"
evidence: "raw/t00_j0234_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 21 degrees without being grasped (moved 2cm ahead); phase approach, t=12.7s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato sauce appears near its edge, and the gripper is open and empty.
Orchestrator reason: The tomato sauce was grasped but the placement missed the basket; the basket is visible at the right, and the tomato sauce appears near its edge. With only 117 steps left, retry the trained single-object placement policy.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=110)
```
