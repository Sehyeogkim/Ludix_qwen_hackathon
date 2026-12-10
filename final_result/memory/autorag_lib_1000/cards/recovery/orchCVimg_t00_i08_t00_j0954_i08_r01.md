---
memory_id: "orchCVimg_t00_i08_t00_j0954_i08_r01"
hash: "7b87f1d634d8"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "vla"
motion: "other"
recovered: true
final_success: false
utility: 0.4137
event_id: "orchCVimg_t00_i08_t00_j0954_i08_e03"
evidence: "raw/t00_j0954_i08"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: basket was knocked over by the arm or another object without being grasped (moved 2cm behind, 9cm right) (not a task object); phase approach, t=12.2s; recovered later (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (5 failures in a row), closed again but missed, goal 'in alphabet_soup_1 basket_1_contain_region' became true, recovered in 7.3s.
Result: recovered in 7.35s.
Orchestrator saw: The basket is tipped to the right and partly overlaps the tomato sauce; the sauce remains on the table and the gripper is empty.
Orchestrator reason: The basket is tipped over beside the tomato sauce, and the direct grasp was blocked by contact with both objects. The sauce is still on the table; retry the trained pick-and-place policy from the current scene with the remaining steps.
Code that worked (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 150)
```
