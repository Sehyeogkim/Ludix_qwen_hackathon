---
memory_id: "orchCVimg_t00_i33_D_j015_i33_r00"
hash: "24cab3579b5a"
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
utility: 0.6917
event_id: "orchCVimg_t00_i33_D_j015_i33_e00"
evidence: "raw/D_j015_i33"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 1cm ahead, 2cm left, 18cm below of gripper; fingers touched it; phase grasp, t=2.4s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 4cm and came back (4cm behind, 22cm left, 15cm below net), regrasped and lifted the tomato sauce can, recovered in 10.2s.
Result: recovered in 10.2s.
Orchestrator saw: FRONT: basket at right appears to hold the soup can already; the red/green tomato sauce can stands upright mid-table right of the milk carton; gripper is open and hovering above the old soup spot. WRIST: empty fingers over a can lid, no object held.
Orchestrator reason: Subtask 2: pick the tomato sauce can (red/green label, right of the milk carton) and drop it into the basket. Reuse the validated grasp + re-grasp recovery pattern from memory, with re-locate before each descent and a grasp check before lifting.
Code that worked (code_skills):
```python
open_gripper()
s = locate('tomato_sauce_1')
print('sauce', s['pos'], s['top_z'])
move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.07], max_steps=40)
s = locate('tomato_sauce_1')
move_to([s['pos'][0] - 0.005, s['pos'][1], s['top_z'] - 0.020], max_steps=50)
close_gripper()
print('close1', check_grasp('tomato_sauce_1'))
if not check_grasp('tomato_sauce_1'):
    open_gripper()
    s = locate('tomato_sauce_1')
    move_to([s['pos'][0], s['pos'][1], s['top_z'] + 0.06], max_steps=30)
    s = locate('tomato_sauce_1')
    move_to([s['pos'][0], s['pos'][1], s['top_z'] - 0.032], max_steps=50)
    close_gripper()
    print('close2', check_grasp('tomato_sauce_1'))
move_to([s['pos'][0], s['pos'][1], 0.66], max_steps=40)
print('lifted', check_grasp('tomato_sauce_1'))
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.12], max_steps=80)
open_gripper()
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.18], max_steps=30)
print('sauce checks', checks())
```
