---
memory_id: "orchCVimg_t00_i02_D_j024_i02_r00"
hash: "40f3a3a83bb7"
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
event_id: "orchCVimg_t00_i02_D_j024_i02_e00"
evidence: "raw/D_j024_i02"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed to 5.5cm at the alphabet soup can but it did not lift; alphabet soup can 2cm ahead, 4cm below of gripper; fingers touched it; phase grasp, t=1.9s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (5 failures in a row), opened, backed up 18cm and came back (10cm behind, 7cm left, 3cm above net), closed again but missed, moved 25cm behind, 6cm left, 21cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 16.5s.
Result: recovered in 16.5s.
Orchestrator saw: FRONT: upright red/green tomato-sauce can at centre (~195,205), alphabet soup can lying on its side to the left, basket at right appears empty; gripper closed and empty above the table.
Orchestrator reason: Subtask #1: tomato sauce is the upright red/green can at table centre; grasp it by its top rim and drop it into the basket. Alphabet soup is lying on its side (was knocked over) - handle later if steps remain.
Code that worked (code_skills):
```python
open_gripper()
t = locate('tomato_sauce_1')
p = t['pos']; tz = t['top_z']
print('tomato', p, tz)
move_to([p[0], p[1], tz + 0.07], max_steps=40)
t = locate('tomato_sauce_1')
p = t['pos']; tz = t['top_z']
move_to([p[0], p[1], tz - 0.020], max_steps=40)
close_gripper()
ok = check_grasp('tomato_sauce_1')
print('tomato close1', ok)
if not ok:
    open_gripper()
    t = locate('tomato_sauce_1')
    p = t['pos']; tz = t['top_z']
    move_to([p[0], p[1], tz + 0.06], max_steps=25)
    move_to([p[0], p[1], tz - 0.033], max_steps=40)
    close_gripper()
    ok = check_grasp('tomato_sauce_1')
    print('tomato close2', ok)
move_to([p[0], p[1], tz + 0.14], max_steps=30)
print('lifted', check_grasp('tomato_sauce_1'))
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.12], max_steps=60)
open_gripper()
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.18], max_steps=25)
print('checks', checks())
```
