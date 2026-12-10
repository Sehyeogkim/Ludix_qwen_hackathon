---
memory_id: "orchCVimg_t00_i08_t00_j0191_i08_r01"
hash: "deb99fdfaa7a"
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
event_id: "orchCVimg_t00_i08_t00_j0191_i08_e03"
evidence: "raw/t00_j0191_i08"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 18cm away from the alphabet soup can; nothing was grasped; alphabet soup can 5cm ahead, 7cm left, 16cm below of gripper; phase grasp, t=13.2s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is tipped on its side, the alphabet soup appears inside it, and the tomato sauce box remains on the table in front of the arm.
Orchestrator reason: The alphabet soup is already in the basket, but the basket is tipped over from the recent arm contact. The tomato sauce is still on the table; use the trained single-object policy to place it in the basket with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=145)
```
