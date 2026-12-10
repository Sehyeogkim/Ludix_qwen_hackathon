---
memory_id: "orchCVimg_t00_i30_D_j008_i30_r00"
hash: "ef391fee571c"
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
event_id: "orchCVimg_t00_i30_D_j008_i30_e00"
evidence: "raw/D_j008_i30"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the butter box but it did not lift; butter box 4cm ahead, 8cm below of gripper; no finger contact; phase grasp, t=12.6s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (3 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: gripper closed and empty above mid-table; tomato sauce can upright right of the milk carton near the basket, alphabet soup can occluded behind the milk; basket empty. WRIST: only table, butter and milk visible, nothing between the fingers.
Orchestrator reason: The VLA closed the gripper on nothing (grasp_miss) and neither object is in the basket; the tomato sauce can is visible upright on the table, so I will reposition above its perceived top and retry a scripted top-down grasp with a pixel-based fallback, then place it in the basket, following the memory recovery pattern.
Code tried (did not recover) (code_skills):
```python
open_gripper()
d = detect('tomato sauce')
print('detect', d)
p = locate('tomato_sauce_1')['pos']
tz = top_z('tomato_sauce_1')
print('sauce', p, tz)
move_to([p[0], p[1], tz + 0.10], max_steps=50)
move_to([p[0], p[1], tz - 0.02], max_steps=50)
close_gripper()
if not check_grasp('tomato_sauce_1'):
    open_gripper()
    d = detect('tomato sauce')
    if d['found']:
        u = (d['box_px'][0] + d['box_px'][2]) / 2.0
        v = (d['box_px'][1] + d['box_px'][3]) / 2.0
        q = locate_px(u, v, 'front')['pos']
        print('px', q)
        move_to([q[0], q[1], q[2] + 0.10], max_steps=50)
        move_to([q[0], q[1], q[2] - 0.01], max_steps=50)
        close_gripper()
print('sauce held:', check_grasp('tomato_sauce_1'))
place_in('basket_1', height=0.12)
open_gripper()
b = locate('basket_1')['pos']
move_to([b[0], b[1], b[2] + 0.18], max_steps=50)
print(checks())
```
