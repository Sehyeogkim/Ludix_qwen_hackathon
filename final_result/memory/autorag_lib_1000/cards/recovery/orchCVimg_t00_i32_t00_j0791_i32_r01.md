---
memory_id: "orchCVimg_t00_i32_t00_j0791_i32_r01"
hash: "73e7c64a772a"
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
event_id: "orchCVimg_t00_i32_t00_j0791_i32_e02"
evidence: "raw/t00_j0791_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 32 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=15.2s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (2 failures in a row), adjusted 1cm ahead, 3cm above, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is on the right, and a red carton lies on the tabletop near the center; the gripper is empty.
Orchestrator reason: The tomato sauce is no longer held; the prior placement attempt disturbed it near the basket. Use the trained policy as requested to pick it up and place it in the basket.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 160)
```
