---
memory_id: "orchCVimg_t00_i42_D_j028_i42_r00"
hash: "be85ae3d091c"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1"
method: "code_skills"
motion: "retreat_and_retry"
recovered: true
final_success: true
utility: 0.8935
event_id: "orchCVimg_t00_i42_D_j028_i42_e01"
evidence: "raw/D_j028_i42"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the tomato sauce can but it did not lift; tomato sauce can 5cm below of gripper; no finger contact; phase grasp, t=8.2s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 8cm and came back (12cm behind, 41cm right, 3cm below net), regrasped and lifted the alphabet soup can, recovered in 7.5s.
Result: recovered in 7.55s.
Orchestrator saw: FRONT: dark soup can now sits inside the woven basket at right; a red/orange tomato-sauce can lies on its side on the table centre (~222,256); gripper open and empty at left over other boxes. WRIST: empty fingers over bare table with a cream-cheese box below.
Orchestrator reason: Subtask 0 done (soup can visible inside the basket). The tomato sauce can is lying flat on the table centre (orange/red cylinder on its side, ~pixel 222,256), so its top_z is barely above its centre; I must grasp it at mid-height, not 2 cm below the top. Fresh locate plus a pixel fallback, descend to centre height, close, verify, lift clear and drop into the basket. ~250 steps of the 267 left.
Code that worked (code_skills):
```python
open_gripper()
try:
    t = locate('tomato_sauce_1')
    tp = t['pos']
except Exception:
    tp = locate_px(222, 256, 'front')['pos']
print('sauce at', tp)
move_to([tp[0], tp[1], tp[2] + 0.09], max_steps=40)
move_to([tp[0], tp[1], tp[2] + 0.005], max_steps=40)
close_gripper()
print('hold1', check_grasp('tomato_sauce_1'))
if not check_grasp('tomato_sauce_1'):
    open_gripper()
    t2 = locate('tomato_sauce_1')
    move_to([t2['pos'][0], t2['pos'][1], t2['pos'][2] + 0.06], max_steps=25)
    move_to([t2['pos'][0], t2['pos'][1], t2['pos'][2] - 0.005], max_steps=35)
    close_gripper()
    print('hold2', check_grasp('tomato_sauce_1'))
move_to([tp[0], tp[1] - 0.04, 0.66], max_steps=35)
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.12], max_steps=70)
open_gripper()
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.18], max_steps=25)
print('final checks', checks())
```
