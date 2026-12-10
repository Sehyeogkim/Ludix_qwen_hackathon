---
memory_id: "orchCVimg_t00_i17_t00_j0287_i17_r01"
hash: "3e5b2cf8cf3d"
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
event_id: "orchCVimg_t00_i17_t00_j0287_i17_e02"
evidence: "raw/t00_j0287_i17"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 11cm behind, 20cm right, 26cm below of gripper; fingers touched it; phase grasp, t=13.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right of the view, and the tomato sauce is still outside it near the basket edge; the gripper is open.
Orchestrator reason: The tomato sauce is not in the basket; the previous placement appears to have left it near the basket edge. The alphabet soup is already inside. Retry the tomato sauce and lower it into the basket opening before releasing.
Code tried (did not recover) (code_skills):
```python
grasp('tomato sauce')
move_to([0.0215, 0.2778, 0.59], max_steps=60)
open_gripper()
```
