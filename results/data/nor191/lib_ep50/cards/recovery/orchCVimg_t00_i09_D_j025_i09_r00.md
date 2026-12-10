---
memory_id: "orchCVimg_t00_i09_D_j025_i09_r00"
hash: "67679ed80f8e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "butter_1"
situation_key: "grasp_miss"
method: "vla"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.1163
event_id: "orchCVimg_t00_i09_D_j025_i09_e00"
evidence: "raw/D_j025_i09"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the butter box but it did not lift; butter box 1cm behind, 2cm below of gripper; fingers touched it; phase grasp, t=7.3s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), adjusted 10cm behind, 27cm right, 28cm below, closed again but missed, adjusted 1cm ahead, 3cm right, 2cm below, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: gripper closed and empty, hovering well above the table; soup can tipped on its side near the milk carton, tomato sauce bottle upright behind it, basket at right still empty. WRIST: bare table between the fingers, no object grasped.
Orchestrator reason: Only 13 control steps remain of the 520-step budget; the gripper is empty and high above the table, the alphabet soup can is lying on its side ~30cm away and the tomato sauce is still on the table, basket empty. No grasp-transport-release sequence can fit in 13 steps, so I make one last short policy push toward the nearest object rather than a scripted multi-phase plan that would be cut off mid-motion.
Code tried (did not recover) (vla):
```python
print('steps_left tiny, last-ditch', checks())
vla('pick up the alphabet soup and place it in the basket', max_steps=12)
print('final', checks())
```
