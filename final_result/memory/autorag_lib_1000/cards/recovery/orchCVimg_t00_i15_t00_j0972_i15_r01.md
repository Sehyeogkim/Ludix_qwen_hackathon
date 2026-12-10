---
memory_id: "orchCVimg_t00_i15_t00_j0972_i15_r01"
hash: "892c50ef677f"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "t00|collision|tomato_sauce_1|below_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.2007
event_id: "orchCVimg_t00_i15_t00_j0972_i15_e01"
evidence: "raw/t00_j0972_i15"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: tomato sauce can was bumped by the fingers and tilted 41 degrees without being grasped (moved 3cm ahead, 1cm above); phase approach, t=12.2s (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (5 failures in a row), closed again but missed, opened, backed up 6cm and came back (1cm behind, 3cm right, 2cm below net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The alphabet soup is in the basket; the tomato sauce can is tipped onto its side on the table, and the gripper is empty near the basket.
Orchestrator reason: The soup is already in the basket. The tomato sauce can is lying on its side on the table, and the gripper is empty beside the basket; retry the trained placement policy with the remaining steps.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 65)
```
