---
memory_id: "orchCVimg_t00_i31_t00_j0416_i31_r01"
hash: "039ddfa695c3"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i31_t00_j0416_i31_e04"
evidence: "raw/t00_j0416_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 19cm right, 26cm below of gripper; fingers touched it; phase grasp, t=13.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (4 failures in a row), opened, backed up 7cm and came back (1cm ahead, 7cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; a small sauce carton remains on the table near the center, while the alphabet-soup carton is tipped over at the left.
Orchestrator reason: The tomato sauce is still outside the basket, and the alphabet soup is visibly tipped on the table. With only 115 steps left, retry the tomato-sauce placement using the trained policy.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
