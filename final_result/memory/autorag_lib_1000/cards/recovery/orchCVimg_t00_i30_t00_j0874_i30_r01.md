---
memory_id: "orchCVimg_t00_i30_t00_j0874_i30_r01"
hash: "b952e799a4ae"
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
event_id: "orchCVimg_t00_i30_t00_j0874_i30_e04"
evidence: "raw/t00_j0874_i30"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 14cm right, 21cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is upright just left of the basket; the arm is crowded against the basket, so approach from the side facing away from it.
Orchestrator reason: The tomato sauce is still upright beside the basket. The failed grasp contacted the basket, so approach the sauce from the side away from the basket, lift it, then place it inside.
Code tried (did not recover) (code_skills):
```python
move_to([-0.083, -0.025, 0.62], max_steps=35)
move_to([-0.083, -0.025, 0.52], max_steps=30)
close_gripper()
move_to([-0.083, -0.025, 0.64], max_steps=30)
move_above('basket', height=0.12, from_top=True, max_steps=30)
open_gripper()
```
