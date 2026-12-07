# 쇼트컷 스튜디오

긴 영상에서 주요 구간을 골라 9:16 쇼츠를 만드는 한국어 편집 도구입니다. 강의·교육, 제품 리뷰, 스포츠, 크리에이터, 인터뷰, 게임, 브랜드 중 포맷을 골라 한 작업의 모든 클립에 적용합니다. 생성 개수는 0~20개, 클립 길이는 최소·최대 5~90초로 지정할 수 있습니다. 원본에서 조건을 만족하는 구간이 부족하면 만들 수 있는 개수를 표시합니다.

## 브라우저에서 사용

Python 3가 설치된 컴퓨터에서 저장소를 연 뒤 실행합니다.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

최신 Chrome 또는 Edge에서 `http://127.0.0.1:8080/`이나 `http://127.0.0.1:8080/youtube/`를 엽니다. 브라우저판은 WebCodecs로 영상 처리와 720×1280 MP4 출력을 수행합니다.

1. **파일 업로드**에서 MP4, MOV, M4V, MKV, WebM 파일 또는 샘플 영상을 고릅니다. 최대 파일 크기는 250MB이며, 브라우저가 읽을 수 있는 코덱이어야 합니다.
2. 포맷, 개수, 길이와 제목을 설정합니다. **전체 흐름 비교**는 원본 전체의 장면 변화와 소리를 비교하고 후보 구간의 대사를 확인합니다. **전체 대사 정밀 분석**은 원본 음성 전부를 Whisper Base로 확인합니다. 원본 영상 시간에 맞춘 UTF-8 SRT가 있으면 **원본 자막 SRT**에 넣어서 다시 음성 인식하지 않고 전체 대사를 활용할 수 있습니다. Vrew 등에서 내보낸 SRT를 사용할 수 있으며 한 파일은 4MiB, 30,000개 자막까지 지원합니다.
3. 자막을 켜고 초안을 만듭니다. 원본 SRT가 없으면 브라우저에서 음성을 인식하고, 앞뒤 발화를 참고해 발음이 비슷한 일부 한국어 관용 표현을 교정합니다. 검토 화면에서 원문과 교정 이유를 확인하고 되돌리거나 제안을 적용할 수 있습니다. 문장과 쉼을 기준으로 자막을 나누고 실제 글꼴의 폭을 재어, 좁은 세로 화면에서도 숫자와 단위, 조사나 의존 표현이 떨어지지 않도록 줄을 고릅니다. **정밀 초안 (Whisper Small)**은 첫 사용에 모델 약 250MB를 내려받고 표준보다 시간이 오래 걸립니다. 영상·음성과 자막 작업은 내 기기에서 처리합니다.
4. 자동 제목이 적용되는 포맷에서는 해당 쇼츠의 발화 전체에서 핵심 문구를 제안합니다. 자막 검토 화면에서 제목의 근거가 된 원문과 시각을 확인하고 문구를 바꿀 수 있습니다. 9:16 미리보기에서 MP4에 적용되는 자막 위치를 확인하세요. 강의·리뷰 같은 포맷의 기본 자막은 원본이 표시되는 영역의 하단을 따릅니다. 확인한 자막은 MP4에 합성되며 SRT로도 받을 수 있습니다. 자막 검토본을 저장해 두었다면 같은 원본 영상으로 다시 열 수 있습니다.
5. **생성 결과 → 저장된 작업**에서 이전 완료본을 다시 선택할 수 있습니다. **자동 업데이트**가 켜진 상태에서 새로 만들면 원본과 편집 정보를 이 브라우저에 보관합니다. 편집 정보가 있는 이전 작업은 **원본 연결하고 업데이트**에서 같은 원본을 한 번 선택하세요. 새 렌더링 버전의 사이트를 열면 기존 구간과 승인 자막으로 만든 MP4를 작업 기록에 별도로 추가합니다. **현재 결과 백업 → 백업 파일 받기**로 MP4와 SRT가 든 `.shortcut` 파일을 받고, 다른 기기나 브라우저의 **백업 열기**에서 재생 및 다운로드용으로 복원할 수 있습니다.

구간을 고를 때 맥락 없이 들어도 이해되는 시작, 클립 안에서 나오는 답과 결론, 구체적인 숫자나 팁을 우선합니다. 문장과 무음 경계를 활용해 자연스럽게 자르고, 같은 작업에서 내용이 비슷한 구간의 우선순위를 낮춥니다. 브라우저에서는 자막 검토와 결과 카드에 선정 이유가 표시됩니다.

**배경음악**을 켜면 자체 제작 연주곡 두 가지 중 하나를 미리 듣고 고를 수 있습니다. **자동**은 원본 음성을 기준으로 음악을 낮췄다가 서서히 되돌립니다. **수동**은 선택한 값으로 음악 음량을 고정합니다. 배경음악은 기본으로 꺼져 있습니다.

브라우저판에서 YouTube 영상 주소는 편집 권한이 있는 전체 원본을 vidIQ로 가져오는 요청에 사용합니다. 원본 다운로드 링크가 있으면 **vidIQ에서 받은 원본 링크**로 불러옵니다. 원본을 확인한 다음 같은 화면에서 포맷과 길이를 정하고, 쇼트컷에서 구간 선택·자막 검토·MP4 만들기를 진행합니다.

## 로컬 서버에서 사용

`local-server/`에는 자체 웹 화면과 렌더링 큐가 있는 독립 실행판이 있습니다. Python과 FFmpeg로 1080×1920 영상, 개별 SRT와 결과 ZIP을 만들고, 연결 가능한 환경에서는 yt-dlp로 YouTube 원본을 가져옵니다. 설치, 글꼴 설정, 환경 변수와 실행 방법은 로컬 서버 문서를 참고하세요. [로컬 서버 실행 안내](local-server/README.md)

## 코드와 검증

| 경로 | 역할 |
| --- | --- |
| `dist/` | 브라우저 화면, 영상 편집, 자막 초안과 검토, 정적 배포 파일 |
| `dist/youtube/index.html` | YouTube 링크로 시작하는 경로의 HTML |
| `local-server/` | Python 처리 큐, FFmpeg 합성, 로컬 서버용 웹 화면 |
| `tests/` | 자막 배치, 한국어 표기 교정, 음성 인식 결과 보존, 원본 SRT 경계 검증 |

프로젝트 루트에서 Node.js 22와 Python 3.12로 검증할 수 있습니다.

```sh
node --test tests/*.test.mjs
cmp dist/index.html dist/youtube/index.html
python3 -m compileall -q local-server
```

GitHub Actions는 푸시와 풀 리퀘스트에 같은 검증을 실행합니다. `main`에 푸시하면 검증한 커밋의 `dist/`를 아카이브로 만들어 Actions 결과에 7일간 보관합니다. 기존 서비스는 별도 비공개 배포 환경에서 운영합니다. [검증 워크플로](.github/workflows/check.yml) · [변경 이력](CHANGELOG.md) · [수정 안내](AGENTS.md)

오픈소스, 글꼴, 샘플 영상의 라이선스와 포맷 설계에 참고한 자료는 각 실행판의 문서에 있습니다. [브라우저판 라이선스와 참고 자료](dist/licenses/README.txt) · [로컬 서버 구성과 출처](local-server/README.md#오픈소스와-디자인-출처)

자막의 어절·문장부호 경계, 글꼴 폭과 읽기 속도 기준은 한국어 자막 지침과 공개 자막 편집 도구를 참고했습니다. [W3C 한글 조판](https://github.com/w3c/klreq/tree/87cba931a8f3b62fbf83014444867ae51ade2f3e) · [Subtitle Edit의 자막 시각 조정](https://github.com/SubtitleEdit/subtitleedit/blob/1eb68b681f238927a16525de982cc08fcf8725bb/docs/features/improve-time-codes.md) · [Netflix 한국어 자막 지침](https://partnerhelp.netflixstudios.com/hc/en-us/articles/216001127-Korean-Timed-Text-Style-Guide)

쇼츠 선별은 Chopify의 문장 단위 후보와 중복 처리, PySceneDetect의 주변 프레임 대비 변화량, Auto-Editor의 오디오·움직임 판정을 참고했습니다. 브라우저의 음량 처리는 자체 구현이며 독립 실행판은 FFmpeg의 사이드체인 압축을 사용합니다. [Chopify](https://github.com/mehbul/chopify) · [PySceneDetect](https://github.com/Breakthrough/PySceneDetect) · [Auto-Editor](https://github.com/WyattBlue/auto-editor) · [FFmpeg 필터](https://ffmpeg.org/ffmpeg-filters.html#sidechaincompress)

한국어 문맥 교정은 표준 발음과 관용 표현 용례를 참고합니다. 예를 들어 `뿔뿔이`는 `[뿔뿌리]`로 발음하고 `뿔뿔이 흩어지다`와 같이 쓰입니다. [국립국어원 한국어기초사전](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=61949)

음성 인식 초안에는 자모 거리와 공개 말뭉치에서 구한 앞뒤 어절 빈도로 교정 후보를 만듭니다. 로컬 브라우저의 LASSL 모델은 근거가 있는 일부 후보를 원문과 한 번 더 비교합니다. 원문, 원음, 제안을 확인할 수 있고, 가져온 SRT와 승인한 완료본에는 검토를 거친 문구가 적용됩니다. [데이터와 검증 방법](README-caption-context.md) · [Toss es-hangul](https://github.com/toss/es-hangul) · [네이버 UGTPHON](https://github.com/naver-ai/UGTPHON) · [LASSL 가중치](https://huggingface.co/lassl/roberta-ko-small)
