---
memory_id: "orchCVimg_t00_i43_t00_j0433_i43_r01"
hash: "a8e38939b5bc"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "code_skills"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0921
event_id: "orchCVimg_t00_i43_t00_j0433_i43_e03"
evidence: "raw/t00_j0433_i43"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 32 degrees without being grasped (moved 2cm ahead, 2cm left, 4cm above) (not a task object); phase approach, t=14.9s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), opened, backed up 4cm and came back (12cm ahead, 6cm right, 11cm below net), not recovered before the episode ended.
Result: not recovered.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is the small carton on the table in front of the basket, but only 9 steps remain; try the direct grasp-and-place macros rather than VLA.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
place_in('basket_1')
```
