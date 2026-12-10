---
memory_id: "orchCVimg_t00_i24_D_j037_i24_r00"
hash: "947404010fb1"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "grasp_miss"
method: "code_skills"
motion: "retreat_and_retry"
recovered: true
final_success: false
utility: 0.7232
event_id: "orchCVimg_t00_i24_D_j037_i24_e00"
evidence: "raw/D_j037_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 6cm behind, 8cm left, 2cm below of gripper; no finger contact; phase grasp, t=1.6s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 11cm and came back (6cm behind, 7cm left net), regrasped and lifted the tomato sauce can, recovered in 3.7s.
Result: recovered in 3.7s.
Orchestrator saw: FRONT: gripper closed and empty hovering over the milk/soup cluster; the alphabet soup can (red-green label) stands just right of the gripper, tomato sauce can small in front, basket empty on the right. WRIST: empty closed fingers over the table, butter and milk visible, no object between fingers.
Orchestrator reason: Grasp miss: the previous attempt mixed a pixel-derived xy (-0.046,-0.035) with the soup's top_z, so the fingers closed ~7cm away from the can. Recovery per memory card: open, re-locate the soup by name, descend on its own xy with top_z-0.018, verify grasp, retry deeper if empty, then lift and drop into the basket.
Code that worked (code_skills):
```python
open_gripper()
move_to([-0.06, -0.03, 0.62], max_steps=30)
s = locate('alphabet_soup_1')
print('soup', s['pos'], s['top_z'])
move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.07], max_steps=40)
s = locate('alphabet_soup_1')
move_to([s['pos'][0] - 0.005, s['pos'][1], s['top_z'] - 0.018], max_steps=50)
close_gripper()
print('close1', check_grasp('alphabet_soup_1'))
if not check_grasp('alphabet_soup_1'):
    open_gripper()
    s = locate('alphabet_soup_1')
    move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.06], max_steps=30)
    move_to([s['pos'][0], s['pos'][1], s['top_z'] - 0.030], max_steps=50)
    close_gripper()
    print('close2', check_grasp('alphabet_soup_1'))
if not check_grasp('alphabet_soup_1'):
    open_gripper()
    s = locate('alphabet_soup_1')
    move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.06], max_steps=30)
    move_to([s['pos'][0] + 0.005, s['pos'][1] + 0.005, s['top_z'] - 0.025], max_steps=50)
    close_gripper()
    print('close3', check_grasp('alphabet_soup_1'))
move_to([-0.11, -0.16, 0.66], max_steps=40)
print('lifted holding', check_grasp('alphabet_soup_1'))
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.12], max_steps=80)
open_gripper()
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.18], max_steps=40)
print('soup checks', checks())
```
