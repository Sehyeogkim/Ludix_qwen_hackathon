---
memory_id: "orchCVimg_t00_i24_t00_j0884_i24_r01"
hash: "57af751045cb"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: false
utility: 0.5635
event_id: "orchCVimg_t00_i24_t00_j0884_i24_e01"
evidence: "raw/t00_j0884_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 13cm right, 22cm below of gripper; fingers touched it; phase grasp, t=13.3s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 10cm behind, 24cm right, 14cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.5s.
Result: recovered in 5.5s.
Orchestrator saw: The soup can is visible in the basket; the tomato sauce packet is still on the table in front of it, and the gripper appears empty.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce remains on the table, and the gripper is empty; recover with the direct grasp/place skills instead of repeating VLA.
Code that worked (code_skills):
```python
grasp("tomato_sauce_1")
place_in("basket_1", height=0.10)
```
