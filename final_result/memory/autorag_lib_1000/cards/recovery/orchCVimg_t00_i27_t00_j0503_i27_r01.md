---
memory_id: "orchCVimg_t00_i27_t00_j0503_i27_r01"
hash: "2c2aa4a9a623"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i27_t00_j0503_i27_e03"
evidence: "raw/t00_j0503_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 5cm behind, 3cm right, 8cm below of gripper; fingers touched it; phase grasp, t=14.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 1cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; the gripper is empty, and the tomato sauce can appears to remain outside the basket.
Orchestrator reason: The tomato sauce is still outside the basket, and the gripper is open and empty. The previous placement did not satisfy the check; use the trained VLA policy for a fresh attempt.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 120)
```
