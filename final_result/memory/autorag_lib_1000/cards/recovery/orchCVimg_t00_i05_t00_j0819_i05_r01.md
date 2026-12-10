---
memory_id: "orchCVimg_t00_i05_t00_j0819_i05_r01"
hash: "b7e85708ad45"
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
event_id: "orchCVimg_t00_i05_t00_j0819_i05_e02"
evidence: "raw/t00_j0819_i05"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: gripper closed in mid-air 17cm away from the tomato sauce can; nothing was grasped; tomato sauce can 10cm behind, 8cm right, 12cm below of gripper; phase grasp, t=19.4s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket, while the upright tomato sauce is on the table just left of it; the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is upright on the table in front of the gripper; use a direct grasp and place it in the basket rather than repeating the policy that targeted butter.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.10)
```
