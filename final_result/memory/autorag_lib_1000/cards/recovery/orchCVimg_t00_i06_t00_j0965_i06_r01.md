---
memory_id: "orchCVimg_t00_i06_t00_j0965_i06_r01"
hash: "8f3c0a6dc9a4"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.614
event_id: "orchCVimg_t00_i06_t00_j0965_i06_e02"
evidence: "raw/t00_j0965_i06"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed in mid-air 25cm away from the alphabet soup can; nothing was grasped; alphabet soup can 3cm behind, 7cm left, 24cm below of gripper; phase grasp, t=14.0s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp, closed again but missed, moved 9cm behind, 14cm right, 23cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 4.8s.
Result: recovered in 4.75s.
Orchestrator saw: The gripper is over the tomato sauce, which appears held; the basket is immediately to its right, and the alphabet soup is already inside.
Orchestrator reason: The tomato sauce is currently held, and the alphabet soup is already in the basket. Use the trained single-object policy to finish placing the sauce; the previous direct grasp attempt is not appropriate from this held state.
Code that worked (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=140)
print(checks())
```
