---
memory_id: "orchCVimg_t00_i27_t00_j0593_i27_r01"
hash: "bbf10e2ca9a8"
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
event_id: "orchCVimg_t00_i27_t00_j0593_i27_e02"
evidence: "raw/t00_j0593_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: alphabet soup can was knocked over by the arm or another object without being grasped (moved 7cm left, 3cm above); phase approach, t=14.3s (collision or push, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The basket is at the right side of the scene, with the target packages not visibly settled inside; the gripper is open and empty.
Orchestrator reason: The basket is on the right; the alphabet soup and tomato sauce are still outside it, and the gripper is empty. Recover with the trained VLA policy rather than repeating the grasp/place macros.
Code tried (did not recover) (vla):
```python
vla("put both the alphabet soup and the tomato sauce in the basket", max_steps=190)
```
