---
memory_id: "orchCVimg_t00_i27_t00_j0054_i27_r01"
hash: "f1d9445164cc"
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
event_id: "orchCVimg_t00_i27_t00_j0054_i27_e03"
evidence: "raw/t00_j0054_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 17cm right, 25cm below of gripper; fingers touched it; phase grasp, t=14.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (6 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is to the right; the tomato sauce appears on the table in front of the arm, and the gripper is empty.
Orchestrator reason: The tomato sauce is on the table near the basket, and the gripper is empty. Retry with a direct grasp and a lower placement height to avoid disturbing the tipped alphabet soup.
Code tried (did not recover) (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1", height=0.05)
```
