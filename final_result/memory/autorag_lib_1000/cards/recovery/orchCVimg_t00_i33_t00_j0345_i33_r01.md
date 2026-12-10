---
memory_id: "orchCVimg_t00_i33_t00_j0345_i33_r01"
hash: "2062864680a8"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|behind_far"
method: "vla"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.1553
event_id: "orchCVimg_t00_i33_t00_j0345_i33_e03"
evidence: "raw/t00_j0345_i33"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 3cm right, 6cm below of gripper; no finger contact; phase grasp, t=19.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (2 failures in a row), closed again but missed, moved 3cm behind, 8cm below toward the tomato sauce can, closed again but missed, adjusted 1cm right, 4cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce carton is still on the table, and the gripper is empty.
Orchestrator reason: Alphabet soup is already in the basket. The tomato sauce remains on the table; the previous attempts missed, and only 60 steps remain, so make one final trained-policy attempt.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 60)
```
