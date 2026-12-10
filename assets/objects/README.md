# New objects for task generalization

Three objects made on 2026-12-10 with Tripo v3.1 (image-to-3D) from the team's own photos, then converted for MuJoCo/LIBERO. They are data assets, not code.

![scene](preview_scene.png)

| Object | Folder | Height in scene | Collision | Mass |
|---|---|---|---|---|
| Cola can | `cola_can/` | 0.083 m (= tomato sauce can) | cylinder r 0.0228 m | 0.15 kg |
| AutoRAG shopping bag (v2) | `autorag_bag/` | 0.143 m incl. handles (= milk carton) | box, body only | 0.10 kg |
| CRYCHEESE BURGER paper bag (v2) | `burger_bag/` | 0.143 m (= shopping bag) | box | 0.12 kg |

Each folder has:
- `<name>.glb`: the raw Tripo model.
- `mujoco/`: `<name>.xml` (MuJoCo object), `<name>_vis.obj` + `material.mtl` + textures (visual mesh), `geom_info.json` (measured size and collision geoms).

Notes
- The bags were regenerated (v2) for real depth with side gussets. The AutoRAG bag's depth axis was scaled ×1.57 at conversion to reach a depth/width ratio of 0.50. Its printed text is only partly legible ("AutoRAG", "20…").
- Rest check in the LIBERO task-0 scene: 0° tilt, under 1 mm drift over 40 steps; no initial contacts across 50 initial states.
- Robot grasp/transport with these objects has not been tested yet.
- Tripo credits used: 150 (3 v1 + 2 v2 generations).
