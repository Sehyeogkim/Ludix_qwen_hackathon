# RoboMem demo UI

Replays recorded LIBERO runs in the browser (mujoco-js forward kinematics + three.js, factory splat backdrop via Spark).

- Steps: **Library** (experience cards the AutoRAG agent returned), **Recover** (C memory.md vs D AutoRAG agent,
  Qwen4-max, 20 paired episodes), **Generalize** (water bottle, 50 episodes per condition; new Tripo objects).
- Keys: space = play/pause, V = default view. Drag to orbit. Click an episode cell to play it.

```
cd ui && npm install && npm run dev      # http://127.0.0.1:5181
npm run build                            # dist/ ≈ 73 MB (Vercel Hobby ≤ 100 MB)
```

Regenerate data (needs the LIBERO venv and run folders): `python tools/export_data.py && python tools/shrink_assets.py`.
No secrets in this folder. See `PROVENANCE.md`.
