---
memory_id: "orchCVimg_t00_i21_t00_j0807_i21_r01"
hash: "39335624d7ea"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "butter_1"
situation_key: "grasp_miss"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.2929
event_id: "orchCVimg_t00_i21_t00_j0807_i21_e02"
evidence: "raw/t00_j0807_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 19cm away from the butter box; nothing was grasped; butter box 1cm ahead, 7cm right, 17cm below of gripper; phase grasp, t=19.6s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket contains the alphabet soup; the small tomato-sauce carton remains on the table, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is the small carton on the table in front of the basket; the previous policy missed it and instead attempted to grasp the butter. Use the direct grasp macro for the remaining object.
Code tried (did not recover) (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.10)
```
