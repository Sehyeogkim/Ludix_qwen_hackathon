---
memory_id: "orchCVimg_t00_i31_t00_j0812_i31_r01"
hash: "859b2f7bd6d8"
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
event_id: "orchCVimg_t00_i31_t00_j0812_i31_e01"
evidence: "raw/t00_j0812_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 12cm behind, 15cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.3s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), adjusted 3cm ahead, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right; the tomato sauce is near its rim, and the alphabet soup remains outside.
Orchestrator reason: The tomato sauce appears perched at the basket rim after the prior placement, and the alphabet soup is still outside the basket. Recover the sauce and lower it gently into the basket without using the placement macro that caused the knock-over.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_above('basket', height=0.04, from_top=True)
open_gripper()
```
