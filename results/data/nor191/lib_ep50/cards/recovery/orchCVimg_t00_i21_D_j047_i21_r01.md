---
memory_id: "orchCVimg_t00_i21_D_j047_i21_r01"
hash: "73a0d83b446e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "vla+code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.1784
event_id: "orchCVimg_t00_i21_D_j047_i21_e01"
evidence: "raw/D_j047_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: gripper closed in mid-air 16cm away from the alphabet soup can; nothing was grasped; alphabet soup can 1cm behind, 2cm left, 16cm below of gripper; phase grasp, t=20.8s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla+code_skills: after the missed grasp, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: gripper hovering over the upright soup can at left, tomato sauce lying flat as a small red block at table center, basket at right still empty of both targets; WRIST: can top directly between the open fingers, no object held.
Orchestrator reason: Both target objects are still outside the basket and the tomato sauce is knocked flat; the scripted grasp keeps blocking with only 165 steps left, so I hand the remainder to the trained two-object VLA policy which can chain both pick-and-places within budget.
Code tried (did not recover), already running when the failure happened (vla+code_skills):
```python
open_gripper()
move_to([-0.08, -0.19, 0.66], max_steps=25)
print('pre-vla', checks())
vla('put both the alphabet soup and the tomato sauce in the basket', max_steps=135)
print('after vla', checks())
```
