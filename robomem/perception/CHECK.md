# Perception check: LIBERO-10 task 0, 20 start states

Run on 2026-12-10 (Mac mini, MPS):

```sh
MUJOCO_GL=cgl PYTHONPATH=. python -m robomem.perception.check_libero --task 0 --inits 0 1 ... 19
```

Each scene: reset to the start state, 5 idle steps, one `Perceiver.perceive` call on 360x360 front + wrist RGB-D
images, gripper open. Error = estimate minus simulator body position (ground truth is used only for this score).

| Object (task objects) | Found | xy error median / max | z error |
| --- | --- | --- | --- |
| alphabet soup | 20/20 | 0.92 / 2.03 cm | -0.4 cm |
| tomato sauce | 20/20 | 1.08 / 1.14 cm | -0.35 cm |
| basket | 20/20 | 0.34 / 0.79 cm | +9.4 cm (body origin is the basket bottom; use `top_z` for placing) |

- The alphabet soup is hidden behind the milk carton in the front image in most start states. It is then found by
  the wrist camera; from above the two cans are both round lids, so the wrist box is named by exclusion (boxes
  within 5 cm of an object already located are dropped). Before that rule the wrist picked the tomato sauce lid
  (17-23 cm error) in 8 of 10 scenes.
- Distractor objects (milk, ketchup, butter, cream cheese, orange juice) are not tuned and are often missed or
  wrong; they are not used by task 0.
- Time per call: 2-6 s for 8 names (models already loaded).
- Not yet checked: scenes in the middle of an episode (object in the gripper, objects knocked over), the water
  bottle task.
