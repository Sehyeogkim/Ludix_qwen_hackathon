---
memory_id: "orchCVimg_t00_i08_t00_j0013_i08_r01"
hash: "6c3edebbb7a9"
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
utility: 0.6703
event_id: "orchCVimg_t00_i08_t00_j0013_i08_e03"
evidence: "raw/t00_j0013_i08"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 17cm away from the tomato sauce can; nothing was grasped; tomato sauce can 9cm behind, 4cm right, 14cm below of gripper; phase grasp, t=14.3s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 7cm behind, 6cm right, 12cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 4.2s.
Result: recovered in 4.15s.
Orchestrator saw: The tomato sauce can is upright in front of the robot; the basket at right already contains the alphabet soup.
Orchestrator reason: The tomato sauce is upright on the table beside the basket, and the alphabet soup is already in the basket. Retry with the direct grasp and placement macros rather than VLA.
Code that worked (code_skills):
```python
grasp("tomato sauce")
place_in("basket", height=0.10)
```
