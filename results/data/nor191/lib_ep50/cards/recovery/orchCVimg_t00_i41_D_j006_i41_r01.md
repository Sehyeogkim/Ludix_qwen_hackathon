---
memory_id: "orchCVimg_t00_i41_D_j006_i41_r01"
hash: "686fa3734727"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "butter_1"
situation_key: "grasp_miss"
method: "vla+code_skills"
motion: "reapproach"
recovered: false
final_success: false
utility: 0.2298
event_id: "orchCVimg_t00_i41_D_j006_i41_e04"
evidence: "raw/D_j006_i41"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 15cm away from the butter box; nothing was grasped; butter box 13cm ahead, 7cm below of gripper; phase grasp, t=19.0s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla+code_skills: after the missed grasp (2 failures in a row), closed again but missed, adjusted 1cm behind, 2cm below, regrasped and lifted the butter box, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: tomato sauce can lying flat on the table right below the closed empty gripper, alphabet soup can still standing at left, basket at right empty; WRIST: flat red can top just under the fingers, nothing grasped.
Orchestrator reason: Only 72 steps left and the tomato sauce can is lying flat directly under the empty closed gripper; scripted grasp+place macros cost ~90+ steps and already missed twice on this flat can. The high-utility memory shows VLA recovery succeeded after an empty close on tomato sauce, so hand the remaining budget to the trained single-object policy, which reacts to the flat can and stops as soon as the basket check passes.
Code tried (did not recover) (vla+code_skills):
```python
open_gripper()
vla("pick up the tomato sauce and place it in the basket", max_steps=57)
print("final:", checks())
```
