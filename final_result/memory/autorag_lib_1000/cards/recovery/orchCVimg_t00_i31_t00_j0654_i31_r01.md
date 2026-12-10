---
memory_id: "orchCVimg_t00_i31_t00_j0654_i31_r01"
hash: "524e20a7b41a"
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
event_id: "orchCVimg_t00_i31_t00_j0654_i31_e01"
evidence: "raw/t00_j0654_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 11cm behind, 18cm right, 26cm below of gripper; fingers touched it; phase grasp, t=13.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), adjusted 1cm ahead, 4cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; a small tomato-sauce carton is visible on the table in front of it, and the gripper is empty.
Orchestrator reason: The tomato sauce is still outside the basket and the gripper is empty. The previous placement disturbed the alphabet soup, so use the trained single-object policy to place the tomato sauce, with only 117 steps remaining.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
