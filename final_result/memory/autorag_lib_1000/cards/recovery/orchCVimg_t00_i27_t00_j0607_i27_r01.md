---
memory_id: "orchCVimg_t00_i27_t00_j0607_i27_r01"
hash: "df9148e52800"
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
utility: 0.503
event_id: "orchCVimg_t00_i27_t00_j0607_i27_e03"
evidence: "raw/t00_j0607_i27"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 9cm behind, 18cm right, 26cm below of gripper; fingers touched it; phase grasp, t=13.8s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), hovered in place, closed again but missed, hovered in place, goal 'in alphabet_soup_1 basket_1_contain_region' became true, recovered in 7.0s.
Result: recovered in 6.95s.
Orchestrator saw: The basket is at the right edge of the FRONT view; the tomato sauce appears near the center of the table, and the gripper is empty.
Orchestrator reason: The tomato sauce is still not confirmed inside the basket, and the previous placement tipped the alphabet soup. The basket is beside the gripper; retry the tomato-sauce task with the trained policy while time remains.
Code that worked (vla):
```python
vla("pick up the tomato sauce and place it in the basket", 100)
```
