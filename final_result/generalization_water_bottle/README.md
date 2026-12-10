# Generalization: unseen water bottle

Task: "pick up the water bottle and put it in the basket" (task id 100). The object is a Jeju Samdasoo 500 ml PET bottle made with Tripo from a product photo and scaled to real proportions relative to the cans (16.7 cm tall, 5.2 cm wide). SmolVLA never saw this object: on its own it scored 0/10 and reached for the milk instead.

The memory came only from the can task (the same 1,000-rollout memory as the main result, `../memory/`). The robot never moved a bottle before.

## Result (50 episodes per condition, the same 50 starting states and seeds, held-out initial states)

| Condition | Success | Recovered / failure attempts | Cost |
|---|---|---|---|
| B. Orchestrator only | 9/50 (18%) | 7/96 | $0.13 |
| C. + memory.md | 5/50 (10%) | 3/94 | $0.17 |
| D. + AutoRAG | **15/50 (30%)** | 10/84 | $0.19 |

Fisher exact test: D vs C p = 0.023 (significant), D vs B p = 0.24, C vs B p = 0.39.

Main failure in every condition: the tall bottle hits the basket rim while being placed and tips over (B 32, C 40, D 31 episodes). memory.md kept repeating the can recipe `place_in("basket", height=0.10)` (cited 27 times) and rarely changed plan after a tip-over. AutoRAG retrieved basket-collision and knock-over cards, and the orchestrator more often switched to a higher release.

## Setup (differs from the main result; read before comparing)
- Orchestrator: **gpt-6-luna** (not Qwen), memory advisor gpt-6-luna.
- Object positions: **simulator ground truth** (no camera perception).
- AutoRAG: 100 candidates → utility re-rank → top 5 + lesson + pair.
- Same code skills and SmolVLA as the main result.

## Files
- `results.json`: the per-condition summary (success, recoveries, cost, failure modes, Fisher p).
- `plan.json`: the 50 episodes (initial state + seed).
- `runs/{B,C,D}/index.jsonl`: one line per episode. `runs/{B,C,D}/episodes/<id>/`: `llm.jsonl` (every orchestrator call incl. the memory it got and the code it wrote), `events.jsonl`, `attempts.jsonl`, `meta.json`.
- `asset/`: the MuJoCo bottle (`water_bottle.xml`, visual mesh, texture, collision info).

## 한국어 요약
처음 보는 생수병(캔 기억만 있음)으로 50판씩 돌렸어요. 기억 없음 9/50, memory.md 5/50, AutoRAG 15/50이에요. AutoRAG가 memory.md보다 유의하게 높았어요(p=0.023). memory.md는 캔에서 통한 "바구니 0.10 높이로 놓기"를 반복하다 키 큰 병이 테두리에 걸려 넘어졌어요. 이 실험은 오케스트레이터가 gpt-6-luna이고 물체 위치가 정답 좌표예요. 주 결과(qwen4-max, 카메라 지각)와 조건이 달라요.
