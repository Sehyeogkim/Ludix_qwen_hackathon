---
memory_id: "orchCVimg_t00_i15_D_j005_i15_r00"
hash: "16ea767d3a54"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_mid"
method: "code_skills"
motion: "retreat_and_retry"
recovered: true
final_success: false
utility: 0.7994
event_id: "orchCVimg_t00_i15_D_j005_i15_e00"
evidence: "raw/D_j005_i15"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 2cm ahead, 2cm left, 7cm below of gripper; no finger contact; phase grasp, t=1.9s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 7cm and came back (1cm ahead, 2cm left, 4cm below net), regrasped and lifted the alphabet soup can, recovered in 3.3s.
Result: recovered in 3.3s.
Orchestrator saw: FRONT: gripper hovering just above the blue alphabet-soup can behind the milk carton, tomato sauce can still on the table to the right, basket empty at right. WRIST: grey can lid directly under but slightly left of the closed empty fingers.
Orchestrator reason: Grasp closed on air just above the alphabet soup can: the wrist view shows the can lid slightly left/below the fingers, so the calibrated grasp point was offset. I will re-open, re-target the can top using a wrist depth pixel, descend onto the can body and close, with a grasp-macro retry as fallback, then place it in the basket.
Code that worked (code_skills):
```python
open_gripper()
pt = locate_px(140, 235, cam='wrist')
print('wrist can point', pt)
c = locate('alphabet_soup_1')
print('soup locate', c)
tx, ty = c['pos'][0], c['pos'][1]
if pt and pt.get('pos'):
    tx, ty = pt['pos'][0], pt['pos'][1]
tz = top_z('alphabet_soup_1')
print('target', tx, ty, tz)
move_to([tx, ty, tz + 0.10])
move_to([tx, ty, tz - 0.02])
close_gripper()
print('grasp1', check_grasp())
if not check_grasp():
    open_gripper()
    move_to([tx, ty, tz + 0.10])
    ok = grasp('alphabet_soup_1')
    print('grasp macro retry', ok, check_grasp())
if check_grasp():
    move_to([tx, ty, tz + 0.15])
    place_in('basket_1', height=0.12)
    move_to([0.00, 0.18, 0.72])
print('subtask0 checks', checks())
```
