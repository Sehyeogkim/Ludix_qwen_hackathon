---
memory_id: "orchCVimg_t00_i01_D_j010_i01_r00"
hash: "a63c2137d4f7"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "tomato_sauce_1"
situation_key: "collision"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.8129
event_id: "orchCVimg_t00_i01_D_j010_i01_e00"
evidence: "raw/D_j010_i01"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: orange juice carton was knocked over by the fingers without being grasped (moved 6cm ahead) (not a task object); phase approach, t=1.8s; recovered later (collision or push, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it (3 failures in a row), closed again but missed, moved 25cm behind, 16cm left, 24cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 6.4s.
Result: recovered in 6.4s.
Orchestrator saw: FRONT: gripper is empty and parked right/front; the alphabet soup can sits mid-table partly behind the milk carton, another can (tomato sauce) to its right, basket empty at right. WRIST shows no object between the fingers.
Orchestrator reason: VLA closed on nothing (grasp_miss). Recover with the memory pattern: open, re-locate the alphabet soup can (use detector pixel if locate is stale/occluded by the milk carton), descend to just below its top, close, verify, retry deeper, then lift and drop into the basket.
Code that worked (code_skills):
```python
open_gripper()
s = locate('alphabet_soup_1')
p = list(s['pos']); tz = s['top_z']
d = detect('alphabet soup can')
print('det', d)
if d.get('found') and d.get('mask_area', 0) > 120:
    b = d['box_px']
    u = int((b[0] + b[2]) / 2); v = int(b[1] + 8)
    q = locate_px(u, v, cam='front')
    if q and q.get('pos'):
        p = list(q['pos']); tz = max(tz, p[2])
print('target', p, tz)
move_to([p[0], p[1], tz + 0.08], max_steps=40)
s = locate('alphabet_soup_1')
if s and s.get('pos'):
    p = list(s['pos']); tz = s['top_z']
move_to([p[0] - 0.005, p[1], tz - 0.018], max_steps=50)
close_gripper()
ok = check_grasp('alphabet_soup_1')
print('close1', ok)
if not ok:
    open_gripper()
    s = locate('alphabet_soup_1')
    if s and s.get('pos'):
        p = list(s['pos']); tz = s['top_z']
    move_to([p[0], p[1], tz + 0.06], max_steps=30)
    move_to([p[0], p[1], tz - 0.032], max_steps=50)
    close_gripper()
    ok = check_grasp('alphabet_soup_1')
    print('close2', ok)
move_to([p[0], p[1] - 0.05, 0.68], max_steps=40)
print('holding', check_grasp('alphabet_soup_1'))
bk = locate('basket_1')
move_to([bk['pos'][0], bk['pos'][1], bk['top_z'] + 0.12], max_steps=80)
open_gripper()
move_to([bk['pos'][0], bk['pos'][1], bk['top_z'] + 0.18], max_steps=30)
print('soup checks', checks())
```
