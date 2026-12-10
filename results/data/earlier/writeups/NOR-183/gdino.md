# NOR-183: Grounding DINO + SAM 2 perception backend (--perception gdino)

Code: `~/project/Qwen_hackathon/prototype/perception_gdino.py`. It is standalone and importable, and nothing else in prototype/ was edited.
Models (HF cache, 2026-12-10):

| Model | Size |
|---|---|
| IDEA-Research/grounding-dino-tiny | 658 MB |
| facebook/sam2.1-hiera-small | 176 MB |

Venv: eval/.venv-libero (transformers 5.22.2, torch 2.15). It runs on MPS. No new packages were installed.

## Interface

```python
import perception_gdino as PG
out = PG.perceive(frame, ["tomato sauce", "alphabet soup", "basket"], step=k, episode=ep)
# frame = {"front": {"rgb", "depth" (m), "K", "T" cam->world OpenCV}, "wrist": same (optional)}
# out[name] = {found, box_px, mask_area, score, pos, top_z, prompt, label, source, [age_steps]}
PG.locate(name, frame, eef=[x,y,z], step=k, episode=ep)   # -> {ok, name, pos, top_z, rel_to_gripper, source, age_steps, ...}
PG.reset_memory(ep)
```

Each call runs these steps in order:
1. **Front camera.** Grounding DINO finds a box for each name, SAM 2 cuts a mask from the box, and the depth pixels inside the mask are turned into 3D points with the camera K and T.
   - pos = median x and y of the points, plus the median z.
   - top_z = 97th percentile of the points' z.
2. **Wrist camera** (only for names the front missed). Same as step 1, using the wrist camera's K and T. Result: `source="wrist"`.
3. **Last seen.** If both cameras miss, return the last position this episode saw. Result: `found=False, source="last_seen", age_steps`.

**Telling the cans apart:** DINO tiny cannot tell the two cans apart by name. With every prompt we tried, both phrases land on the same box. So the cans are picked by rule instead:
- Detect generic "can" boxes.
- Keep only can-shaped boxes (height/width 1.0–1.7). If a box contains another, keep one of them.
- Read the label colour as the mean of (R − B):
  - tomato sauce = the highest-scoring can whose label is orange (R−B > 18);
  - alphabet soup = the highest-scoring remaining can with R−B < 18 and a DINO score ≥ 0.18.
- On the wrist camera: a can held between the fingers shows as a wide box at the bottom centre. It is named by the same colour rule.

Boxes larger than half the image are dropped. On a blank image, DINO returned a whole-frame "milk carton" box with score 0.45.

## Accuracy vs sim GT (front + wrist, 20 frames)

Frames and GT are from `runs/nor183/frames/`. Each frame is either the first state (k0) or 70 VLA steps later (k70).

| Object | Found | xy error median | xy error max | top_z error median |
|---|---|---|---|---|
| tomato sauce | 10/10 | 2.6 cm | 2.6 cm | −0.1 cm |
| alphabet soup | 9/10 (6 front, 3 wrist) | 2.7 cm | 4.9 cm | 0.0 cm |
| water bottle | 10/10 | 2.0 cm | 2.1 cm | −0.1 cm |
| basket | 20/20 | 7.1 cm | 7.1 cm | −1.1 cm |

- **Front camera only** (worker's `perc_eval_gdino.py`): alphabet soup is found 6/10. The other three objects are the same as above.
- **Alphabet soup misses:**
  - Without the wrist camera, all 4 misses are k70 frames where the can is already held between the fingers and hidden from the front camera.
  - The wrist camera recovers 3 of the 4.
  - It is still missing in t0_i3_k70.
  - No wrong objects are returned. Before the 0.18 score floor, 2 frames returned the blue cream-cheese box, which was more than 20 cm off.
- **Basket:** the xy error is the same 7.1 cm in every frame. Its top_z is within 1.1 cm.
  - ~~This looks like where the basket's GT body origin is, not a detection error.~~ That guess was wrong.
  - **Correction (hackathon worker, 2026-12-10):** the cause is surface bias. The depth points in the mask lie on the surface facing the camera, so pos is pulled toward the camera.
  - Fix: push each point back along its view ray by half the box width. On the 20 frames this brings the median xy error down to basket 0.3 cm, bottle 0.8 cm, tomato sauce 1.1 cm and alphabet soup 1.8 cm.
  - This is not in `perception_gdino.py`. The worker's adapter (`perception.py`) applies it to front-camera results only and keeps the original value as `pos_raw`. The xy numbers in the table above are before this fix.
- **Latency on MPS:** a median of 1.0–1.3 s per frame for 2–3 names. The first call takes 2–10 s (warm-up). Loading the models takes about 4 s.
- **Caution:**
  - The rules for telling the cans apart (colour cutoff 18, score floor 0.18) were tuned on these frames.
  - The lowest score of a correct alphabet-soup detection was 0.19, just above the 0.18 floor, so other initial states could flip it.
  - This was not tested on other tasks or objects beyond the four above.

## Overlays (front camera, my 10-frame set `frames/`)

Overlay key:
- Box and mask: what was detected.
- White circle: GT position projected into the image.
- Cross: the measured pos.

These are front-only overlays.

- `overlays/t0_i3_k0.png`: both cans and the basket.
- `overlays/t0_i12_k70.png`: the alphabet soup can is held under the gripper. The front camera finds nothing for it, and the wrist camera finds it in the 20-frame run.
- `overlays/t100_i3_k0.png`: water bottle and basket.

## Files

| File | What it is |
|---|---|
| `make_frames.py` | Makes my 10 frames. Copy of prototype/perc_frames.py; run from eval/ with LIBERO_CONFIG_PATH. |
| `frames/` | My 10 frames. |
| `eval_gdino.py` | 10-frame eval; writes `eval.json` and `overlays/`. |
| `eval_wrist.py` | Copy of the worker's `perc_eval_gdino.py`, with the wrist frame passed in; writes `det_gdino_wrist.json`. |

Run:
```
cd ~/project/GAES_Loop/eval && MUJOCO_GL=cgl HF_HUB_OFFLINE=1 .venv-libero/bin/python -W ignore ~/project/GAES_Loop/hackathon/docs/artifacts/NOR-183/eval_wrist.py
```
