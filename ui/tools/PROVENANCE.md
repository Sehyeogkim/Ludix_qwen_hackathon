# UI recording exporters — 2026-12-10

`export-two-object.py` was authored anew during the event. Read the same-day
`export_data.py`, `src/stage.js`, and existing rollout/scene JSON as schema
references. No pre-event service source was copied.

It packages an actual task105 scene and every recorded qpos, with referenced
MuJoCo visual meshes/textures kept byte-for-byte and content-addressed by
SHA-256. It does not substitute a bottle body, synthesize robot trajectories,
step physics, or infer successful goals. Recorded scorer flags must agree with
the episode's final verdict. Run conditions (model, perception, policy) are
required explicitly. The public manifest records hashes of original input files.

Validation before real input: Python compile and temporary fixture checks for
asset packaging, exact goal sequence preservation, and inconsistent verdict
rejection. Fixtures are not deployment data or experiment evidence.
