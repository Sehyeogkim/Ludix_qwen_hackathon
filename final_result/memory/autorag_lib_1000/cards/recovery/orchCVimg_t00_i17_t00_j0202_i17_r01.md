---
memory_id: "orchCVimg_t00_i17_t00_j0202_i17_r01"
hash: "ea0f825df22f"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.191
event_id: "orchCVimg_t00_i17_t00_j0202_i17_e02"
evidence: "raw/t00_j0202_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 11cm behind, 19cm right, 27cm below of gripper; fingers touched it; phase grasp, t=13.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (4 failures in a row), adjusted 2cm ahead, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; the tomato-sauce carton is outside it on the nearby tabletop.
Orchestrator reason: The tomato sauce appears to have landed outside the basket after the previous placement. There are 117 steps left, so I’ll re-grasp it and release it lower over the basket interior.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_above('basket_1', height=0.03, from_top=True)
move_to([0.0214, 0.2796, 0.56], max_steps=50)
open_gripper()
```
