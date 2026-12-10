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

Controls: play/pause, scrubber, 0.5–4× speed, camera reset (V), fullscreen, orbit/zoom. Space toggles playback
when focus is outside interactive controls. Illustrative belt/pusher phases can be disabled; they default off
for reduced-motion preferences. The small target basket is rendered as red bin A; the original scoring model
and recordings are unchanged.

Library search filters the exported returned cards locally. No live model/AutoRAG requests or secrets are sent
from the client. All experiment numbers retain their model/perception conditions. Learning results are pending;
optional `public/data/learning.json` enables the chart only when actual episodes exist.

Production build includes approximately 65 MB of static assets, including the MuJoCo runtime and factory splat.
The first 3D load downloads large assets; WebGL is required for replay. Without WebGL the results remain readable.

Vercel: deploy this `ui/` directory as Vite (`npm ci`, `npm run build`, output `dist`). Deploy via the linked local
CLI project with `npx vercel --prod --scope wemine1`; no Git push is required to upload a reviewed build.
See `PROVENANCE.md` and `DATA_SHA256.txt` for code/data sources and recorded conditions.
