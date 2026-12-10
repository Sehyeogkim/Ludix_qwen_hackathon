---
memory_id: "orchCVimg_t00_i34_t00_j0702_i34_r00"
hash: "2b22ea5c94fb"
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
event_id: "orchCVimg_t00_i34_t00_j0702_i34_e01"
evidence: "raw/t00_j0702_i34"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 10cm behind, 13cm right, 25cm below of gripper; fingers touched it; phase grasp, t=13.2s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is over the tomato sauce near the basket; the basket already contains the alphabet soup.
Orchestrator reason: The simulator reports tomato_sauce_1 is held, and the alphabet soup is already in the basket. Place the held sauce directly into the basket.
Code tried (did not recover) (code_skills):
```python
place_in('basket', height=0.10)
```
