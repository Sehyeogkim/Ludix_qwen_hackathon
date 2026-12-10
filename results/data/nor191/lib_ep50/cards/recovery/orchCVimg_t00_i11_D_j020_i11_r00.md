---
memory_id: "orchCVimg_t00_i11_D_j020_i11_r00"
hash: "37ae20599e44"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_mid"
method: "code_skills"
motion: "retreat_and_retry"
recovered: true
final_success: true
utility: 0.8991
event_id: "orchCVimg_t00_i11_D_j020_i11_e00"
evidence: "raw/D_j020_i11"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 2cm left, 6cm below of gripper; no finger contact; phase grasp, t=2.0s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 7cm and came back (4cm ahead, 2cm left, 4cm below net), regrasped and lifted the alphabet soup can, recovered in 3.4s.
Result: recovered in 3.35s.
Orchestrator saw: FRONT: gripper hovering just above the small can left of centre (alphabet soup), gripper empty and closed; tomato sauce can sits mid-table, basket at right. WRIST: the soup can lid is directly beneath the fingers, slightly left of centre, fingers clearly above it.
Orchestrator reason: Grasp closed on nothing: eef was at z=0.539, ~2cm above the soup can top (0.517), so fingers closed above the can. Reopen, refine the can centre from the FRONT detection, descend to below the can top so the fingers straddle the body, close, verify, then carry to the basket.
Code that worked (code_skills):
```python
open_gripper()
c = locate('alphabet_soup_1')
tx, ty = c['pos'][0], c['pos'][1]
d = detect('alphabet_soup_1')
print('detect', d)
if d.get('found'):
    b = d['box_px']
    u = int((b[0] + b[2]) / 2)
    v = int((b[1] + b[3]) / 2)
    p = locate_px(u, v, cam='front')
    print('px point', p)
    if p and p.get('pos'):
        tx, ty = p['pos'][0], p['pos'][1]
tz = top_z('alphabet_soup_1')
print('target', tx, ty, tz)
move_to([tx, ty, tz + 0.10], max_steps=60)
move_to([tx, ty, tz - 0.025], max_steps=60)
close_gripper()
print('grasp1', check_grasp())
if not check_grasp():
    open_gripper()
    move_to([tx, ty, tz + 0.10], max_steps=50)
    move_to([tx, ty, tz - 0.035], max_steps=60)
    close_gripper()
    print('grasp2', check_grasp())
if not check_grasp():
    open_gripper()
    move_to([tx, ty, tz + 0.12], max_steps=50)
    grasp('alphabet_soup_1')
    print('grasp macro retry', check_grasp())
if check_grasp():
    move_to([tx, ty, tz + 0.16], max_steps=50)
    place_in('basket_1', height=0.12)
    move_to([-0.05, 0.10, 0.72], max_steps=50)
print('subtask0 checks', checks())
```
