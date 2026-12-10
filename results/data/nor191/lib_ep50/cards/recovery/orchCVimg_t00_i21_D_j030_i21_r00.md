---
memory_id: "orchCVimg_t00_i21_D_j030_i21_r00"
hash: "ce3baf8470dd"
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
utility: 0.9179
event_id: "orchCVimg_t00_i21_D_j030_i21_e00"
evidence: "raw/D_j030_i21"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 1cm ahead, 2cm left, 20cm below of gripper; fingers touched it; phase grasp, t=2.5s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 4cm ahead, 3cm left, 17cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 7.5s.
Result: recovered in 7.5s.
Orchestrator saw: FRONT: gripper hovering just above/at the blue alphabet-soup can near the milk carton, can still upright; tomato sauce can stands free at centre-right, basket empty on the right. WRIST: the soup can's lid is directly under the open fingers, slightly off-centre to the left.
Orchestrator reason: Gripper is jammed right at the soup can's rim (eef z 0.516 vs top 0.526) and the grasp macro blocked; earlier attempt closed on empty air, i.e. a lateral alignment miss. Per memory, open, back well up, re-localise the can centre from the image, then descend straight down and close on the can body.
Code that worked (code_skills):
```python
open_gripper()
move_to([-0.0945, -0.1948, 0.65], max_steps=40)
s = locate('alphabet_soup_1')
print('soup', s['pos'], s['top_z'])
move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.10], max_steps=40)
d = detect('alphabet_soup_1')
cx, cy = s['pos'][0], s['pos'][1]
if d.get('found'):
    b = d['box_px']
    u = int((b[0] + b[2]) / 2)
    v = int(b[1] + 0.45 * (b[3] - b[1]))
    p = locate_px(u, v, 'front')
    print('px refine', u, v, p)
    if p.get('pos') and abs(p['pos'][2] - s['pos'][2]) < 0.08:
        cx, cy = p['pos'][0], p['pos'][1]
print('target xy', cx, cy)
move_to([cx, cy, s['top_z'] + 0.06], max_steps=35)
move_to([cx, cy, s['top_z'] - 0.020], max_steps=45)
close_gripper()
ok = check_grasp('alphabet_soup_1')
print('close1', ok)
if not ok:
    open_gripper()
    move_to([cx, cy, s['top_z'] + 0.09], max_steps=30)
    s2 = locate('alphabet_soup_1')
    cx, cy = s2['pos'][0], s2['pos'][1]
    move_to([cx, cy, s2['top_z'] - 0.032], max_steps=45)
    close_gripper()
    ok = check_grasp('alphabet_soup_1')
    print('close2', ok)
if ok:
    p = locate('alphabet_soup_1')['pos']
    move_to([p[0], p[1], 0.68], max_steps=40)
    b = locate('basket_1')
    move_to([b['pos'][0] - 0.02, b['pos'][1], b['top_z'] + 0.13], max_steps=70)
    open_gripper()
    move_to([b['pos'][0] - 0.02, b['pos'][1], b['top_z'] + 0.19], max_steps=30)
print('soup checks', checks())
```
