---
memory_id: "orchCVimg_t00_i39_t00_j0828_i39_r01"
hash: "76a965e74a4e"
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
event_id: "orchCVimg_t00_i39_t00_j0828_i39_e03"
evidence: "raw/t00_j0828_i39"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 14cm right, 20cm below of gripper; fingers touched it; phase grasp, t=15.3s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), moved 3cm right, 12cm below toward the tomato sauce can, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right, the tomato sauce is out on the table, and the gripper appears empty.
Orchestrator reason: The soup is already in the basket. The tomato sauce is not, and the gripper is open; retry the grasp, then release it above the basket rim to avoid the previous collision.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
move_to([0.027, 0.3015, 0.74], max_steps=30)
open_gripper()
```
