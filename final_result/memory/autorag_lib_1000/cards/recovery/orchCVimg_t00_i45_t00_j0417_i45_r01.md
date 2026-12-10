---
memory_id: "orchCVimg_t00_i45_t00_j0417_i45_r01"
hash: "c44604096ef8"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "none"
motion: "push_correct"
recovered: true
final_success: false
utility: 0.7178
event_id: "orchCVimg_t00_i45_t00_j0417_i45_e01"
evidence: "raw/t00_j0417_i45"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 8cm behind, 10cm right, 22cm below of gripper; fingers touched it; phase grasp, t=10.9s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: none: after the missed grasp (3 failures in a row), adjusted 1cm right, goal 'in alphabet_soup_1 basket_1_contain_region' became true, recovered in 6.1s.
Result: recovered in 6.1s.
