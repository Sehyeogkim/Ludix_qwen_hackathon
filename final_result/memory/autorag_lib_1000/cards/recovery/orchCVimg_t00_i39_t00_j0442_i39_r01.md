---
memory_id: "orchCVimg_t00_i39_t00_j0442_i39_r01"
hash: "8e2161cc3763"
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
event_id: "orchCVimg_t00_i39_t00_j0442_i39_e03"
evidence: "raw/t00_j0442_i39"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: basket was bumped by the arm or another object and tilted 24 degrees without being grasped (moved 3cm ahead, 4cm left, 3cm above) (not a task object); phase approach, t=13.3s (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after bumping it (4 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The soup is in the basket; the tomato sauce carton remains on the table just left of it, with the arm close to the basket.
Orchestrator reason: The alphabet soup is already inside the basket. The tomato sauce carton is still on the table near the basket, and the previous grasp was blocked by basket contact; retry the trained single-object policy from the current state.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 110)
```
