---
memory_id: "orchCVimg_t00_i21_D_j047_i21_r00"
hash: "b5f8c52cb30d"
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
utility: 0.7054
event_id: "orchCVimg_t00_i21_D_j047_i21_e00"
evidence: "raw/D_j047_i21"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed to 0.9cm at the alphabet soup can but it did not lift; alphabet soup can 1cm ahead, 5cm below of gripper; fingers touched it; phase grasp, t=2.6s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 13cm and came back (4cm behind, 24cm left, 4cm below net), regrasped and lifted the tomato sauce can, recovered in 7.2s.
Result: recovered in 7.25s.
Orchestrator saw: FRONT: basket on the right appears empty; two cans still on the table (one near the milk box, one mid-table) plus boxes; WRIST: a can directly beneath the open gripper, so the alphabet soup was not actually deposited in the basket.
Orchestrator reason: Subtask #2: grasp tomato sauce and drop it in the basket; the soup check is still false and the wrist view shows a can still under the gripper, so I will also re-place the alphabet soup afterwards if needed. Using the memory's two-step grasp recovery pattern.
Code that worked (code_skills):
```python
open_gripper()

def pick_can(name):
    s = locate(name)
    x, y = s['pos'][0], s['pos'][1]
    print(name, s['pos'], s['top_z'])
    move_to([x, y, 0.66], max_steps=50)
    s = locate(name)
    x, y = s['pos'][0], s['pos'][1]
    move_to([x, y, s['top_z'] - 0.040], max_steps=60)
    close_gripper()
    ok = check_grasp(name)
    print('grasp1', name, ok)
    if not ok:
        open_gripper()
        s = locate(name)
        x, y = s['pos'][0], s['pos'][1]
        move_to([x, y, s['top_z'] + 0.06], max_steps=30)
        move_to([x, y, s['pos'][2] - 0.005], max_steps=60)
        close_gripper()
        ok = check_grasp(name)
        print('grasp2', name, ok)
    move_to([x, y, 0.68], max_steps=50)
    return ok

def drop_in_basket():
    b = locate('basket_1')
    print('basket', b['pos'], b['top_z'])
    move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.13], max_steps=90)
    open_gripper()
    move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.20], max_steps=40)

pick_can('tomato_sauce_1')
drop_in_basket()
print('after tomato', checks())

c = checks()
if not c.get('in alphabet_soup_1 basket_1_contain_region', False):
    pick_can('alphabet_soup_1')
    drop_in_basket()
print('final', checks())
```
