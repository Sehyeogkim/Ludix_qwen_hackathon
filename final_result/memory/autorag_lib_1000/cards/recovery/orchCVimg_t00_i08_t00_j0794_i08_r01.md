---
memory_id: "orchCVimg_t00_i08_t00_j0794_i08_r01"
hash: "31ad079536c5"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0504
event_id: "orchCVimg_t00_i08_t00_j0794_i08_e04"
evidence: "raw/t00_j0794_i08"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 28 degrees without being grasped (moved 3cm ahead, 4cm left, 4cm above) (not a task object); phase approach, t=17.9s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), adjusted 2cm ahead, 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right and the tomato sauce is still outside it; the gripper is open and holding nothing.
Orchestrator reason: The alphabet soup is already in the basket. The tomato sauce is still outside; the previous placement appears to have disturbed the basket, so use the trained policy to finish the remaining item.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 120)
```
