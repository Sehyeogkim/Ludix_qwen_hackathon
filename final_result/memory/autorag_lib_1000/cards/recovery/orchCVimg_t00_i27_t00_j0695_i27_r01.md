---
memory_id: "orchCVimg_t00_i27_t00_j0695_i27_r01"
hash: "0700e42745a1"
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
event_id: "orchCVimg_t00_i27_t00_j0695_i27_e03"
evidence: "raw/t00_j0695_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 21cm right, 25cm below of gripper; fingers touched it; phase grasp, t=15.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right and appears disturbed; the small tomato sauce box is still on the table in front of the robot.
Orchestrator reason: The basket and its contents appear disturbed, and the tomato sauce box remains on the table. Following the recovery instruction, use the trained VLA policy for the current object.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 89)
```
