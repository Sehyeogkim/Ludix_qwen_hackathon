---
memory_id: "orchCVimg_t00_i37_t00_j0303_i37_r01"
hash: "7aa44e113013"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0812
event_id: "orchCVimg_t00_i37_t00_j0303_i37_e03"
evidence: "raw/t00_j0303_i37"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 17cm away from the alphabet soup can; nothing was grasped; alphabet soup can 3cm ahead, 5cm left, 16cm below of gripper; phase grasp, t=13.1s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (6 failures in a row), opened, backed up 4cm and came back (2cm ahead, 4cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce box is on the table near the center; the basket is on the right, and the gripper is empty.
Orchestrator reason: The tomato sauce is still on the table and the gripper is empty; the basket is to the right. Use the trained policy to pick up the sauce and place it in the basket, with 123 steps remaining.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 120)
```
