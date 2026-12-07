# 쇼트컷 스튜디오

긴 영상의 주요 구간을 골라 세로형 쇼츠를 만드는 한국어 편집 앱입니다. 영상 파일이나 YouTube 링크를 넣고 포맷과 개수를 지정하면, 서버가 원본 분석과 렌더링을 처리합니다. 생성 결과는 브라우저에서 재생하고 개별 MP4, SRT 자막, 전체 ZIP으로 받을 수 있습니다.

## 실행

Python 3.10 이상, FFmpeg와 ffprobe가 필요합니다. FFmpeg는 H.264 인코딩용 `libx264`와 자막 합성용 `libass`를 포함해야 합니다. 한국어 결과물에는 Noto Sans CJK KR과 Noto Serif CJK KR을 설치하면 포맷의 서체가 그대로 적용됩니다. Debian·Ubuntu에서는 `ffmpeg`와 `fonts-noto-cjk` 패키지로 설치할 수 있습니다. YouTube 링크를 사용하려면 Node.js 22 이상 또는 Deno 2.3 이상을 설치하고, 서버를 실행하는 컴퓨터에서 YouTube에 연결할 수 있어야 합니다.

```sh
cd local-server
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
sh run.sh
```

브라우저에서 `http://127.0.0.1:3000/youtube`를 열면 링크 입력 화면으로 바로 이동합니다. 첫 음성 분석 시 Whisper 모델을 내려받을 수 있도록 인터넷이 필요합니다. 이후 영상과 오디오는 실행 중인 컴퓨터에서 처리합니다.

Codex Cloud에서 접속하는 경우 공유 브라우저에서 실행 중인 사이트를 열 수 있습니다. 내 기기의 브라우저에서 열려면 환경 편집의 **HTTP Previews**에 포트 `3000`을 추가한 뒤 **Apply to this chat**을 선택하고 생성된 미리보기 URL을 사용하세요.

1. 강의·교육, 제품 리뷰, 스포츠, 크리에이터, 인터뷰, 게임, 브랜드 중 포맷을 고릅니다.
2. 영상 파일을 올리거나 **YouTube 링크**에 영상 주소를 붙여 넣고 개수와 길이를 설정합니다. 원본 크기는 최대 2GB이며, 파일 업로드는 MP4, MOV, M4V, MKV, WebM, AVI를 지원합니다. 한 작업에서 0~20개를 지정할 수 있습니다.
3. 자막 위치, 글꼴, 크기, 강조 색상을 확인한 뒤 쇼츠를 생성합니다. 샘플 영상으로도 같은 흐름을 실행할 수 있습니다.
4. 생성 결과에서 어느 원본 구간이 쓰였는지 확인하고 필요한 파일을 받습니다.

## YouTube 링크 가져오기

- `youtube.com/watch`, `youtu.be`, `/shorts` 등 영상 한 편의 주소를 지원합니다. 주소에 재생목록이나 시작 시간이 붙어 있어도 해당 영상만 가져옵니다.
- 다운로드와 편집에 사용 권한이 있는 영상의 링크를 넣으세요. 서버는 `yt-dlp`와 EJS로 공개 영상의 스트림을 가져오고, 필요한 경우 FFmpeg로 영상과 음성을 합칩니다. 다운로드가 끝나면 파일 업로드와 동일한 과정으로 자막과 쇼츠를 생성합니다.
- 접근 확인이 필요한 영상, 진행 중인 라이브, 연결 제한은 작업 결과에 표시됩니다. 이 Cloud 환경에서는 앱이 YouTube로 직접 여는 HTTPS 연결이 프록시에서 403으로 거부됐습니다. 사용 권한이 있는 원본을 파일로 넣거나 YouTube에 연결할 수 있는 컴퓨터에서 앱을 실행할 수 있습니다.
- ChatGPT에서 받은 작업 요청은 vidIQ의 YouTube 가져오기로 편집 권한이 있는 영상의 원본을 받아 같은 쇼트컷 엔진에서 처리할 수 있습니다. Creative Commons로 공개된 Big Buck Bunny 예고편에서 원본 가져오기와 1080×1920 쇼츠 두 개 생성을 확인했습니다. [vidIQ 연결 안내](https://support.vidiq.com/en/articles/15082430-vidiq-mcp) · [예고편 크레딧](https://commons.wikimedia.org/wiki/File:Big_Buck_Bunny_Trailer_1080p.ogv)
- 작업 상태에는 가져오기와 인코딩 진행률이 표시됩니다. 임시 원본은 작업이 끝나면 정리됩니다.

## 영상 처리

- 원본 전체의 발화, 화제 연결, 첫 질문과 뒤이어 나오는 결론, 장면 전환과 무음 경계를 함께 비교해 구간을 고릅니다. 최소·최대 길이를 지정한 요청은 그 범위에서 겹치지 않는 클립을 고릅니다. 이전 방식의 단일 목표 길이를 쓰는 요청은 원본이 짧을 때 길이가 조정되거나 구간이 일부 겹칠 수 있습니다.
- 작업 설정의 배경음악을 켜면 외부 음원 없이 앱에서 만든 건반 또는 리듬을 더합니다. 자동 낮춤은 원본 소리가 강할 때 음악을 낮춥니다. 고정 음량에서는 슬라이더에 설정한 값을 사용합니다. 기본은 꺼져 있습니다.
- 강의와 게임처럼 화면 정보가 중요한 포맷은 원본 프레임을 보존합니다. 인물 중심 포맷은 얼굴 위치를 이용해 세로 영역을 정하고 감지가 어려운 경우 중앙을 기준으로 렌더링합니다.
- 한국어 음성이 인식되면 MP4에 시각 스타일을 합성하고 별도 SRT를 저장합니다. 음성이 없거나 모델을 불러올 수 없는 경우 장면과 음량을 기준으로 결과를 생성하며 화면에 자막 상태를 표시합니다.
- 출력 영상은 기본 1080×1920 H.264 MP4입니다. 완료된 결과는 실행 폴더의 `.jobs`에 남고 처리된 원본 업로드는 삭제합니다. `SHORTS_JOB_DIR`로 작업 디렉터리를 지정할 수 있습니다.

## 전사 재사용과 선택 구간 시간 정렬

- 기본 음성 인식은 CPU INT8입니다. 서버를 실행하는 환경의 `SHORTS_WHISPER_DEVICE=cuda`, `SHORTS_WHISPER_COMPUTE_TYPE=float16` 또는 `int8_float16`으로 CUDA를 요청할 수 있습니다. 실행 장치가 지원되지 않으면 같은 모델을 CPU에서 시도하며 전사 상태에 실제 장치와 사유를 기록합니다.
- 같은 브라우저에서 같은 원본·오디오 트랙·인식 설정으로 편집하면 서버의 `.jobs/.transcripts`에서 전사를 가져옵니다. 키는 원본 전체 바이트, 모델·언어·용어·실행 설정을 검증합니다. 전사 내용과 작업 기록은 서버 실행 폴더에 보관됩니다. 보관 중인 전사는 같은 원본을 올린 브라우저의 쿠키로 인증합니다.
- `/api/jobs` 응답의 `transcript.id`로 `GET /api/transcripts/{id}`에서 원본 기준 전사와 완료·실패 창을 조회합니다. 원본이 연결된 작업 ID를 `sourceJobId`로 보내 `POST /api/transcripts`에서 새 설정으로 인식할 수 있습니다. `POST /api/transcripts/{id}/retry`는 실패한 `windowIds`만 보낼 수 있고, `/cancel`은 완료 창을 보존한 채 남은 인식을 중단합니다. 서버가 처리 중이던 창은 재시작 후 중단으로 표시됩니다.
- 전사 문구 수정은 `PATCH /api/transcripts/{id}`에 `expectedRevision`과 `edits`를 보냅니다. 각 edit는 `segmentId`, `text`를 사용합니다. 문구 유지 승인에는 `reviewStatus: "approved"`를 보내며 승인만으로 문구 리비전을 올리지 않습니다. `/api/jobs`에 `transcript_id`와 `transcript_revision`을 지정하면 재업로드한 원본·트랙을 검사해 그 전사 버전을 사용합니다.
- 제목은 자동 제안, 직접 입력, 표시 안 함 중 선택할 수 있습니다. 자막이 바뀌면 기존 자동 제목을 확인한 뒤 현재 자막으로 다시 제안하거나 직접 정합니다. 승인한 제목과 자막을 MP4로 만들고, SRT에는 승인 자막만 들어갑니다.
- **원음에 단어 시간 맞추기**는 선택 설치 기능입니다. 검수 화면에서 쇼츠의 자막을 확인한 뒤, 클립에 완전히 포함된 원본 발화를 선택해 실행하세요. **단어 시간 JSON**에서 선택 발화의 원본 기준 시각, 원본 식별 정보, 전사·정렬 리비전을 내려받을 수 있습니다. 문구나 표시 구간을 다시 바꾸면 그 클립의 적용을 해제합니다. 자막 강조가 켜진 MP4는 승인된 표시 구간 안에서 확인한 단어를 강조합니다. SRT에는 동일한 승인 문구와 자막 구간이 들어갑니다.
- [WhisperX 고정 소스](https://github.com/m-bain/whisperX/tree/8d8e43bf3698dd1df4b011c0f1a8dd1d468ae365), [한국어 고정 모델 스냅숏](https://huggingface.co/kresnik/wav2vec2-large-xlsr-korean/tree/629c9a3501c10ba128bf3fa1eebb12af3be03f61), NLTK `punkt_tab`을 로컬에 준비합니다. `SHORTS_WHISPERX_KOREAN_MODEL`에 해당 디렉터리를 지정합니다. 모델의 safetensors와 설정 파일은 해시를 확인하며, 검수 도중에는 모델을 내려받지 않습니다. 숫자·영문·사전에 없는 글자는 시간이 미확정으로 남을 수 있습니다. 긴 쉼과 겹쳐 말하는 구간에서는 재생으로 타이밍을 확인하세요.
- API로는 같은 원본의 `sourceJobId`, `expectedRevision`, 승인한 `segmentIds`를 `POST /api/transcripts/{id}/align`에 보냅니다. 응답의 작업 ID를 `GET /api/transcripts/{id}`에서 확인합니다. MP4 승인 요청 `POST /api/jobs/{jobId}/review`에 `alignment: {transcriptRevision, alignmentRevision, selections: [{clipId, segmentId}]}`를 보내면 서버가 저장된 정렬 스냅숏을 적용합니다. `alignment`가 없는 기존 승인 요청도 사용할 수 있습니다. 문구나 선택한 시간 리비전이 달라졌으면 `409`를 반환합니다.

저장소 루트에서 선택 정렬 모델을 준비하는 예입니다. 앱을 실행할 Python 환경에서 실행하세요.

```sh
python3 -m pip install 'whisperx @ git+https://github.com/m-bain/whisperX.git@8d8e43bf3698dd1df4b011c0f1a8dd1d468ae365'
python3 -m nltk.downloader punkt_tab
hf download kresnik/wav2vec2-large-xlsr-korean \
  config.json model.safetensors preprocessor_config.json tokenizer_config.json vocab.json \
  --revision 629c9a3501c10ba128bf3fa1eebb12af3be03f61 --local-dir /path/to/shortcut-korean-aligner
export SHORTS_WHISPERX_KOREAN_MODEL=/path/to/shortcut-korean-aligner
```

실제 한국어 모델로 공개 Zeroth-Korean 음성의 정렬을 재현하려면 저장소 루트에서 `python scripts/evaluate-korean-alignment.py --output alignment-report.json`을 실행하세요. 이 평가는 정확한 오디오 시프트와 무음 삽입에 대한 경계 이동을 검증하며, 사람 손으로 표시한 어절 경계 정확도 자료는 아닙니다. [평가 방법](../README-asr-evaluation.md)

## Ollama로 제목 제안

로컬에 설치한 Ollama 모델을 자동 제목 후보 선택에 사용할 수 있습니다. Ollama 서비스의 클라우드 기능을 끈 상태로 실행하고 `ollama list`에 이미 표시되는 로컬 모델 태그를 지정하세요. 서비스 프로세스를 직접 시작할 때는 `OLLAMA_NO_CLOUD=1 ollama serve`를 별도 터미널에서 실행합니다. 이 옵션은 기본으로 꺼져 있습니다. [Ollama 구조화 응답 문서](https://docs.ollama.com/capabilities/structured-outputs) · [Ollama 클라우드 기능 설정](https://docs.ollama.com/faq#how-do-i-disable-ollama-s-cloud-features)

```sh
export SHORTS_OLLAMA_HEADLINE_MODEL='<설치한 모델 태그>'
export SHORTS_OLLAMA_HEADLINE_URL='http://127.0.0.1:11434'
sh run.sh
```

- 설정이 유효하면 자동 제목 설정과 검수 화면에 **로컬 모델로 제목 제안**이 표시됩니다. 이 버튼을 누르면 루프백 HTTP(`127.0.0.1`, `localhost`, `::1`)의 모델 정보를 먼저 확인한 뒤 쇼츠에 포함된 근거 문장과 ID를 최대 여섯 개 보냅니다. 전송 데이터는 제목 근거 문장과 ID입니다. 원격 모델이 확인되면 제목 근거의 전송을 중단합니다.
- 제목 후보는 근거 문장과 같거나 정해진 짧은 도입구 한 개만 생략할 수 있습니다. 숫자·이름·부정·조건을 바꾼 응답, 제목 영역을 벗어나는 문구, 다른 근거 ID를 반환한 응답은 제외합니다. 요청 한도나 제한 시간을 넘기면 기본 자동 제목을 사용합니다.
- 모델 태그, 결과 상태와 원본 근거를 제안에 기록합니다. 사용자가 검수한 문구와 시간을 바꾸면 기존 제안의 승인이 막힙니다. MP4를 다시 렌더링할 때는 이미 승인한 제목을 사용합니다.

## 오픈소스와 디자인 출처

초기 조사에서 다음 저장소를 얕은 복제로 내려받아 기능을 검토했습니다.

| 저장소 | 확인한 커밋 | 적용 범위 |
| --- | --- | --- |
| [AutoClip](https://github.com/zhouxiaoka/autoclip) | `2c5374402bfbcf3fd38147147879c1daccd2e479` | 배포된 YuNet 모델과 모델 초기화 방식 활용 |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | `6cb639e70786aea42b9233006ae60eaf07190bdb` | 로컬 음성 인식과 단어 타임코드 |
| [PySceneDetect](https://github.com/Breakthrough/PySceneDetect) | `ef237135a10d0a9573094f218176ff5a792611b8` | 장면 전환 검출 |
| [OpenShorts](https://github.com/mutonby/openshorts) | `84046a7de6441f3cc8a056434d0e74dd13b87361` | 포맷, 화자 추적, 자막 배치 설계 참고 |
| [yt-dlp](https://github.com/yt-dlp/yt-dlp) | `74783ff0fa868813bbecce7f9ba6e1c964e4ca8d` | 검토한 소스. 앱은 재현 가능한 [2026.11.23 릴리스](https://github.com/yt-dlp/yt-dlp/releases/tag/2026.11.23) 사용 |
| [yt-dlp EJS](https://github.com/yt-dlp/ejs) | `6ff3d801128fa7494140d7ec833d5f36f614916b` | 검토한 소스. 앱은 yt-dlp 배포판과 함께 설치되는 EJS 사용 |

인물 검출은 [OpenCV](https://github.com/opencv/opencv), 영상·음성 처리와 합성은 [FFmpeg](https://ffmpeg.org/), UI 글꼴은 [Pretendard](https://github.com/orioncactus/pretendard)를 사용합니다. 동봉된 모델과 글꼴의 라이선스는 `models/`와 `licenses/`에서 확인할 수 있습니다.

강의형 화면 보존과 상단 헤드라인, 인터뷰형 자막 높이, 팟캐스트형 단어 강조는 아래 레퍼런스를 바탕으로 구현했습니다. 앱의 포맷 사진은 생성 이미지입니다. [요청 게시물](https://www.instagram.com/claudedev_kr/reel/DgY-CyXTVno/) · [Enlit](https://www.enlit.co.kr/#features) · [강의 릴스](https://www.instagram.com/reel/DdbDm5YTjIL/) · [인터뷰 릴스](https://www.instagram.com/reel/DbnPpgVMZd2/) · [팟캐스트 릴스](https://www.instagram.com/reel/DfGL-SWurdE/)

한국어 샘플 영상은 생성 이미지에 Zeroth Project의 Zeroth-Korean 공개 음성을 붙여 구성했습니다. 음량을 맞추고 쉼을 넣어 연결했습니다. [음성 원본](https://www.openslr.org/40/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [발화별 출처](../dist/licenses/README.txt)

YouTube 가져오기에는 공식 Python API와 EJS 설치 문서를 사용했습니다. Cloud에서 발생할 수 있는 연결 오류와 가져오기 작업 큐 구성은 개발자 사례도 검토했습니다. [yt-dlp Python API](https://github.com/yt-dlp/yt-dlp#embedding-yt-dlp) · [EJS](https://github.com/yt-dlp/yt-dlp/wiki/EJS) · [개발자 이슈](https://github.com/yt-dlp/yt-dlp/issues/17681) · [Reddit 토론](https://www.reddit.com/r/youtubedl/comments/1xm52wg/curious_about_how_ytdlp_and_similar_video/) · [작업 큐 사례](https://dev.to/tubemixlab/what-broke-when-i-put-yt-dlp-and-ffmpeg-behind-a-job-queue-and-what-fixed-it-4fah)
