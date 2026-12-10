---
memory_id: "orchCVimg_t00_i30_t00_j0165_i30_r01"
hash: "28c08187a286"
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
event_id: "orchCVimg_t00_i30_t00_j0165_i30_e04"
evidence: "raw/t00_j0165_i30"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 16cm right, 21cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), adjusted 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right of the scene; a container is visible near it, but neither item is confirmed inside by the checks.
Orchestrator reason: The tomato sauce appears to have been released near the basket, but its containment check is still false; the alphabet soup is also not confirmed in the basket. Use the trained single-object policy to reposition the tomato sauce carefully.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
