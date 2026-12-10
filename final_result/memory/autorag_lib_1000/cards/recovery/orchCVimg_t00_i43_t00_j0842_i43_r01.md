---
memory_id: "orchCVimg_t00_i43_t00_j0842_i43_r01"
hash: "f411d444c3d2"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "vla"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.0812
event_id: "orchCVimg_t00_i43_t00_j0842_i43_e04"
evidence: "raw/t00_j0842_i43"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 19cm away from the alphabet soup can; nothing was grasped; alphabet soup can 3cm behind, 12cm left, 15cm below of gripper; phase grasp, t=13.9s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), moved 6cm behind, 2cm right, 18cm below toward the alphabet soup can, closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is on its side just to the right of the basket; alphabet soup is already inside.
Orchestrator reason: The tomato sauce can was grasped but knocked out beside the basket during placement; it is now lying on its side. Use the trained policy to recover and place it, with only 81 steps remaining.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=80)
```
