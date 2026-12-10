---
memory_id: "orchCVimg_t00_i43_t00_j0516_i43_r01"
hash: "631572b5d340"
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
utility: 0.662
event_id: "orchCVimg_t00_i43_t00_j0516_i43_e03"
evidence: "raw/t00_j0516_i43"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 7cm behind, 15cm right, 21cm below of gripper; fingers touched it; phase grasp, t=12.9s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 6cm behind, 25cm right, 11cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.8s.
Result: recovered in 5.8s.
Orchestrator saw: The basket contains the alphabet soup; the tomato sauce packet is still on the table just left of the basket, and the gripper is empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce packet remains on the table in front of it; the previous policy missed, so retry with the direct grasp macro and place it in the basket.
Code that worked (code_skills):
```python
grasp('tomato_sauce_1')
place_in('basket_1')
```
