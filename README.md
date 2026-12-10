# Ludix: 실패한 경험을 기억하는 로봇

Build with Qwen: AutoRAG Hackathon 2026 · 팀 WEMINE · [English](README.en.md)

<p align="center"><img src="media/autorag_loop.gif" alt="AutoRAG retrieval loop: on a failure the orchestrator queries the AutoRAG Agent, which retrieves past failure-recovery cards and returns a recovery hint" width="720"></p>

## 무엇을 했나

- 시뮬레이션 속 로봇 팔이 캔 두 개를 바구니에 넣다가 가끔 실패해요(헛손질, 떨어뜨림).
- Qwen 오케스트레이터가 카메라로 보고, 복구 코드를 짜서 다시 시도해요.
- 이때 과거 1,000번의 시도에서 모은 실패·복구 기억을 참고해요.
- 기억을 주는 방법 두 가지를 비교했어요.
  - **memory.md:** 기억 전체를 메모 한 장으로 매번 통째로 넣어요.
  - **AutoRAG:** 지금 실패와 비슷한 과거 경험만 찾아서 넣어요.

## 결과

같은 평가 20판(기억을 만들 때 안 쓴 시작 상태), LIBERO-10 과제 0. 자세한 내용: [final_result/](final_result/README.md)

| 조건 | 성공 | 비용 |
|---|---|---|
| 기억 없음 (오케스트레이터만) | 9/20 | $1.09 |
| + memory.md | 7/20 | $1.35 |
| **+ AutoRAG** | **11/20** | $1.15 |
| + AutoRAG, 다시 돌림 | **11/20** | $1.26 |

- 상황에 맞는 경험만 찾아 준 AutoRAG가 가장 좋았어요. 기억을 통째로 넣은 memory.md는 기억이 없을 때보다도 낮았어요.

## 데모

[![memory.md vs AutoRAG](final_result/videos/recover_side_by_side_v3_contact.jpg)](final_result/videos/recover_side_by_side_v3.mp4)

같은 시작 상태에서 memory.md는 일반적인 요령만 반복하다 실패하고, AutoRAG는 같은 실패를 겪은 카드를 찾아 다시 잡아 성공해요. 모든 영상은 기록된 시뮬레이터 상태를 재생한 거예요.

## Demo UI (꼭 직접 써 보세요)

**https://ludix-qwen-hackathon.vercel.app**

> 📌 심사위원께: 이 웹 UI에서 실제 평가 판을 직접 재생해 볼 수 있어요. 로봇이 실패하는 순간, 오케스트레이터가 AutoRAG Agent에서 찾아온 과거 경험, 복구 코드, 성공 여부가 기록 그대로 순서대로 나와요. 설치 없이 브라우저에서 바로 열려요.

## 작동 방식

```mermaid
flowchart LR
  ORC[Qwen 오케스트레이터<br/>qwen4-max] -->|도구 호출| PER["지각 locate()<br/>Grounding DINO + SAM 2.1 + 깊이"]
  ORC -->|도구 호출| SK[코드 스킬<br/>move_above · grasp · place_in]
  ORC -->|도구 호출| VLA[SmolVLA]
  PER --> ORC
  SK --> ROBOT[로봇]
  VLA --> ROBOT
  ROBOT --> DET{실패 감지}
  DET -- 아니요 --> DONE[다음 단계 / 성공]
  DET -- 예 --> RAG[AutoRAG Agent<br/>비슷한 경험 300개 검색]
  ORC -. 작업·하위 작업 시작 때도 .-> RAG
  RAG --> RR[실패 종류·물체·성공률로 상위 5장]
  RR --> ADV[qwen3.8-flash 조언]
  ADV --> ORC
```

- **기억 쌓기:** 과거 1,000판의 실패·복구 기록을 카드 6,935장으로 만들어 AutoRAG Agent에 색인했어요.
- **검색:** 작업을 시작할 때, 하위 작업(예: 캔 하나 옮기기)을 시작할 때, 실패를 감지할 때마다 AutoRAG Agent가 비슷한 경험을 찾아 골라서 조언으로 요약해 오케스트레이터에게 줘요.
- memory.md와 AutoRAG는 같은 1,000판에서 만들었고, 평가 중에는 기억을 고정했어요.

## 사용 모델

| 모델 | 용도 |
|---|---|
| qwen4-max (생각 켬) | 오케스트레이터: 상황을 보고 로봇 코드를 짜고 고침 |
| qwen3.8-flash | 찾은 경험 카드를 조언으로 요약 |
| Qwen3-Embedding-0.6B (AutoRAG) | 기억 카드와 질의 임베딩 |
| SmolVLA (`lerobot/smolvla_libero`) | 로봇 기본 동작 정책 |
| Grounding DINO tiny, SAM 2.1 | 카메라에서 물체 찾기, 3D 위치 계산 |
| gpt-6-luna (Qwen 아님) | 기억용 1,000판 수집에만 사용, 평가에는 안 씀 |

## 폴더

| 경로 | 내용 |
|---|---|
| `robomem/` | 코드: Qwen 호출, 지각, 기억(AutoRAG, memory.md), 오케스트레이터, 시뮬레이터, 평가 |
| `final_result/` | 최종 결과, 판별 기록, 평가에 쓴 기억, 영상 |
| `ui/` | 웹 UI |
| `assets/` | 새 물체 모델 |
| `tests/` | 오프라인 테스트 |

## 재현

```sh
export QWEN_API_KEY=...   # 본인 키, 커밋 금지
python -m pytest -q tests
python -m robomem.eval.run --condition D --mode eval --task 0 --inits 30-49 --store <AutoRAG store> --out runs/D_eval
```

설치 버전, 다른 조건, 색인 다시 만들기는 [README.en.md](README.en.md#reproduce)에 있어요.
