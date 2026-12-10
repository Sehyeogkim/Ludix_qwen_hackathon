---
memory_id: "orchCVimg_t00_i26_D_j007_i26_r00"
hash: "951e349fb45c"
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
utility: 0.8996
event_id: "orchCVimg_t00_i26_D_j007_i26_e00"
evidence: "raw/D_j007_i26"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 2cm left, 7cm below of gripper; no finger contact; phase grasp, t=2.0s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 6cm and came back (1cm ahead, 2cm left, 4cm below net), regrasped and lifted the alphabet soup can, recovered in 3.2s.
Result: recovered in 3.25s.
Orchestrator saw: FRONT: gripper empty and hovering just above the soup can near the milk carton; basket empty at right. WRIST: the round soup can top sits just below/left of the closed fingertips, i.e. small XY offset caused the miss.
Orchestrator reason: Grasp macro closed on nothing; wrist view shows the alphabet soup can directly under the gripper but slightly offset, so re-localize with a wrist pixel and do a precise open-descend-close, then place in basket.
Code that worked (code_skills):
```python
open_gripper()
c = locate('alphabet_soup_1')
tx, ty = c['pos'][0], c['pos'][1]
tz = top_z('alphabet_soup_1')
pt = locate_px(150, 240, cam='wrist')
print('wrist point', pt, 'locate', c)
if pt and pt.get('pos'):
    wx, wy = pt['pos'][0], pt['pos'][1]
    if abs(wx - tx) < 0.06 and abs(wy - ty) < 0.06:
        tx, ty = wx, wy
print('target', tx, ty, tz)
move_to([tx, ty, tz + 0.10], max_steps=50)
move_to([tx, ty, tz - 0.02], max_steps=50)
close_gripper()
print('grasp1', check_grasp())
if not check_grasp():
    open_gripper()
    move_to([tx, ty, tz + 0.10], max_steps=40)
    ok = grasp('alphabet_soup_1')
    print('macro retry', ok, check_grasp())
if check_grasp():
    move_to([tx, ty, tz + 0.16], max_steps=40)
    place_in('basket_1', height=0.12)
    move_to([-0.02, 0.18, 0.74], max_steps=40)
print('subtask0 checks', checks())
```
