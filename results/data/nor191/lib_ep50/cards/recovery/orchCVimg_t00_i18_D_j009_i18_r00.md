---
memory_id: "orchCVimg_t00_i18_D_j009_i18_r00"
hash: "e2760409e3ba"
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
utility: 0.9001
event_id: "orchCVimg_t00_i18_D_j009_i18_e00"
evidence: "raw/D_j009_i18"
---
layer: recovery
Final outcome: success. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed to 0.9cm at the alphabet soup can but it did not lift; alphabet soup can 5cm below of gripper; fingers touched it; phase grasp, t=2.4s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, opened, backed up 5cm and came back (3cm behind, 5cm below net), regrasped and lifted the alphabet soup can, recovered in 3.1s.
Result: recovered in 3.15s.
Orchestrator saw: WRIST: alphabet soup can lying on its side directly below the closed empty gripper, next to the orange juice box; FRONT: soup can tipped near the juice box, basket empty on the right, tomato sauce can upright mid-table.
Orchestrator reason: Grasp missed because the alphabet soup can is knocked over and lying on its side (wrist view shows the flat-lying can right under the empty closed gripper; perceived height dropped to 0.02 m). The calibrated upright grasp point is now above the can. Recovery per memory: re-localize, descend to the lying can's body centre (z ~ pos z, below top_z) and close across its diameter, verify contact, retry with small offsets if empty, then carry to the basket.
Code that worked (code_skills):
```python
open_gripper()
s = locate("alphabet_soup_1")
p = s["pos"]
tz = s["top_z"]
print("soup lying pos", p, "top", tz)
move_to([p[0], p[1], tz + 0.07])
move_to([p[0], p[1], p[2] + 0.005])
close_gripper()
move_to([p[0], p[1], tz + 0.12])
if not check_grasp("alphabet_soup_1"):
    open_gripper()
    s = locate("alphabet_soup_1")
    p = s["pos"]
    tz = s["top_z"]
    move_to([p[0], p[1] + 0.01, tz + 0.07])
    move_to([p[0], p[1] + 0.01, p[2] + 0.005])
    close_gripper()
    move_to([p[0], p[1], tz + 0.12])
if not check_grasp("alphabet_soup_1"):
    open_gripper()
    s = locate("alphabet_soup_1")
    p = s["pos"]
    tz = s["top_z"]
    move_to([p[0] - 0.01, p[1], tz + 0.07])
    move_to([p[0] - 0.01, p[1], p[2]])
    close_gripper()
    move_to([p[0], p[1], tz + 0.12])
print("holding soup:", check_grasp("alphabet_soup_1"))
b = locate("basket_1")
bp = b["pos"]
bt = b["top_z"]
move_to([bp[0], bp[1], bt + 0.16])
open_gripper()
move_to([bp[0], bp[1], bt + 0.22])
print("soup released, checks:", checks())
```
