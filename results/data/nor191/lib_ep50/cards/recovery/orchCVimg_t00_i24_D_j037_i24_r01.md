---
memory_id: "orchCVimg_t00_i24_D_j037_i24_r01"
hash: "1054213241d7"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "butter_1"
situation_key: "grasp_miss"
method: "code_skills"
motion: "other"
recovered: false
final_success: false
utility: 0.3417
event_id: "orchCVimg_t00_i24_D_j037_i24_e01"
evidence: "raw/D_j037_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed in mid-air 15cm away from the butter box; nothing was grasped; butter box 14cm ahead, 1cm right, 3cm below of gripper; phase grasp, t=11.0s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: basket at right with a red-orange can tilted against its right rim, soup can inside; gripper empty and high above the basket. WRIST: looking straight down into the basket, one can lying high/tilted near the rim, left-front interior empty.
Orchestrator reason: Tomato sauce was released over the basket rim and is now leaning on the right rim (visible in FRONT/wrist), so the contain check is false; re-grasp it and release it lower over the basket's free left/front interior, away from the soup can.
Code tried (did not recover) (code_skills):
```python
open_gripper()
d = detect('tomato_sauce_1')
print('detect', d)
o = locate('tomato_sauce_1')
print('sauce', o['pos'], o['top_z'])
move_to([o['pos'][0], o['pos'][1], o['top_z'] + 0.06], max_steps=35)
o = locate('tomato_sauce_1')
move_to([o['pos'][0], o['pos'][1], o['top_z'] - 0.022], max_steps=40)
close_gripper()
print('grasp', check_grasp('tomato_sauce_1'))
if check_grasp('tomato_sauce_1'):
    move_to([o['pos'][0], o['pos'][1], 0.66], max_steps=30)
    b = locate('basket_1')
    tx = b['pos'][0] - 0.025
    ty = b['pos'][1] - 0.030
    move_to([tx, ty, b['top_z'] + 0.09], max_steps=45)
    move_to([tx, ty, b['top_z'] + 0.05], max_steps=25)
    open_gripper()
    move_to([tx, ty, b['top_z'] + 0.14], max_steps=25)
else:
    open_gripper()
    o = locate('tomato_sauce_1')
    move_to([o['pos'][0], o['pos'][1], o['top_z'] + 0.05], max_steps=25)
    move_to([o['pos'][0], o['pos'][1], o['top_z'] - 0.032], max_steps=35)
    close_gripper()
    if check_grasp('tomato_sauce_1'):
        b = locate('basket_1')
        move_to([b['pos'][0] - 0.025, b['pos'][1] - 0.030, b['top_z'] + 0.07], max_steps=45)
        open_gripper()
print('checks', checks())
```
