---
memory_id: "orchCVimg_t00_i39_t00_j0341_i39_r01"
hash: "b32289b3c07a"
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
event_id: "orchCVimg_t00_i39_t00_j0341_i39_e03"
evidence: "raw/t00_j0341_i39"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 10cm right, 21cm below of gripper; fingers touched it; phase grasp, t=13.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The tomato sauce was grasped, but the prior placement collided with the basket and it is not in the basket. The scene shows it near the basket, so retry and lower it into the basket before releasing.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_to([0.0135, 0.2881, 0.57], max_steps=45)
open_gripper()
```
