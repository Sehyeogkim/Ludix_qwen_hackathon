---
memory_id: "orchCVimg_t00_i11_t00_j0135_i11_r01"
hash: "0cd8516fdb1d"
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
event_id: "orchCVimg_t00_i11_t00_j0135_i11_e02"
evidence: "raw/t00_j0135_i11"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 15cm right, 22cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce carton is on the table in front of the arm; the basket is on the right and looks tilted, while the alphabet soup is already inside.
Orchestrator reason: The tomato sauce is still on the table and the basket appears tipped or displaced after the grasp attempt. Use the trained policy as requested to recover and place the sauce in the basket.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 150)
```
