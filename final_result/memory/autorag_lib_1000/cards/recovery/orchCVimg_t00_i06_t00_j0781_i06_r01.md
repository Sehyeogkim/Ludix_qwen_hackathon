---
memory_id: "orchCVimg_t00_i06_t00_j0781_i06_r01"
hash: "67952a6997ae"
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
event_id: "orchCVimg_t00_i06_t00_j0781_i06_e02"
evidence: "raw/t00_j0781_i06"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 14cm right, 22cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The soup is visible inside the basket; the tomato-sauce carton is outside it near the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce was dropped outside it during placement; it is still beside the basket, so retry the grasp and release it over the basket from higher clearance.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
move_above("basket_1", height=0.18, from_top=True)
open_gripper()
```
