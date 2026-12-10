---
memory_id: "orchCVimg_t00_i15_t00_j0857_i15_r01"
hash: "50e66857020b"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|behind_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.1832
event_id: "orchCVimg_t00_i15_t00_j0857_i15_e03"
evidence: "raw/t00_j0857_i15"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was knocked over by the fingers without being grasped (moved 10cm behind, 1cm left); phase approach, t=12.2s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (3 failures in a row), closed again but missed, opened, backed up 9cm and came back (3cm ahead, 3cm below net), hovered in place, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce carton remains on the table, and the gripper is open.
Orchestrator reason: Only 12 control steps remain. The tomato sauce carton is still on the table in front of the basket; the alphabet soup is already inside. Make one final attempt with the matching trained instruction.
Code tried (did not recover) (vla):
```python
vla('pick up the tomato sauce and place it in the basket', max_steps=12)
```
