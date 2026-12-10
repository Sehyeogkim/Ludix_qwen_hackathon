---
memory_id: "orchCVimg_t00_i45_D_j000_i45_r02"
hash: "027e4fe83e8d"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "vla"
motion: "retreat_and_retry"
recovered: false
final_success: false
utility: 0.0673
event_id: "orchCVimg_t00_i45_D_j000_i45_e02"
evidence: "raw/D_j000_i45"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: medium. Recovered after failure: no.
Failure: gripper closed in mid-air 20cm away from the alphabet soup can; nothing was grasped; alphabet soup can 5cm ahead, 19cm below of gripper; phase grasp, t=13.5s (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp (3 failures in a row), opened, backed up 8cm and came back (1cm ahead, 2cm below net), closed again but missed, adjusted 1cm behind, closed again but missed, not recovered before the episode ended.
Result: not recovered.
Orchestrator saw: FRONT: a red/green-labelled can lies on its side just in front of the basket at right, a second small can stands upright at table center, salad dressing bottle and boxes at left; WRIST: the tipped can directly below the empty closed gripper; basket empty, nothing held.
Orchestrator reason: Only 128 steps remain and neither can is in the basket; one can is tipped on its side right next to the basket (hard for scripted top-down grasps, which already missed twice). The SmolVLA policy is trained on exactly this two-object sentence and reacts to the scene, so I spend the remaining budget on it instead of another fragile scripted grasp.
Code tried (did not recover) (vla):
```python
print('state', locate('alphabet_soup_1'), locate('tomato_sauce_1'), locate('basket_1'), checks())
vla('put both the alphabet soup and the tomato sauce in the basket', max_steps=120)
print('after vla', checks(), check_goal())
```
