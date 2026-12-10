---
memory_id: "orchCVimg_t00_i05_t00_j0372_i05_r01"
hash: "75fa185cdff6"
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
utility: 0.4402
event_id: "orchCVimg_t00_i05_t00_j0372_i05_e02"
evidence: "raw/t00_j0372_i05"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: basket was bumped by the arm or another object and tilted 36 degrees without being grasped (moved 1cm ahead, 1cm left, 5cm above) (not a task object); phase transport, t=18.6s; recovered later (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it, hovered in place, closed again but missed, hovered in place, goal 'in alphabet_soup_1 basket_1_contain_region' became true, recovered in 2.0s.
Result: recovered in 2.05s.
Orchestrator reason: The basket appears empty and the tomato sauce is still on the table; the previous placement attempt knocked the alphabet soup over. Use the trained tomato-sauce policy for this recovery.
Code that worked (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=110)
```
