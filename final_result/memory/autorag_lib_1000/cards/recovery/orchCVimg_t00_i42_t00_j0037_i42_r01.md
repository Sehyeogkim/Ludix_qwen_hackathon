---
memory_id: "orchCVimg_t00_i42_t00_j0037_i42_r01"
hash: "8cbd38666304"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.6663
event_id: "orchCVimg_t00_i42_t00_j0037_i42_e01"
evidence: "raw/t00_j0037_i42"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 18cm away from the alphabet soup can; nothing was grasped; alphabet soup can 5cm left, 18cm below of gripper; phase grasp, t=13.8s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 12cm behind, 21cm right, 17cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.0s.
Result: recovered in 4.95s.
Orchestrator reason: The tomato sauce is still on the table just left of the basket; the gripper is empty. The alphabet soup is already in the basket, so retry the tomato sauce with a direct grasp and place.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1")
```
