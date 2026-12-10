# NOR-180: task 0, 메모리 없음(B) vs memory.md(C) vs AutoRAG(D)

모두 CV_img 오케스트레이터(gpt-6-luna)와 SmolVLA 가중치 그대로예요. 평가 init 15개(3,12,13,19,22,25,28,29,35,36,40,44,46,47,49)만 썼고, 메모리 init은 쓰지 않았어요. 메모리는 task 0 롤아웃 1,000판(메모리 init 35개)에서 hackathon2가 만든 `autorag_lib/libs/t0/lib_*`예요.

| 실험 | B | C | D |
|---|---|---|---|
| E1 캔 2개 바구니, 50판 | 13/50 (26%) | 22/50 (44%) | **28/50 (56%)** |
| E3 B의 실패 상태 20개에서 시작 | 6/20 | 4/20 | **10/20** |
| E4 우유(캔 기억만), 30판 | 22/30 | 29/30 | **30/30** |

E2(같은 30판, 라이브러리 크기 0 / 100 / 300 / 500 / 1000)
- C: 8 / 13 / 15 / 14 / 13
- D: 8 / 15 / 15 / 15 / 15

해석
- 기억이 있으면 첫 100판만으로 26%에서 약 50%로 올라요. 그 뒤로는 평평해요(30판이라 ±3판은 잡음 범위).
- E1의 같은 판끼리: D만 성공 17판, B만 성공 2판.

- 표 전체, 복구 시도·회복, 시간, 비용: `results.md`, `results.json`
- D가 꺼낸 카드, C가 참고한 줄: `e3_cards.json`, `e4_cards.json`
- D 검색: 후보 100 → 재정렬 → 상위 5 + 교훈 + 대조 쌍, luna 조언 한 문단
- 실행 기록: `pipeline.log`. 계획: `E*_plan.json`. 스크립트: `scripts/`
- 원자료: `~/project/Qwen_hackathon/prototype/runs/nor180/<실험>_<조건>/raw/<판>/` (711MB)
- 비용: NOR-180 전체 약 $1.5. 장부 누계 $6.70 / $20

다시 돌리기
```
cd ~/project/Qwen_hackathon/prototype && python3 nor180_pipeline.py   # 끝난 단계는 건너뛰어요
python3 nor180_report.py
```
