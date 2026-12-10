---
memory_id: "orchCVimg_t00_i30_t00_j0413_i30_r01"
hash: "e607c3b66701"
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
event_id: "orchCVimg_t00_i30_t00_j0413_i30_e04"
evidence: "raw/t00_j0413_i30"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 31 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=14.8s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: Tomato sauce is securely held and alphabet soup is already in the basket. The arm is close to orange juice, so place the held sauce directly into the basket rather than retrying the grasp policy.
Code tried (did not recover) (code_skills):
```python
place_in("basket", height=0.10)
```
