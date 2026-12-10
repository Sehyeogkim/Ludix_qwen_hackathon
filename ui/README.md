# Ludix robot memory lab

An interactive presentation of recorded LIBERO experiments: experience library, failure/recovery comparison,
water-bottle transfer experiment, and a clearly labeled pending learning phase.

```sh
cd ui
npm ci
npm run dev                 # http://127.0.0.1:5181
npm run dev -- --port 5185   # if the default port is already occupied
npm run build
npm run preview
```

Factory console: full-height 3D viewport with a light control inspector, matching the earlier GAES UI.
Use feed → recorded playback → manual illustrative discharge → next batch. Feed/pusher transport supports
pause/resume. The original success/failure verdict is preserved after discharge.

Controls: recorded episode selector, seekable events/failure filter, play/pause, scrubber, 0.5–4× speed,
camera reset (V), fullscreen, orbit/zoom. Space toggles playback
when focus is outside interactive controls. Illustrative belt/pusher phases can be disabled; they default off
for reduced-motion preferences. The small target basket is rendered as red bin A; the original scoring model
and recordings are unchanged.

Library search filters the exported returned cards locally. No live model/AutoRAG requests or secrets are sent
from the client. All experiment numbers retain their model/perception conditions. Learning results are pending;
optional `public/data/learning.json` enables the chart only when actual episodes exist.

Production build includes approximately 65 MB of static assets, including the MuJoCo runtime and factory splat.
The first 3D load downloads large assets; WebGL is required for replay. Without WebGL the results remain readable.

Vercel project: `wemine1/ludix-qwen-hackathon`, connected to
`Sehyeogkim/Ludix_qwen_hackathon` on GitHub. Production branch: `main`.

- Push UI changes to `main` to trigger a production build and update
  https://ludix-qwen-hackathon.vercel.app.
- Root Directory: `ui`; framework: Vite; install: `npm ci`; build: `npm run build`; output: `dist`.
- Other branches use Vercel preview deployments, subject to the project's deployment permissions.
- Local development only needs repository access and Node.js. No Vercel credentials belong in client code.
- Build failures leave the previous successful production deployment serving traffic. Check the Vercel
  status on the GitHub commit and its build logs before assuming a push is live.

The earlier CLI deployment from the `ui/` subdirectory was replaced by this Git-connected configuration on
2026-12-10. Use the repository root when preparing a manual source deployment: Vercel now resolves `ui/`
relative to the uploaded repository root.
See `PROVENANCE.md` and `DATA_SHA256.txt` for code/data sources and recorded conditions.

Agentic demonstration: the right inspector synchronizes a two-agent flow map and terminal to the recorded
robot frame. Agent 01 qwen4-max writes code; Agent 02 qwen3.8-flash advises from AutoRAG for Qwen D runs.
Previous/next-decision buttons and 0.25× speed support explanations. Query text, retrieved card IDs, advice,
code and failure records come from the exported trace. Exact per-tool call timing/results are not exported.

The top-right memory mailbox opens a real read-only SQLite workspace over 6,935 original experience cards.
Use SELECT queries, layer filters, table pagination and row details; trace-card buttons open the matching row.
The DB is built only when opened and stays in the browser. Collection conditions are labeled separately.
The Qwen header mark is the unchanged official SVG (see public/brand/ATTRIBUTION.txt).
