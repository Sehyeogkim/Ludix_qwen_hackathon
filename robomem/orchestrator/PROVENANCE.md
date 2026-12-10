# Provenance: robomem/orchestrator (and robomem/sim/libero_arm.py)

- Written on 2026-12-10 after 13:00 KST in this repository.
- Reference only (read, not copied): the pre-event `prototype/harness.py`, `reason_exp.py`, `sim_libero.py` and
  `perception.py` on the Mac mini. Ideas taken: the skill set (move_above / grasp / place_in / vla), a P-controller on
  the OSC position target with a "no progress for 10 steps" blocked test, gripper-width failure rules, perceived
  knock-over (height ratio 0.6) and displacement (4 cm) checks, BaseException failures that generated code cannot
  catch, a restricted exec namespace, FRONT frames from before a failure.
- New today: one loop with three call kinds (start / continue / failure) where every call returns one program for
  "what happens next"; failure detection without simulator contacts (stall from end-effector motion during SmolVLA;
  grasp check from gripper width only); recovery records written in the memory format; LIBERO + SmolVLA set up
  through LeRobot's public API with proprioception read from the robosuite sim.
- Data reused (copied as data, with SHA-256 of the source files):
  - `data/vla_sentences.json` from `prototype/sentences.json`
    (5ba527f330945d28f152cfe63c060b6ddf20e4211030c29b6b042d5e553684b6): the 40 LIBERO task sentences SmolVLA was
    trained on.
  - `data/grasp_offsets.json` from `prototype/grasp_table.json`
    (3e86fbf52b3ad7dc44d54b056e24a21bfe1d7494e4ab8bb7c4b59d22722a47b4): median gripper-to-object offsets at the
    closing moment over 400 successful SmolVLA rollouts (pre-event data).
- Models: qwen4-max (thinking on, budget 1,500 tokens) writes the programs; SmolVLA `lerobot/smolvla_libero`
  (revision a24f1f38) runs vla().

## Smoke run (2026-12-10, LIBERO-10 task 0, init 0, memory none, eval)
Success in 263 of 520 steps with one orchestrator call (grasp / lift / place_in for both cans), 20 s wall,
$0.0042 (1,861 prompt + 311 completion tokens). One episode only: not a success rate.
