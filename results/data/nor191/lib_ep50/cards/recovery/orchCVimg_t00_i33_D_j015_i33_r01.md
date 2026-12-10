---
memory_id: "orchCVimg_t00_i33_D_j015_i33_r01"
hash: "de5f6eef1996"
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
event_id: "orchCVimg_t00_i33_D_j015_i33_e01"
evidence: "raw/D_j015_i33"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the butter box but it did not lift; butter box 2cm below of gripper; no finger contact; phase grasp, t=17.0s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (2 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: gripper closed and empty hovering over the flat butter box at front-center; basket at right still empty; standing cans/cartons at left untouched. WRIST: only the butter box top between the fingers, confirming the last grasp targeted the wrong object.
Orchestrator reason: Empty-close anomaly: the previous descent targeted a pixel that was not the tomato sauce (wrist shows the gripper over the flat butter box). Re-locate the tomato sauce from the front camera, grasp it with the proven top_z-0.018 descend pattern and one deeper retry, then drop it into the basket. Only ~166 steps remain, so keep moves short.
Code tried (did not recover) (code_skills):
```python
open_gripper()
s = locate('tomato_sauce_1')
print('sauce', s['pos'], s['top_z'])
move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.06], max_steps=30)
s = locate('tomato_sauce_1')
move_to([s['pos'][0], s['pos'][1], s['top_z'] - 0.018], max_steps=35)
close_gripper()
print('close1', check_grasp('tomato_sauce_1'))
if not check_grasp('tomato_sauce_1'):
    open_gripper()
    s = locate('tomato_sauce_1')
    move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.05], max_steps=20)
    s = locate('tomato_sauce_1')
    move_to([s['pos'][0], s['pos'][1], s['top_z'] - 0.030], max_steps=30)
    close_gripper()
    print('close2', check_grasp('tomato_sauce_1'))
move_to([s['pos'][0], s['pos'][1], 0.66], max_steps=25)
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.10], max_steps=45)
open_gripper()
print('sauce checks', checks())
```
