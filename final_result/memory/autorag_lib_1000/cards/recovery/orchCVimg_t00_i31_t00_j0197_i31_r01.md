---
memory_id: "orchCVimg_t00_i31_t00_j0197_i31_r01"
hash: "19beac6f6897"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_mid"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.0398
event_id: "orchCVimg_t00_i31_t00_j0197_i31_e04"
evidence: "raw/t00_j0197_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 36 degrees without being grasped (moved 3cm ahead, 1cm above); phase grasp, t=12.6s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (4 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is holding the tomato sauce can above the table, and the basket is to its right; the alphabet soup is already in the basket.
Orchestrator reason: The tomato sauce is now held despite the grasp-miss report; the basket is immediately to the right, so place the held item directly into it.
Code tried (did not recover) (code_skills):
```python
place_in("basket", height=0.10)
```
