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

## 독립 공개 원음 재인식

[원음 평가 목록](scripts/fixtures/asr-external-audio.v1.json)은 FLEURS 한국어 읽기 3개, Common Voice 한국어 읽기 3개, 한국어 중심 한·일 언어 혼용 발화 6개를 지정합니다. 혼용 발화는 서로 다른 대본의 단어·구·문장 단위 전환을 각 2개씩 포함합니다. 두 명의 이중언어 화자가 녹음했으며, 배포 파일에는 발화별 화자 식별자가 없습니다. 읽기 자료 두 종의 검토판에도 화자 식별자가 없습니다. 원음 파일과 문장별 SHA-256을 확인하고, 학습에 사용한 Zeroth 대본과 같은 문장은 허용하지 않습니다.

- [FLEURS 한국어](https://huggingface.co/datasets/google/fleurs)는 CC BY 4.0입니다. [Common Voice](https://commonvoice.mozilla.org/)의 원자료는 CC0 1.0이며 평가에 사용한 두 자료의 검토판은 TeamUNIVA의 [Korean ASR Benchmarks](https://huggingface.co/datasets/TeamUNIVA/ko_asr_benchmarks) CC BY 4.0입니다.
- [Korean–Japanese Code-Switching Speech](https://huggingface.co/datasets/thetaone-ai/Korean-Japanese-Code-Switching-Speech)는 Paik, Shin, Lee가 공개한 Apache 2.0 평가 자료입니다. 한국어가 주 언어인 문장을 선택했습니다. [논문](https://arxiv.org/abs/2606.05846)
- 자발 대화 MagicHub, 실제 강연 Pansori TEDxKR, 즉흥 발화 Seoul Corpus는 각 자료의 공개 페이지에서 사용 목적 또는 비상업 조건을 명시합니다. CC BY 3.0으로 공개된 Global Lives Project 한국어 인터뷰의 배포 목록에는 한국어 정답 자막이 없습니다. 원음 평가의 12개는 읽기·대본 기반 혼용 발화입니다. 실제 강의·인터뷰·정치 발언·제품 영상과 장시간 녹화는 대표 평가가 남아 있습니다. [MagicHub](https://huggingface.co/datasets/MagicHub/korean-conversational-speech-corpus), [Pansori TEDxKR](https://github.com/yc9701/pansori-tedxkr-corpus), [Seoul Corpus](https://www.openslr.org/113/), [Global Lives Project](https://archive.org/details/globallivesproject_Seunghwan_Seo_2013_kor_Seoul_KR-11_life_story_interview)

Python 3.11 이상, `ffmpeg` 및 목록에 기록된 로컬 모델이 필요합니다. `--fetch`는 공개 음성 Parquet만 내려받습니다. 두 모델은 각각 고정된 버전과 모델 파일 SHA-256을 확인합니다. `--text-fixture`는 실제 인식 결과를 위의 앱 교정 평가에 넘길 수 있는 입력으로 저장합니다.

```sh
python3 -m pip install -r scripts/requirements-asr-audio-benchmark.txt
python3 scripts/benchmark-korean-asr.py --profile small --model-dir /path/to/pinned-whisper-small \
  --cache /tmp/shortcut-asr-audio --fetch --output /tmp/small.json --text-fixture /tmp/small-review.json
python3 scripts/benchmark-korean-asr.py --profile turbo --model-dir /path/to/pinned-whisper-turbo \
  --cache /tmp/shortcut-asr-audio --output /tmp/turbo.json --text-fixture /tmp/turbo-review.json
python3 scripts/evaluate-asr.py --fixture /tmp/turbo-review.json --summary
```

CPU `INT8`, 2스레드, 한국어 고정, 빔 3, VAD 최소 무음 380ms로 비교합니다. 실시간 배수는 인식 시간을 원음 시간으로 나눈 값이며 미디어 변환·모델 로딩 시간은 별도입니다. 음성 자체를 내려받아 재인식하므로 고정 문자열 교정 평가와 측정 범위가 다릅니다. 이 세 자료에는 사람이 검수한 시간 정답이 없어 정렬 오차는 집계하지 않습니다.

| 원음 표본 | Small 공백 포함 CER | Turbo 공백 포함 CER |
| --- | ---: | ---: |
| FLEURS 3개 | 24/202 (11.88%) | 17/202 (8.42%) |
| Common Voice 3개 | 17/94 (18.09%) | 12/94 (12.77%) |
| 한·일 혼용 6개 | 72/174 (41.38%) | 57/174 (32.76%) |

같은 86.052초에서 인식 시간은 Small 39.875초, Turbo 200.202초였습니다. 공백 포함 오류 수는 Turbo가 9개에서 줄고 1개에서 늘었으며 2개에서 같았습니다. 현재 문자열 교정을 적용한 뒤 두 모델 모두 12개 문구가 그대로였습니다. [전체 수치와 발화별 결과](scripts/fixtures/asr-external-audio-results.v1.json)

## 공개 정치 발언 진단

정치 발언은 읽기 및 혼용 평가와 분리했습니다. 서로 다른 녹화·화자 두 명의 실제 원음에서 공개 한국어 자막이 완전히 포함되는 구간을 먼저 선택했습니다. 자막에는 편집 이력이 있으며, 독립 검수한 단어 경계 정보는 없습니다. 현재 자막 교정을 적용해도 두 문구는 바뀌지 않았습니다.

| 녹화 및 구간 | Small 공백 포함 CER | 공백 제외 CER | CPU 인식 시간 |
| --- | ---: | ---: | ---: |
| 1948 김구 발언 3.65–16.80초 | 44/62 (70.97%) | 36/46 (78.26%) | 18.21초 |
| 2024 한동훈 기자회견 37.50–54.25초 | 7/60 (11.67%) | 6/46 (13.04%) | 3.45초 |

현대 기자회견에서 Small은 자막의 `계엄을 건의한`을 `개혐을 권위한`으로 인식했습니다. 기록 음질과 시대가 다른 두 사례의 결과는 정치 영상 일반의 오류율로 해석할 수 없습니다. 김구 원본은 Commons에 퍼블릭 도메인으로 표시되어 있으며 북한 국립영화촬영소가 제작했습니다. 한동훈 영상은 국민의힘TV의 CC BY 3.0으로 Commons 라이선스 검토를 거쳤습니다. 두 한국어 자막은 CC BY-SA 4.0입니다. [김구 원본](https://commons.wikimedia.org/wiki/File:South%E2%80%93North_Meeting_(1948)_%E2%80%93_Speech_of_Kim_Ku.webm), [김구 자막 및 편집 이력](https://commons.wikimedia.org/w/index.php?oldid=1175489975), [한동훈 원본](https://commons.wikimedia.org/?curid=156209876), [한동훈 자막 및 편집 이력](https://commons.wikimedia.org/w/index.php?oldid=966967353)

위 원음 재인식 명령에 `--manifest scripts/fixtures/asr-political-audio.v1.json`을 추가하면 같은 음성과 고정 자막 개정판을 검증합니다. [정치 발언 자료 목록](scripts/fixtures/asr-political-audio.v1.json), [정치 발언 측정 결과](scripts/fixtures/asr-political-audio-results.v1.json)

## 로컬 한국어 단어 정렬 확인

저장소 샘플에 포함된 Zeroth-Korean `112_003_1040`의 대본을 승인 자막으로 고정합니다. 원본 파일 SHA-256을 확인하고, 같은 음성을 1.350초 뒤로 옮긴 대조군과 원래 쉼에 480ms를 더한 대조군을 만듭니다. 원본 정렬 결과를 예상 이동량만큼 옮겨 실제 정렬과 대조합니다. 별도로 FFmpeg `silencedetect`로 음성 앞뒤의 에너지 경계를 기록합니다. 이 재현은 알려진 오디오 변환에 대한 시간 일관성을 측정합니다. 사람이 확인한 어절 경계와 실제 대화·겹말의 정확도는 별도 평가가 필요합니다. [원음과 라이선스](https://www.openslr.org/40/)

```sh
python3 scripts/evaluate-korean-alignment.py --output /tmp/shortcut-alignment-report.json
```

로컬 서버와 같은 고정 WhisperX 및 검증된 한국어 모델을 사용합니다. CPU에서 두 차례 대조한 결과 좌표 이동만으로는 경계 28개 모두 밀리초 단위로 일치했습니다. 무음 삽입 대조군은 경계 28개 중 25개가 예상 이동량에서 80ms 이내였고, 최대 차이는 1,222ms였습니다. 원음 앞뒤의 에너지 경계는 약 1.700초와 9.794초, 모델의 첫 단어 시작과 마지막 단어 끝은 1.761초와 10.100초였습니다. [로컬 정렬 준비](local-server/README.md#전사-재사용과-선택-구간-시간-정렬)
