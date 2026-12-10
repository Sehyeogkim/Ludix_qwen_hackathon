---
memory_id: "orchCVimg_t00_i32_t00_j0733_i32_r01"
hash: "0cd2073bb505"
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
event_id: "orchCVimg_t00_i32_t00_j0733_i32_e02"
evidence: "raw/t00_j0733_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 18cm right, 22cm below of gripper; fingers touched it; phase grasp, t=12.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains a can, while the tomato sauce can appears perched at or just outside the basket; the gripper is open and empty.
Orchestrator reason: The tomato sauce is no longer held and appears at the basket rim; the alphabet soup is already in the basket. Recover the sauce and release it gently above the basket to avoid repeating the collision.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_above('basket_1', height=0.16, from_top=True, max_steps=50)
open_gripper()
```
