---
memory_id: "orchCVimg_t00_i01_t00_j0609_i01_r01"
hash: "6d8035f008ff"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|right_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.7039
event_id: "orchCVimg_t00_i01_t00_j0609_i01_e03"
evidence: "raw/t00_j0609_i01"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the basket but it did not lift; basket 3cm ahead, 10cm left, 15cm below of gripper; fingers touched it; phase grasp, t=13.1s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (2 failures in a row), moved 8cm behind, 19cm right, 8cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.2s.
Result: recovered in 5.25s.
Orchestrator saw: The basket contains the alphabet soup; the small tomato sauce box is still on the table in front of the arm.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce box remains on the table, and the failed attempt appears to have missed it; use the calibrated grasp and place macros for the remaining item.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1")
```
