---
memory_id: "orchCVimg_t00_i17_D_j021_i17_r00"
hash: "7597b75287b4"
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
utility: 0.9004
event_id: "orchCVimg_t00_i17_D_j021_i17_e00"
evidence: "raw/D_j021_i17"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the alphabet soup can but it did not lift; alphabet soup can 2cm ahead, 1cm left, 6cm below of gripper; no finger contact; phase grasp, t=5.8s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 5cm and came back (3cm below net), regrasped and lifted the alphabet soup can, recovered in 3.1s.
Result: recovered in 3.1s.
Orchestrator saw: FRONT: alphabet soup can still upright on the table under the arm, basket empty at right; WRIST: round can top centered just below/left of the closed empty fingers, i.e. gripper stopped too high.
Orchestrator reason: Gripper closed ~1.5 cm above the can top (eef z 0.5325 vs can top 0.5171), so fingers straddled empty air. Wrist view shows the soup can directly under the fingers but slightly left; re-approach centered and descend ~2 cm below the can top so the fingers wrap the can body, then close, verify lift, and drop into the basket.
Code that worked (code_skills):
```python
open_gripper()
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
move_to([-0.11, -0.16, 0.66], max_steps=40)
print('lifted holding', check_grasp('alphabet_soup_1'), locate('alphabet_soup_1')['pos'])
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.12], max_steps=80)
open_gripper()
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.18], max_steps=40)
print('soup checks', checks())
```
