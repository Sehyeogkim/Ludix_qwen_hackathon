---
memory_id: "orchCVimg_t00_i11_t00_j0750_i11_r01"
hash: "15936ac0a3fc"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "basket_1"
situation_key: "t00|collision|basket_1|left_far"
method: "none"
motion: "push_correct"
recovered: true
final_success: true
utility: 0.9626
event_id: "orchCVimg_t00_i11_t00_j0750_i11_e02"
evidence: "raw/t00_j0750_i11"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: basket was bumped by the arm or another object and tilted 30 degrees without being grasped (moved 2cm ahead, 3cm left, 4cm above) (not a task object); phase approach, t=17.6s; recovered later (collision or push, basket; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: none: after bumping it (2 failures in a row), hovered in place, goal 'in tomato_sauce_1 basket_1_contain_region' became true, recovered in 3.2s.
Result: recovered in 3.2s.
