---
memory_id: "orchCVimg_t00_i26_t00_j0383_i26_r00"
hash: "9c2eacc6711f"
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
event_id: "orchCVimg_t00_i26_t00_j0383_i26_e02"
evidence: "raw/t00_j0383_i26"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 37 degrees without being grasped (moved 1cm ahead, 2cm left, 5cm above) (not a task object); phase approach, t=17.9s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), adjusted 2cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right; the tomato sauce is at its edge, and the alphabet soup appears disturbed rather than securely inside.
Orchestrator reason: The tomato sauce appears at the basket edge and is not counted inside; the earlier placement also knocked the alphabet soup over. Use the trained policy to place the tomato sauce while avoiding further disturbance.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 120)
```
