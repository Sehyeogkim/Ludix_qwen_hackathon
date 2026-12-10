---
memory_id: "orchCVimg_t00_i27_t00_j0758_i27_r01"
hash: "9d3e22cc470a"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.1377
event_id: "orchCVimg_t00_i27_t00_j0758_i27_e03"
evidence: "raw/t00_j0758_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 4cm behind, 2cm right, 8cm below of gripper; fingers touched it; phase grasp, t=14.6s (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), opened, backed up 5cm and came back (2cm ahead, 1cm left, 5cm above net), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: The gripper is empty; the small tomato-sauce can is on the table near the front center, and the basket is to the right.
Orchestrator reason: The tomato sauce is no longer held and appears on the table in front of the robot; the basket is to the right. Use the trained visual policy for the tomato-sauce transfer rather than repeating the grasp/place macros that just triggered a collision.
Code tried (did not recover) (vla):
```python
vla("pick up the tomato sauce and place it in the basket", max_steps=125)
```
