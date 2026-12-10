---
memory_id: "orchCVimg_t00_i11_t00_j0336_i11_r01"
hash: "71cd2ee4db18"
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
event_id: "orchCVimg_t00_i11_t00_j0336_i11_e01"
evidence: "raw/t00_j0336_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 20cm away from the alphabet soup can; nothing was grasped; alphabet soup can 3cm ahead, 8cm left, 18cm below of gripper; phase grasp, t=14.2s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), opened, backed up 6cm and came back (3cm ahead, 1cm left, 6cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can is still outside it near the basket, and the gripper appears open.
Orchestrator reason: The tomato sauce is still outside the basket after the stalled placement; retry the trained single-object policy from the current state.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 100)
```
