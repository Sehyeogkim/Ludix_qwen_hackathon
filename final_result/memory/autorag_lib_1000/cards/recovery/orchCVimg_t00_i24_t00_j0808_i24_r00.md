---
memory_id: "orchCVimg_t00_i24_t00_j0808_i24_r00"
hash: "cf546a212b5b"
layer: "recovery"
schema: "S7"
task_id: 0
failure_type: "grasp_miss"
target_object: "alphabet_soup_1"
situation_key: "t00|grasp_miss|alphabet_soup_1|below_far"
method: "code_skills"
motion: "reapproach"
recovered: true
final_success: false
utility: 0.7141
event_id: "orchCVimg_t00_i24_t00_j0808_i24_e00"
evidence: "raw/t00_j0808_i24"
---
layer: recovery
Final outcome: failure. Readable as mid-task failure: high. Recovered after failure: yes.
Failure: gripper closed fully on nothing at the milk carton but it did not lift; milk carton 5cm behind, 4cm right, 28cm below of gripper; fingers touched it; phase grasp, t=3.6s; recovered later (grasp failure, alphabet soup; task: put both the alphabet soup and the tomato sauce in the basket).
How it recovered: code_skills: after the missed grasp, closed again but missed, moved 18cm behind, 8cm right, 30cm below toward the alphabet soup can, regrasped and lifted the alphabet soup can, recovered in 4.8s.
Result: recovered in 4.8s.
Orchestrator saw: The arm is clear of the items; the soup can and tomato sauce are still on the table, and the basket is empty on the right.
Orchestrator reason: The previous policy reached for the milk and missed; the scene shows the alphabet soup can still on the table and the basket to the right. Use the object-specific grasp and placement macros, not VLA.
Code that worked (code_skills):
```python
grasp('alphabet soup')
place_in('basket')
```
