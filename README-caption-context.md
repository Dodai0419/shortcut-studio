# 한국어 자막 교정 근거 데이터

`dist/data/caption-context.v2.json`과 그 브라우저용 사본 `dist/caption-context-trained.mjs`는 한국어 후보 641개의 발음·표기·문맥 빈도와 실제 ASR 치환 3종을 담습니다. 생성기는 공개 자료에서 빈도를 추정하며 사용자 영상이나 자막을 수집하지 않습니다. 출처, 수정 사항 및 라이선스는 [배포 고지](dist/vendor/caption-context/NOTICE.txt)에 있습니다.

| 자료 | 집계 방식 | 검증 분리 |
| --- | --- | --- |
| NAVER UGTPHON 한국어 `ef0d5a0` | 학습 1,976문장의 정규 표기와 바로 앞뒤 어절, 발음이 유사한 표기 변형 8종 | 공식 개발 246문장과 시험 275문장은 집계 제외 |
| 송영숙 ChatbotData `a2b2f8e` | 문답 11,823행에서 질문·답변을 독립 문장으로 취급하고 중복 제거. 17,406문장으로 집계 | 중복 제거 후 문장 SHA-256 첫 32비트의 나머지로 2,030문장 분리 |
| IPA-Dict 한국어 `8943048` | 파일 62,676줄 중 한글 1~8글자 표기 62,072종을 조회하고 필요한 발음만 추출 | 사전은 후보 생성용 |
| 국회법·지방자치법 | 공식 법령의 짧은 7개 발췌에서 용어와 이웃 어절 집계 | `제명될`은 지방자치법에서 확인. 사용자 예문의 전체 구절은 평가 가설 |
| Zeroth-Korean 실음성 | Whisper small CPU INT8 실측에서 4명·8발화만 사용. 자모 편집거리 3 이하이며 정답 어절이 사전에 있는 치환 수집. 수치·지정 고유명사가 포함된 구간 제외 | 다른 6명의 12발화 중 학습과 같은 문장 1건을 빼고 11발화 유지 |

훈련 자료에서 한글 어절 80,332회와 인접한 두 어절 조합 59,674회를 세었습니다. 각 목표의 양끝에서 자주 등장한 이웃을 방향별로 최대 3개 보관합니다. 독립 ChatbotData 문장에서 후보 어절이 등장한 1,233회 중 250회에서 훈련에서 본 이웃을 찾았습니다. Zeroth 독립 발화 11개에서 필터에 해당하는 치환 2건을 찾았고, 두 치환 모두 훈련 자료에 없었습니다. 이 측정은 공개 읽기 표본과 작은 대화 텍스트 표본에 해당합니다.

`제명될`에는 법령에 실제로 나타난 표기와 `제명되다`의 사전 발음이 들어 있습니다. `제 명대`→`제명될` 제안은 검토한 표현 규칙, 발음 및 `사유`라는 문맥에 근거합니다. 이 치환은 공개 음성에서 관측된 오류쌍에 포함되지 않습니다.

## 실행 계약과 활성 후보

저장한 목표 후보는 641개이며 활성 상태는 검토한 표현 6개와 학습 자료 후보 0개입니다. 다어절의 `교육부 장관이`, `군량미 확보`는 각각 구절 및 양쪽 이웃이 실제로 한 번 관측됐으며 ASR에서도 각각 한 화자·한 발화에서만 확인됐습니다. 각각 `insufficient-phrase-observations`, `insufficient-bilateral-context`, `insufficient-independent-asr`가 기록됩니다. `분`→`푼`에는 단일 음절에 적용하는 `standalone-syllable-risk`도 기록합니다.

학습 자료에서 활성화하려면 목표 구절 2회 이상, 동일한 인식 오류의 독립 화자 2명·독립 발화 2건 이상, 양쪽에서 각각 3회 이상 나타난 문맥이 필요합니다. 인식문과 양쪽 문맥이 들어맞아도 학습 자료 후보는 검토 제안으로 남습니다. 저장된 교정이나 승인 자막은 후보 적용 대상으로 삼지 않습니다.

| 필드 | 의미 |
| --- | --- |
| `entries[].targetTokens`, `observedAsrPairs[].heardTokens` | 구절을 어절 배열로 기록합니다. 다어절 목표의 빈도는 구절 전체로 셉니다. |
| `counts.phrase`, `contexts.left`, `contexts.right` | 정답 표기의 전체 관측 횟수와 구절 양끝 바로 옆의 어절 및 빈도입니다. |
| `observedAsrPairs` | 실제 인식 오류의 출처 ID, 모델 ID, 버전, 오류 발생 횟수와 독립 화자·발화 수입니다. 출처의 디코딩 옵션은 `sources`에 저장됩니다. |
| `pronunciations`, `spellings`, `attestations` | 사전 발음, SNS 표기 변형, 법령 출처입니다. 각각 실제 인식 오류 채택 기준과 분리합니다. |
| `facts` | 전체 후보, 독립 검증 분할, 유효한 오류쌍, 활성 후보 및 제외 사유별 집계입니다. |

브라우저 `compileCaptionDictionary()`는 `dictionary`와 `diagnostics`를 반환합니다. 로컬 서버의 `compile_caption_dictionary()`도 같은 진단을 반환합니다. 제안의 `evidence.source`는 `curated-context` 또는 `corpus-collocation`이며, 실제 음성 치환이 연결된 경우는 별도 `evidence.observedAsr`에 남깁니다. 공개 평가 표본을 그대로 사용하는 검증과 별도의 합성 다어절 활성화 검증을 양쪽 런타임에서 실행합니다.

## 다시 생성하기

Python 3.10 이상과 공개 파일을 내려받을 수 있는 네트워크가 필요합니다. 표준 라이브러리만 사용합니다. Zeroth 음성에 대해 이미 실행한 STT의 일부 공개 결과는 [고정 평가 표본](scripts/fixtures/caption-context-zeroth.json)에 포함되어 있습니다. 개인 영상, 파일 서버 주소 및 음성 자체는 포함되어 있지 않습니다.

```sh
python3 scripts/train-caption-context.py \
  --scratch /tmp/shortcut-caption-training \
  --output dist/caption-context-trained.mjs \
  --report /tmp/shortcut-caption-training/report.json
```

생성기는 공개 입력 버전과 SHA-256을 검증하고 JSON 및 ES 모듈 사본을 동시에 생성합니다. 모듈과 JSON의 데이터 일치는 [브라우저 테스트](tests/caption-context-candidates.test.mjs), 로컬 실행 결과는 [서버 테스트](local-server/test_caption_context_contract.py)에서 확인합니다.
