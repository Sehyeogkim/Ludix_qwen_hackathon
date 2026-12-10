---
memory_id: "orchCVimg_t00_i17_t00_j0018_i17_r01"
hash: "c964c6f6a536"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_mid"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0969
event_id: "orchCVimg_t00_i17_t00_j0018_i17_e03"
evidence: "raw/t00_j0018_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 27 degrees without being grasped (moved 2cm ahead, 1cm above); phase approach, t=13.8s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (7 failures in a row), opened, backed up 6cm and came back (1cm right, 5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; a can is visible near or inside it, while the gripper is open and no object is visibly held.
Orchestrator reason: The basket is at the right and the tomato sauce appears near its rim; the previous placement disturbed an item, so recover with the trained vision-language policy as requested.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=85)
```
