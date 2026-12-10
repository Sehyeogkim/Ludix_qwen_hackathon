# Videos (replays of recorded episodes, factory view)

Every clip replays the simulator state recorded in the run logs; nothing is generated.

| File | What it shows |
|---|---|
| `recover_side_by_side_v3.mp4` | Same start state (eval job 10, init 40). Left: + memory.md, it cites only statistics ("worked x63: place_in(basket, height=0.10)"), no similar case, and fails. Right: + AutoRAG, it retrieves a card for the same failure ("gripper closed fully on nothing at the alphabet soup can ... recovered ... success"), re-grasps once and succeeds. Captions quote the logs. |
| `memorymd_fail_j010_i40.mp4`, `autorag_success_j010_i40.mp4` | The two sides of v3 without captions. |
| `memorymd_fail_init19.mp4`, `autorag_success_init19.mp4` | Another pair without captions (init 19, seed 4936924): memory.md never recovers, AutoRAG recovers and succeeds. Side-by-side version: `../../media/recover_side_by_side_v2.mp4`. |
