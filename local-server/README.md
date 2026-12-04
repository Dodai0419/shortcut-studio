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
