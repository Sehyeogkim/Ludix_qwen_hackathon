---
memory_id: "orchCVimg_t00_i37_t00_j0853_i37_r01"
hash: "6c0bc9f15a5d"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "tomato_sauce_1"
situation_key: "t00|grasp_miss|tomato_sauce_1|below_far"
method: "vla"
motion: "reapproach"
recovered: true
final_success: true
utility: 0.6097
event_id: "orchCVimg_t00_i37_t00_j0853_i37_e03"
evidence: "raw/t00_j0853_i37"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: medium. Recovered after failure: yes.
Failure: gripper closed in mid-air 19cm away from the alphabet soup can; nothing was grasped; alphabet soup can 3cm ahead, 4cm left, 18cm below of gripper; phase grasp, t=14.3s; recovered later (grasp failure, tomato sauce; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: vla: after the missed grasp, closed again but missed, moved 6cm behind, 27cm right, 13cm below toward the tomato sauce can, regrasped and lifted the tomato sauce can, recovered in 5.6s.
Result: recovered in 5.6s.
Orchestrator reason: The alphabet soup is already in the basket, and the gripper is holding the tomato sauce above the table near the basket. Use the trained two-item instruction as the recovery action so the policy can place the held sauce in the basket.
Code that worked (vla):
```python
vla("put both the alphabet soup and the tomato sauce in the basket", 120)
```
