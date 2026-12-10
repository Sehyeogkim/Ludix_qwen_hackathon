---
memory_id: "orchCVimg_t00_i42_t00_j0789_i42_r01"
hash: "83390b4837aa"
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
event_id: "orchCVimg_t00_i42_t00_j0789_i42_e01"
evidence: "raw/t00_j0789_i42"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 12cm behind, 18cm right, 23cm below of gripper; fingers touched it; phase grasp, t=13.8s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce box is on the tabletop to the right of the basket; the basket is beside it and appears open.
Orchestrator reason: The tomato sauce was grasped but ended up outside the basket. It is now visible on the table beside the basket, so retrieve it and lower it into the basket before releasing.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
move_to([0.0162, 0.2792, 0.60], max_steps=60)
open_gripper()
```
