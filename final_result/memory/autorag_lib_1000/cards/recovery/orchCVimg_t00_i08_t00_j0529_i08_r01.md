---
memory_id: "orchCVimg_t00_i08_t00_j0529_i08_r01"
hash: "c387f92559fd"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "alphabet_soup_1"
situation_key: "t00|collision|alphabet_soup_1|left_far"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0881
event_id: "orchCVimg_t00_i08_t00_j0529_i08_e04"
evidence: "raw/t00_j0529_i08"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: alphabet soup can was bumped by the arm or another object and tilted 41 degrees without being grasped (moved 3cm behind, 7cm right); phase approach, t=13.1s (collision or push, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The tomato sauce can is upright in front of the basket; the gripper is empty and hovering above it.
Orchestrator reason: Tomato sauce remains upright beside the basket, and the gripper is empty above it after the grasp was blocked. Retry the trained single-object policy with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 150)
```
