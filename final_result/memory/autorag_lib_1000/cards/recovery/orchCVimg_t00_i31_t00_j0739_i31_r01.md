---
memory_id: "orchCVimg_t00_i31_t00_j0739_i31_r01"
hash: "6d8f91791f15"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_mid"
method: "vla"
motion: "other"
recovered: false
final_success: false
utility: 0.0969
event_id: "orchCVimg_t00_i31_t00_j0739_i31_e03"
evidence: "raw/t00_j0739_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 34 degrees without being grasped (moved 3cm ahead, 1cm above); phase grasp, t=12.1s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (7 failures in a row), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the basket is on the right, and a small carton lies on the table in front of it, so the tomato sauce still needs to be placed.
Orchestrator reason: The tomato sauce is not registered inside the basket, and the gripper is empty. The previous placement caused a knock-over, so use the trained policy to retry the tomato-sauce placement from the current scene.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 120)
```
