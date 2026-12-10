---
memory_id: "orchCVimg_t00_i45_t00_j0247_i45_e01"
hash: "15d6ffacb9e4"
layer: "event"
schema: "S5short"
task_id: 0
failure_type: "stall"
target_object: "tomato_sauce_1"
situation_key: "t00|stall|tomato_sauce_1|below_far"
recovered: true
final_success: true
utility: 0.9
---
layer: event
memory_id: orchCVimg_t00_i45_t00_j0247_i45_e01
robot stopped moving for 4.2s with gripper open, away from any object; nearest tomato sauce can is 9cm behind, 2cm left, 10cm below of gripper; phase approach, t=16.9s; recovered later
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Recovery: code_skills (recovered) after stalling, moved 10cm behind, 10cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, pushed the tomato sauce can 10cm below, goal 'in tomato_sauce_1 basket_1_contain_region' became true, recovered in 7.0s
