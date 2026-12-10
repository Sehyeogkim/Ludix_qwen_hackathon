---
memory_id: "orchCVimg_t00_i48_t00_j0405_i48_r01"
hash: "2a95de146ec7"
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
utility: 0.6635
event_id: "orchCVimg_t00_i48_t00_j0405_i48_e03"
evidence: "raw/t00_j0405_i48"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 10cm right, 25cm below of gripper; fingers touched it; phase grasp, t=12.9s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 8cm behind, 23cm right, 17cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.5s.
Result: recovered in 5.5s.
Orchestrator reason: The previous grasp missed; the tomato sauce appears to be the small upright carton near the front-center of the table, while the alphabet soup is already in the basket. Retry with the calibrated grasp and place macros.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1")
```
