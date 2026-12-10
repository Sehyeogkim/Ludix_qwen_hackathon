---
memory_id: "orchCVimg_t00_i06_t00_j0393_i06_r01"
hash: "af23008a8f4d"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0812
event_id: "orchCVimg_t00_i06_t00_j0393_i06_e02"
evidence: "raw/t00_j0393_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 20cm away from the alphabet soup can; nothing was grasped; alphabet soup can 4cm left, 19cm below of gripper; phase grasp, t=13.9s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce box is on the table just outside the basket; the basket contains the soup, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is still on the table beside the basket, and the gripper is open; retry the trained single-object placement policy with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 115)
```
