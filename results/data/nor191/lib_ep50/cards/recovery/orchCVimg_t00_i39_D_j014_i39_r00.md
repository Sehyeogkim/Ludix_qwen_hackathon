---
memory_id: "orchCVimg_t00_i39_D_j014_i39_r00"
hash: "c726b170122e"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.9222
event_id: "orchCVimg_t00_i39_D_j014_i39_e00"
evidence: "raw/D_j014_i39"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 1cm ahead, 1cm left, 20cm below of gripper; fingers touched it; phase grasp, t=2.5s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 17cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 6.7s.
Result: recovered in 6.65s.
Orchestrator saw: FRONT: gripper hovering low over the left cluster, blue/yellow alphabet-soup can just behind the milk carton, tomato-sauce can mid-table, basket empty at right; WRIST: soup can top directly under the closed fingers, nothing held.
Orchestrator reason: Blocked descent was caused by using a pixel estimate 3-4 cm off the true can centre, so the fingers hit the can rim. Retreat, re-centre on locate() coords, grasp the soup can, lift clear and drop it into the basket.
Code that worked (code_skills):
```python
open_gripper()
s = locate('alphabet_soup_1')
print('soup', s['pos'], s['top_z'])
move_to([s['pos'][0], s['pos'][1], 0.66], max_steps=40)
s = locate('alphabet_soup_1')
move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.05], max_steps=40)
move_to([s['pos'][0], s['pos'][1], s['top_z'] - 0.022], max_steps=50)
close_gripper()
ok = check_grasp('alphabet_soup_1')
print('grasp1', ok)
if not ok:
    open_gripper()
    move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.07], max_steps=30)
    s = locate('alphabet_soup_1')
    move_to([s['pos'][0], s['pos'][1], s['top_z'] - 0.030], max_steps=50)
    close_gripper()
    print('grasp2', check_grasp('alphabet_soup_1'))
move_to([s['pos'][0], s['pos'][1], 0.70], max_steps=40)
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.13], max_steps=80)
open_gripper()
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.20], max_steps=40)
print('after soup', checks())
```
