---
memory_id: "orchCVimg_t00_i10_t00_j0048_i10_r01"
hash: "49e58bc91f35"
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
event_id: "orchCVimg_t00_i10_t00_j0048_i10_e02"
evidence: "raw/t00_j0048_i10"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 15cm right, 21cm below of gripper; fingers touched it; phase grasp, t=13.3s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is beside the arm with the alphabet soup already inside; the tomato sauce carton remains on the table, and the gripper is empty.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce remains on the table, and the prior policy disturbed the soup while moving near the basket; use a direct grasp and placement for the remaining item.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.10)
```
