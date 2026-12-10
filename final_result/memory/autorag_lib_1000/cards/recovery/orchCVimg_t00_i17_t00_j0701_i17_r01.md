---
memory_id: "orchCVimg_t00_i17_t00_j0701_i17_r01"
hash: "3a57c86ddc01"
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
event_id: "orchCVimg_t00_i17_t00_j0701_i17_e03"
evidence: "raw/t00_j0701_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 11cm behind, 19cm right, 26cm below of gripper; fingers touched it; phase grasp, t=13.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), adjusted 3cm ahead, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato sauce is not visibly inside it, and the gripper is empty.
Orchestrator reason: Tomato sauce appears to have been released on or beside the basket rim, not inside it. There are only 117 steps left, so retry the tomato sauce and release it low over the basket interior rather than using the high-release place macro.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_to([0.0236, 0.2777, 0.59], max_steps=35)
open_gripper()
```
