---
memory_id: "orchCVimg_t00_i32_t00_j0544_i32_r01"
hash: "c34a198b784a"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "other"
recovered: true
final_success: false
utility: 0.5035
event_id: "orchCVimg_t00_i32_t00_j0544_i32_e02"
evidence: "raw/t00_j0544_i32"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 15cm right, 20cm below of gripper; fingers touched it; phase grasp, t=12.8s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (5 failures in a row), closed again but missed, goal 'in alphabet_soup_1 basket_1_contain_region' became true, recovered in 6.8s.
Result: recovered in 6.85s.
Orchestrator saw: The tomato sauce is still on the table beside the robot, while the basket is tipped and displaced; the gripper is empty.
Orchestrator reason: The tomato sauce remains on the table and is not in the basket; the basket is tilted after the previous attempt. Recover with the trained VLA action rather than another grasp macro.
Code that worked (vla):
```python
vla('pick up the tomato sauce and place it in the basket', 150)
```
