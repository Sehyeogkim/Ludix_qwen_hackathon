---
memory_id: "orchCVimg_t00_i23_t00_j0628_i23_r01"
hash: "03b44926277e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "stall"
target_object: "tomato_sauce_1"
situation_key: "t00|stall|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0084
event_id: "orchCVimg_t00_i23_t00_j0628_i23_e02"
evidence: "raw/t00_j0628_i23"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: robot stopped moving for 5.6s with gripper open near the tomato sauce can; tomato sauce can 4cm behind, 10cm below of gripper; phase approach, t=19.9s (stalled, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after stalling, adjusted right at, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can is standing at the basket’s edge, not yet inside, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket, but the tomato sauce can is perched at the basket edge and is not counted as inside. Only 17 steps remain, so try the trained placement policy briefly from the current state.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 17)
```
