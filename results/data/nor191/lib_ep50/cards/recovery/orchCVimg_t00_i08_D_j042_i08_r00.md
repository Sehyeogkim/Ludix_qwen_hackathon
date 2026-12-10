---
memory_id: "orchCVimg_t00_i08_D_j042_i08_r00"
hash: "fb84131bca33"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "collision"
target_object: "alphabet_soup_1"
situation_key: "collision"
method: "code_skills"
motion: "retreat_and_retry"
recovered: true
final_success: false
utility: 0.7157
event_id: "orchCVimg_t00_i08_D_j042_i08_e00"
evidence: "raw/D_j042_i08"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: milk carton was knocked over by the fingers without being grasped (moved 9cm ahead, 6cm right, 2cm below) (not a task object); phase approach, t=8.1s; recovered later (collision or push, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after bumping it, opened, backed up 18cm and came back (20cm behind, 11cm left, 2cm below net), regrasped and lifted the alphabet soup can, recovered in 5.8s.
Result: recovered in 5.85s.
Orchestrator saw: FRONT: soup can upright just left of centre under the arm (~px 103,197), milk carton knocked flat at front-left, tomato sauce lying flat mid-table (~px 210,255), basket empty on the right; WRIST: empty open gripper right above the fallen milk carton.
Orchestrator reason: The last grasp macro used a stale/wrong locate ([0.10,-0.23]) and drove into the milk/base area, knocking the milk over. The FRONT image shows the alphabet soup can still UPRIGHT at image px ~(103,197), matching the scene locate [-0.117,-0.155, top 0.517]. I will back up high, re-localise the can with a pixel pick cross-checked against locate, descend straight onto the can body and close, then lift and drop into the basket.
Code that worked (code_skills):
```python
open_gripper()
move_to([0.02, -0.10, 0.70], max_steps=40)
px = locate_px(103, 197, 'front')
s = locate('alphabet_soup_1')
print('px', px['pos'], 'locate', s['pos'], s['top_z'])
tx = px['pos'][0]
ty = px['pos'][1]
tz = s['top_z']
if abs(tz - px['pos'][2]) > 0.06:
    tz = px['pos'][2]
print('target', tx, ty, tz)
move_to([tx, ty, tz + 0.10], max_steps=35)
move_to([tx, ty, tz - 0.022], max_steps=45)
close_gripper()
print('close1', check_grasp('alphabet_soup_1'))
if not check_grasp('alphabet_soup_1'):
    open_gripper()
    move_to([tx, ty, tz + 0.12], max_steps=30)
    move_to([tx, ty, tz - 0.035], max_steps=45)
    close_gripper()
    print('close2', check_grasp('alphabet_soup_1'))
move_to([tx, ty, 0.68], max_steps=35)
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.12], max_steps=70)
open_gripper()
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.18], max_steps=25)
print('soup checks', checks())
```
