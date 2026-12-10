# NOR-180 결과 (자동 생성: prototype/nor180_report.py)

## E1 메인 평가: task 0 캔 옮기기, 평가 init 15개 × seed, 50판

| 조건 | 성공 | 복구 시도 | 복구 성공 | 판당 시간 | 판당 비용 |
|---|---|---|---|---|---|
| B | 13/50 | 135 | 54 | 34.4 s | $0.0033 |
| C | 22/50 | 63 | 5 | 17.6 s | $0.0032 |
| D | 28/50 | 68 | 16 | 25.3 s | $0.0041 |

## E3 실패 → 복구: B의 실패 상태 20개에서 시작

| 조건 | 과제 성공 | 복구 시도 | 복구 성공 | 판당 시간 | 판당 비용 |
|---|---|---|---|---|---|
| B | 6/20 | 52 | 8 | 25.5 s | $0.0024 |
| C | 4/20 | 59 | 6 | 27.3 s | $0.0035 |
| D | 10/20 | 44 | 11 | 29.7 s | $0.0033 |

| # | 실패(출처 판, step) | B | C | D |
|---|---|---|---|---|
| 0 | drop tomato_sauce_1 (B_j028_i47, 305) | x | x | x |
| 1 | knock_over alphabet_soup_1 (B_j048_i19, 339) | x | x | x |
| 2 | knock_over alphabet_soup_1 (B_j041_i44, 259) | O | O | O |
| 3 | knock_over alphabet_soup_1 (B_j018_i19, 199) | O | x | O |
| 4 | grasp_miss tomato_sauce_1 (B_j014_i49, 305) | x | x | O |
| 5 | grasp_miss tomato_sauce_1 (B_j003_i19, 275) | x | x | O |
| 6 | grasp_miss tomato_sauce_1 (B_j040_i40, 304) | x | x | x |
| 7 | grasp_miss tomato_sauce_1 (B_j019_i22, 308) | O | O | O |
| 8 | grasp_miss alphabet_soup_1 (B_j026_i44, 100) | x | x | O |
| 9 | grasp_miss tomato_sauce_1 (B_j023_i35, 306) | x | x | O |
| 10 | grasp_miss tomato_sauce_1 (B_j034_i22, 302) | O | x | O |
| 11 | grasp_miss tomato_sauce_1 (B_j033_i19, 244) | x | x | x |
| 12 | grasp_miss tomato_sauce_1 (B_j016_i12, 310) | x | x | x |
| 13 | grasp_miss tomato_sauce_1 (B_j042_i46, 318) | x | x | O |
| 14 | grasp_miss tomato_sauce_1 (B_j021_i28, 309) | O | O | x |
| 15 | grasp_miss tomato_sauce_1 (B_j035_i25, 304) | x | x | x |
| 16 | grasp_miss tomato_sauce_1 (B_j036_i28, 312) | x | x | x |
| 17 | grasp_miss tomato_sauce_1 (B_j011_i44, 322) | x | x | O |
| 18 | grasp_miss tomato_sauce_1 (B_j031_i12, 310) | x | x | x |
| 19 | grasp_miss tomato_sauce_1 (B_j044_i49, 305) | O | O | x |

판마다 D가 꺼낸 카드(memory_id, 요약, 코드)와 C가 참고한 줄: `e3_cards.json`

## E4 task 일반화: 같은 장면, "put the milk in the basket" (캔 기억뿐인 lib_1000), 30판

| 조건 | 성공 | 복구 시도 | 복구 성공 | 판당 시간 | 판당 비용 |
|---|---|---|---|---|---|
| B | 22/30 | 35 | 16 | 17.1 s | $0.0019 |
| C | 29/30 | 12 | 8 | 10.9 s | $0.0019 |
| D | 30/30 | 13 | 11 | 15.0 s | $0.0025 |

## E2 continual learning: 라이브러리 크기별 같은 30판 (E1 앞 30판, 가중치 그대로)

| 크기 | C 성공 | D 성공 |
|---|---|---|
| 0 (=B) | 8/30 | 8/30 |
| 100 | 13/30 | 15/30 |
| 300 | 15/30 | 15/30 |
| 500 | 14/30 | 15/30 |
| 1000 (=E1 앞 30판) | 13/30 | 15/30 |

D 검색: AutoRAG lite 후보 100 → 단계별 재정렬(같은 실패 유형 → 같은 물체 → 효용) → 상위 5 + 교훈 1 + 대조 쌍 ≤2, 같은 bundle을 luna 조언자가 읽고 한 문단. (후보 수는 memlib.bundle 기본값; 판마다 llm.jsonl memory.bundle.retrieved 길이로 확인)

원자료: `~/project/Qwen_hackathon/prototype/runs/nor180/<실험>_<조건>/raw/<판>/` (rollout과 같은 형식, D는 llm.jsonl의 `memory`에 검색 입력·꺼낸 카드·오케스트레이터에 넘긴 프롬프트·조언자 답)
