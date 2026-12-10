---
memory_id: "orchCVimg_t00_i38_D_j013_i38_r00"
hash: "f833d538c29e"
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
event_id: "orchCVimg_t00_i38_D_j013_i38_e00"
evidence: "raw/D_j013_i38"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: no.
Failure: gripper closed fully on nothing at the butter box but it did not lift; butter box 2cm below of gripper; no finger contact; phase grasp, t=7.3s (grasp failure, butter; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp (8 failures in a row), not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: gripper empty and closed just left of centre; tomato sauce can is lying flat on the table near centre, milk carton and dressing bottle upright behind it, basket at right with a dark item inside. WRIST: empty closed fingers over bare table, orange-juice carton flat to the right.
Orchestrator reason: Only 84 steps left and the tomato sauce can is lying flat on the table right under the gripper (FRONT: small flat orange/red can at table centre; WRIST: gripper empty, closed). Two blind closes already missed it, so I do one calibrated top-down grasp on the lying can (aim at its mid-height, not above it) and then a single fast carry-and-release over the basket, cutting all verification/retry branches to fit the remaining budget.
Code tried (did not recover) (code_skills):
```python
open_gripper()
t = locate('tomato_sauce_1')
print('tomato', t['pos'], t['top_z'])
move_to([t['pos'][0], t['pos'][1], t['top_z'] + 0.03], max_steps=22)
t = locate('tomato_sauce_1')
move_to([t['pos'][0], t['pos'][1], t['top_z'] - 0.025], max_steps=22)
close_gripper()
print('hold', check_grasp('tomato_sauce_1'))
b = locate('basket_1')
move_to([b['pos'][0], b['pos'][1], b['top_z'] + 0.10], max_steps=45)
open_gripper()
print('final', checks())
```
