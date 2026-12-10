---
memory_id: "orchCVimg_t00_i02_t00_j0675_i02_r01"
hash: "3717c744c820"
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
event_id: "orchCVimg_t00_i02_t00_j0675_i02_e01"
evidence: "raw/t00_j0675_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 5cm behind, 20cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.7s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is open and empty; the tomato sauce is at the basket edge, while the alphabet soup box lies on the table nearby.
Orchestrator reason: The tomato sauce is beside/partly over the basket and the gripper is empty; the previous placement disturbed the alphabet soup. Recover using the trained VLA policy for the current tomato-sauce subtask.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
