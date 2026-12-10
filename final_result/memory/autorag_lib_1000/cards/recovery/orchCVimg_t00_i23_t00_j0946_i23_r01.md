---
memory_id: "orchCVimg_t00_i23_t00_j0946_i23_r01"
hash: "b04bad47a929"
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
event_id: "orchCVimg_t00_i23_t00_j0946_i23_e02"
evidence: "raw/t00_j0946_i23"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 6cm right, 24cm below of gripper; fingers touched it; phase grasp, t=13.9s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce is still on the table near the arm, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce remains on the table, and the gripper is empty; retry with a direct grasp and place.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.08)
```
