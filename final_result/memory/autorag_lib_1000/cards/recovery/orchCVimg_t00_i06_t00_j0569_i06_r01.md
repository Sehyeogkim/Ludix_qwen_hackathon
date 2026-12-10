---
memory_id: "orchCVimg_t00_i06_t00_j0569_i06_r01"
hash: "5d8d413df79e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "none"
motion: "other"
recovered: true
final_success: true
utility: 0.9559
event_id: "orchCVimg_t00_i06_t00_j0569_i06_e03"
evidence: "raw/t00_j0569_i06"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: basket was bumped by the arm or another object and tilted 25 degrees without being grasped (moved 2cm ahead, 4cm left, 3cm above) (not a task object); phase approach, t=18.1s; recovered later (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: none: after bumping it (3 failures in a row), moved 1cm right, 8cm below toward the basket, closed again but missed, goal 'in tomato_sauce_1 basket_1_contain_region' became true, recovered in 4.5s.
Result: recovered in 4.55s.
