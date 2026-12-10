# NOR-184 오케스트레이터에 TOP·SIDE 화면 추가 (생수병, 20판)

## 결론
화면 2장(TOP, SIDE)을 더 줘도 좋아지지 않았어요. 바구니 가장자리에 걸려 넘어지는 실패도 줄지 않았어요. 20판이라 차이는 우연 범위예요(Fisher p ≥ 0.7).

| 조건 | 화면 | 성공 | 가장자리에서 넘어짐 | 다른 곳에서 넘어짐 | 못 들어 올림 | 세워진 채 밖 | 복구 성공/시도 | 판당 비용 | 호출당 지연 | 호출당 입력 토큰 |
|---|---|---|---|---|---|---|---|---|---|---|
| B 메모리 없음 | 2장 (NOR-181) | 3/20 | 13 | 0 | 2 | 2 | 3/40 | $0.0028 | 3.0s | 2,725 |
| B 메모리 없음 | 4장 (NOR-184) | 2/20 | 12 | 1 | 2 | 3 | 2/39 | $0.0031 | 3.05s | 3,427 |
| D AutoRAG | 2장 (NOR-181) | 5/20 | 11 | 3 | 0 | 1 | 3/33 | $0.0037 | 2.74s | 3,612 |
| D AutoRAG | 4장 (NOR-184) | 3/20 | 14 | 1 | 0 | 2 | 2/36 | $0.0043 | 3.0s | 4,299 |

- 같은 job끼리 짝 비교: B는 둘 다 성공 2, 4장만 성공 0, 2장만 성공 1. D는 둘 다 1, 4장만 2, 2장만 4.
- 판당 시간 중앙값: B 17.8s → 19.2s, D 22.4s → 35.4s. D가 늘어난 것은 다른 워커 시뮬과 메모리 경합이 겹친 영향이 섞여 있어서 화면 탓으로 단정하지 않아요(오케스트레이터 호출 지연은 2.74s → 3.0s).
- 이번 실행 비용: B $0.062 + D $0.087 ≈ $0.15.

## 방법
- 같은 계획: `runs/nor181/plan/plan.json` 앞 20 job(같은 init·seed). 비교군은 기존 `runs/nor181/{B,D}`의 같은 job(다시 돌리지 않음).
- 플래그: `--perception gt --no-vla-watch` (NOR-181 때는 둘 다 없던 기능이라 그때와 같게 맞춤). 좌표·locate는 GT 그대로이고 바뀐 건 이미지뿐이에요.
- 카메라: 장면 XML은 그대로 두고, 별도 `mujoco.Renderer`로 현재 상태의 복사본(MjData)을 360×360으로 그려요(시뮬에는 손대지 않음).
  - TOP: 탁자 위에서 수직으로 내려다봄, FRONT와 같은 배치(로봇이 위, 바구니가 오른쪽). 팔이 가리는 곳이 있어요.
  - SIDE: 바구니 쪽에서 탁자 높이로 봄(위=위). 들어 올린 물체와 바구니 가장자리 높이를 비교할 수 있어요.
- 모든 호출에 "TOP now", "SIDE now"(detail low), 이상(anomaly) 호출에는 "SIDE 45/30/15 steps before"도 붙여요. 시스템 프롬프트 IMG_NOTE에 두 화면 설명을 추가했어요.
- 실패 유형은 steps.npz로 다시 계산했어요(NOR-181 분류기가 남아 있지 않음). 같은 분류기로 NOR-181 50판을 세면 results.json과 똑같아요(넘어짐 = 가장자리 + 다른 곳).
- 파일 해시: `runs/nor184/provenance.json`. 실행 중 다른 워커가 harness 파일을 고칠 수 있어서 시작 시점 해시를 남겼어요.

## 파일
- 코드: `prototype/multiview.py`, `prototype/eval_multiview.py`, `prototype/nor184_report.py` (eval_t0, reason_exp, sim_libero, harness는 고치지 않고 패치만)
- 결과: `prototype/runs/nor184/{B,D}`, `runs/nor184/results.json` (= 여기 `results.json`)
- 확인 그림: `views_t100_i3_front_wrist_top_side.png`, `view_*_t100_i3.png`, 실제 호출 이미지 예시 `example_B_j000_anomaly_{side,top}.jpg`

## 다시 돌리기
```sh
cd ~/project/Qwen_hackathon/prototype
export LIBERO_CONFIG_PATH=~/project/GAES_Loop/eval/runs/rollout_pilot/libero_cfg MUJOCO_GL=cgl HF_HUB_OFFLINE=1
python eval_multiview.py --plan runs/nor184/plan20.json --cond D --lib ../autorag_lib/libs/t0/lib_1000 --out runs/nor184/D --perception gt --no-vla-watch </dev/null
python nor184_report.py
```
