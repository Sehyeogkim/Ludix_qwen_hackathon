---
memory_id: "orchCVimg_t00_i21_t00_j0190_i21_r01"
hash: "6a646a806e26"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "ketchup_1"
situation_key: "grasp_miss"
method: "vla+code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.0788
event_id: "orchCVimg_t00_i21_t00_j0190_i21_e03"
evidence: "raw/t00_j0190_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 13cm away from the ketchup bottle; nothing was grasped; ketchup bottle 11cm behind, 3cm right, 7cm below of gripper; phase grasp, t=20.9s (grasp failure, ketchup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla+code_skills: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: Alphabet soup is already in the basket. The tomato sauce remains on the table in front of the arm, with the basket immediately to its right; the gripper is empty.
Orchestrator reason: The tomato sauce is still on the table beside the basket; the previous grasp was blocked by contact with the basket, so retry the trained single-object policy from the current state.
Code tried (did not recover), already running when the failure happened (vla+code_skills):
```python
move_to([-0.20, -0.02, 0.70], max_steps=35)
vla("pick up the tomato sauce and place it in the basket", 125)
```
