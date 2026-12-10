---
memory_id: "orchCVimg_t00_i16_t00_j0369_i16_r00"
hash: "04a2c600d41b"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.0921
event_id: "orchCVimg_t00_i16_t00_j0369_i16_e02"
evidence: "raw/t00_j0369_i16"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 32 degrees without being grasped (moved 4cm below) (not a task object); phase approach, t=17.1s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is holding the tomato sauce above the table; the basket is upright to the right.
Orchestrator reason: Tomato sauce is securely held, and the basket appears upright. Place the held sauce directly into the basket without attempting another grasp.
Code tried (did not recover) (code_skills):
```python
place_in('basket', height=0.10)
```
