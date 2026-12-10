---
memory_id: "orchCVimg_t00_i43_D_j001_i43_r00"
hash: "7a7ad6dd842b"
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
utility: 0.9342
event_id: "orchCVimg_t00_i43_D_j001_i43_e00"
evidence: "raw/D_j001_i43"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 1cm ahead, 22cm below of gripper; fingers touched it; phase grasp, t=4.5s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 20cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 4.2s.
Result: recovered in 4.25s.
Orchestrator saw: FRONT: gripper empty and raised above the left can area; alphabet soup can still standing on the table at the same spot, tomato sauce can upright mid-table, basket empty on the right. WRIST: a can lid directly centred below the closed empty fingers, confirming the soup is right beneath the gripper and upright.
Orchestrator reason: Soup can slipped during the lift because the fingers closed too high (z=0.5176 vs top 0.5326, only the rim). It is back on the table right under the gripper (wrist view shows the can lid centred). Re-grasp lower on the can body (z~0.485 as in the memory card that worked), lift in small increments, then carry high over the basket and release.
Code that worked (code_skills):
```python
open_gripper()
s = locate('alphabet_soup_1')
print('soup', s)
x, y = s['pos'][0], s['pos'][1]
tz = top_z('alphabet_soup_1')
gz = tz - 0.033
print('grasp z', gz)
move_to([x, y, 0.64], max_steps=60)
move_to([x, y, gz + 0.04], max_steps=50)
move_to([x, y, gz], max_steps=60)
close_gripper()
print('hold?', check_grasp('alphabet_soup_1'), check_grasp())
if not check_grasp('alphabet_soup_1'):
    open_gripper()
    s = locate('alphabet_soup_1')
    x, y = s['pos'][0], s['pos'][1]
    move_to([x, y, 0.62], max_steps=50)
    move_to([x, y, top_z('alphabet_soup_1') - 0.040], max_steps=60)
    close_gripper()
    print('retry hold?', check_grasp('alphabet_soup_1'))
move_to([x, y, 0.58], max_steps=40)
move_to([x, y, 0.68], max_steps=50)
b = locate('basket_1')
print('basket', b)
bx, by = b['pos'][0], b['pos'][1]
move_to([bx, by, 0.70], max_steps=90)
open_gripper()
move_to([bx, by, 0.75], max_steps=40)
move_to([-0.06, 0.10, 0.72], max_steps=50)
print('after soup', checks())
```
