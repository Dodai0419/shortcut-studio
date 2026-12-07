# 한국어 자막 후처리 평가

같은 인식 원문을 이전 릴리스와 현재 쇼트컷 스튜디오의 교정 경로에 넣어 비교합니다. Node에서 앱의 표기 검사 WebAssembly와 문맥 교정 함수를 실행하고, Python의 JiWER 4.0.0으로 문자·어절 편집거리를 계산합니다. 음성의 재인식, 선택형 문맥 신경망 및 영상 인코딩은 이 실행의 측정 범위 밖입니다. 고정 발화에 교정 함수를 적용할 때 사용할 화면 폭도 기록된 드라이버로 고정합니다.

```sh
python3 -m pip install -r scripts/requirements-asr-evaluation.txt
python3 scripts/evaluate-asr.py --public-fixture --check --summary --output /tmp/shortcut-asr-evaluation.json
python3 -m unittest discover -s scripts -p test_asr_evaluation.py
```

`--summary`는 터미널에서 개별 발화 결과를 생략합니다. `--output` 파일에는 발화별 오류, 교정 적용·제안 건수, 평가된 중요 표현 유형, 무음 출력 여부가 있습니다. 원문과 교정문은 `--include-text`를 지정하면 포함됩니다. `--check`는 보호 대상으로 지정한 문장이 바뀌거나 무음 표본에 글이 나타나면 종료 코드 1을 반환합니다.

## 공개 표본과 비교 기준

- 원시 인식은 [Zeroth-Korean 공개 읽기 음성](https://www.openslr.org/40/)을 Whisper small CPU `INT8`으로 인식한 고정 출력입니다. 정답 표기는 CC BY 4.0 [TeamUNIVA Korean ASR benchmarks](https://huggingface.co/datasets/TeamUNIVA/ko_asr_benchmarks/tree/987cedce3de1a73ce286789483fa3fb7778e0164)의 Zeroth 부분을 사용합니다. 모델 버전과 디코딩 옵션은 평가 파일에 기록했습니다.
- 읽기 음성의 조정 분할은 8발화·4명입니다. 독립 평가 후보 12발화 중 조정 데이터와 대본이 같은 1건을 빼고 11발화·6명을 평가합니다. 같은 발화에 음악을 섞은 10개 음성, 무음·인공 소음·음악 16개, 보호 규칙을 확인하는 합성 문자열 6개는 각각 별도 집단에 집계합니다.
- 이전 릴리스 `1961f81396673eed989d1f44b1f23a4a53810af8`의 출력은 [고정 평가 입력](scripts/fixtures/asr-eval-public.v1.json)의 SHA-256에 연결됩니다. 입력이 달라지면 이전 출력의 지표를 재사용할 수 없습니다. 직접 재생성할 때는 해당 릴리스의 `dist` 폴더를 별도 위치에 풀고 아래 명령을 실행합니다.

```sh
node scripts/evaluate-asr-runtime.mjs scripts/fixtures/asr-eval-public.v1.json \
  /tmp/shortcut-previous/dist 1961f81396673eed989d1f44b1f23a4a53810af8 \
  > /tmp/shortcut-asr-baseline.json
```

## 지표 읽기

문자와 어절을 NFC로 정규화하고 연속 공백은 하나로 줄입니다. 두 CER 지표는 문장부호와 대소문자를 유지하며, 한쪽에서만 공백을 제거합니다. `실수`를 `실 수`로 나누는 오류는 공백 포함 CER와 WER에 나타납니다. 수치·이름·부정은 명시된 표현의 보존 여부로 확인합니다. 숫자값이 같은 다른 표기도 이 문자 기준에서는 일치하지 않을 수 있습니다.

독립 읽기 음성 11발화에서는 세 경로 모두 공백 포함 CER 53/503(10.54%), 공백 제외 CER 38/390(9.74%), WER 51/124(41.13%)였습니다. 보호 문장 6개에서 이전 릴리스가 바꾼 `실수`, `홀수`, `철수` 표기를 현재 버전은 보존했습니다. 독립 무음 표본 8개에는 자막이 나오지 않았습니다. 공개 표본에 사람이 확인한 시간 경계가 없어 시간 지표는 `null`로 남습니다.

`--fixture`에 같은 형식의 승인된 평가 자료를 지정할 수 있습니다. 실제 사람이 검증한 `referenceTiming` 항목이 있다면 `{id, kind: "cue" 또는 "word", start, end}`의 초 단위를 사용합니다. 예측 항목은 `rawTiming` 또는 입력 cue와 `words`의 동일한 ID로 대조합니다. 결과는 시작·끝 오차의 중앙값과 95백분위수, 누락·무효·순서 역전을 각각 집계합니다.
