# ui/ provenance

Written on 2026-12-10 during the event (13:30–14:10 KST), by the hackathon worker (Claude Code) for team WEMINE.

## Code (written today)
- `index.html`, `src/main.js`, `src/stage.js`, `src/workcell.js`, `src/style.css`, `vite.config.js`, `package.json`.
- `src/workcell.js` (14:10–14:40): Jeff's factory workcell design (one conveyor, red bin A, dark-green bin B, side pusher,
  table top lifted to 0.87 m) re-implemented today from scratch; the old `replay_ui/src/sim/NativeWorkcellSkin.ts`
  was read for the layout rules (belt/bin proportions, colors), not copied. Default camera values are Jeff's (old demo).
- `tools/export_data.py` (rollouts + results to JSON), `tools/shrink_assets.py` (asset trimming for Vercel).
- Read as reference only, not copied: `~/project/Qwen_hackathon/replay_ui` (pre-event prototype: step names
  Library → Recover → Generalize, the default-view-with-V idea, the backdrop calibration matrix layout) and the
  teammate rebuild `github.com/Sehyeogkim/QWEN_Hackathon` `web/` (written today; its idea of loading the MJCF in
  mujoco-js and dropping `njmax/nconmax`).
- Libraries (npm): three 0.181.0 (MIT), mujoco-js 0.0.7 (Apache-2.0), @sparkjsdev/spark 2.4.0 (MIT), vite 6.4.6.

## Data reused (made before or during the event; see `DATA_SHA256.txt` for every file)
- `public/data/rollouts/*`, `public/data/results.json`: exported by `tools/export_data.py` from recorded runs
  - `~/project/Qwen_hackathon/runs/nor190_q4max_think/{C,D_k300}` (Qwen4-max orchestrator, Grounding DINO perception,
    20 paired episodes (15 unique init IDs) of LIBERO-10 task 0; C = memory.md 7/20, D = AutoRAG agent k=300 11/20)
  - `~/project/Qwen_hackathon/runs/nor181/{B,C,D}` (water bottle, gpt-6-luna orchestrator, simulator coordinates,
    50 episodes each; B 9/50, C 5/50, D 15/50)
  - Joint states only (qpos every 2nd control step). The UI replays them; nothing is simulated in the browser.
- `public/data/scenes/*`, `public/data/assets/*`: LIBERO / robosuite scene MJCF and meshes from the eval venv
  (`eval/.venv-libero`), trimmed: robot OBJ → binary STL, hidden living-room/wall meshes and their textures replaced
  by tiny stand-ins, other textures ≤1024 px.
- `public/worlds/factory/factory-500k.spz` (sha256 7b392e7e89a785b9…): AI-generated factory backdrop (World Labs Marble),
  from `replay_ui/public/worlds/factory-conveyor-hq`; `ATTRIBUTION.txt`, `SPARK_LICENSE.txt` kept next to it.
  `world.json` keeps only the recorded `rawToWorld` calibration.
- `public/objects/*`: renders and Tripo previews of the three objects made today (NOR-187: cola can, AutoRAG bag,
  burger bag), from `GAES_Loop/hackathon/docs/artifacts/NOR-187`. Placement/rest checks only; no robot runs on them yet.

## UI continuation — Codex, 2026-12-10
- Rewrote the presentation shell, styling and playback/panel controller today in this repository. Read this
  repository's same-day UI as the implementation reference; no pre-event prototype code was copied.
- Added Ludix branding, responsive layouts, accessible controls, speed selection, fullscreen, local card search,
  retry handling and serialized replay loading. Empty learning state contains no invented curve.
- Disposes shared Three.js resources when switching scenes.
- Per Jeff's request, replaced the small wicker basket visually with a red bin marked A at the original basket
  bounds; removed the surrounding red tray. Recorded poses, scoring bodies and exported results are unchanged.
- The factory background and feed/pusher phases are authored illustration. Only the robot/object joint-state
  phase is recorded replay. Existing asset source paths and checksums remain in DATA_SHA256.txt.
- Recovery data contains 20 paired episodes per condition, using 15 unique init IDs. The export does not state
  memory update/freeze status, so the UI explicitly leaves that unverified.
- `public/favicon.svg` is an original geometric Ludix mark created today; no external image used.
- Guidance read: installed ui-ux-pro-max and Vercel deployments-cicd skills. No new research data was imported.

## Factory console visual restoration — Codex, 2026-12-10
- Jeff requested the older GAES factory-console appearance and supplied a reference screenshot at 14:39 KST.
  Read `/Users/jeff/project/Qwen_hackathon/replay_ui/src/{App.tsx,styles.css,factory-badge.css}` and the near-camera
  description in `src/sim/NativeScene.tsx` as visual/behavior references only. No earlier source was copied or
  ported line by line; the current HTML, CSS and manual-phase controller were authored anew in this repository.
- Rebuilt a compact navy header, full-height factory viewport, 380px light inspector, white control cards and blue
  actions. Removed the large introductory/marketing shell. Kept experiment comparison and memory evidence in
  inspector views, plus the red A basket that follows the original recorded body.
- Added explicit feed → stop → recorded playback → manual illustrative discharge → next batch controls,
  record selector, original recorded-result metadata, seekable events and a failure filter. Discharge does not
  change the stored success verdict. These controls do not establish physical conveyor or collision validation.
- Camera framing was re-authored using the earlier near-side view direction and Jeff's screenshot. No source
  recordings, qpos, scoring bodies, model inputs or data assets were modified/reused anew for this design change.

## Recording layout — 상민 (UIPM session with Claude), 2026-12-10
- Written today on branch `ui/sangmin`; no pre-event code copied. Recorded data (`public/data`) unchanged.
- Header holds the experiment tabs and the record selector; a thin transport bar sits under the robot view.
- Right column for recording: system map on top, terminal-style log of the recorded calls below. The terminal replays
  `calls[]` from each rollout (labelled "녹화 기록 재생", not live calls). The experiment/evidence panels stay on the
  library and learning tabs; on the replay tabs they are hidden, not removed. Drag handles resize both splits.
- System map: boxes, wires, colours and the Qwen API / AutoRAG Agent badges follow 김도헌's deck map
  (`contact.jpg`, `HANDOFF-web.md`, #autorag_hackathon 16:05 KST); step numbers, captions and grey subtitles dropped
  as he asked. Drawn anew as SVG. Boxes light in the order of each recorded call (playback holds 0.9 s per stage);
  C runs show memory.md instead of AutoRAG, gpt-6-luna runs show "LLM 오케스트레이터" without the Qwen badge.
- A visual object-swap selector was added in the original recording-layout branch. It has been removed in
  the actual-task continuation below, including its GLTF loader, proxy objects and pose-following transforms.

## Actual task-105 recording integration — Codex, 2026-12-10
- Authored the actual-run manifest loader anew today, keeping Sangmin's system map, terminal, split handles,
  recorded-call ordering and existing experiment modes. No earlier prototype source was copied.
- Removed the visual-swap selector and the GLTF replacement implementation. New-object mode clears previous
  rollout state and scene before awaiting `public/data/two-object-demo.json`; it never defaults to a bottle run.
- Only a manifest with `status: recorded` and a local rollout file with task_id 105 and qpos can be loaded.
  The UI displays the exported model, perception and single-run success/incomplete result. Missing files,
  pending manifests and mismatched task records leave playback disabled with an explicit pending state.
- Water-bottle records remain accessible only through an explicit historical-record button or record selection,
  clearly labeled as the previous gpt-6-luna / simulator-coordinate experiment. New-task playback uses recorded
  simulator bodies directly, with no visual substitution.
- No new data asset was imported in this code change. The data exporter records source/checksums separately.
