---
memory_id: "orchCVimg_t00_i04_t00_j0110_i04_r00"
hash: "440ed5aa630f"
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
event_id: "orchCVimg_t00_i04_t00_j0110_i04_e01"
evidence: "raw/t00_j0110_i04"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 13cm behind, 12cm right, 26cm below of gripper; fingers touched it; phase grasp, t=13.7s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 2cm right, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; the tomato sauce and alphabet soup are outside it, and the gripper is empty.
Orchestrator reason: The prior place_in attempt knocked over the alphabet soup and the tomato sauce is no longer held. The scene shows the basket at right and both items outside it; use the trained VLA policy for tomato sauce as requested for this recovery.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 100)
```
