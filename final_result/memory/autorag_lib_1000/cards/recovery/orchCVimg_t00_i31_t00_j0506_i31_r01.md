---
memory_id: "orchCVimg_t00_i31_t00_j0506_i31_r01"
hash: "76c1aa6920ba"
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
event_id: "orchCVimg_t00_i31_t00_j0506_i31_e03"
evidence: "raw/t00_j0506_i31"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 28 degrees without being grasped (moved 2cm ahead, 1cm above); phase grasp, t=12.1s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (8 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the basket is at the right, with the soup box tipped on the left and the tomato sauce can visible near the basket.
Orchestrator reason: The tomato sauce was grasped successfully but the placement disturbed the alphabet soup; the gripper is now open and empty. Retry with a controlled placement above the basket, avoiding a low descent into its contents.
Code tried (did not recover) (code_skills):
```python
grasp('tomato_sauce_1')
move_above('basket_1', height=0.16, from_top=True)
open_gripper()
```
