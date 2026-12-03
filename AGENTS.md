# 쇼트컷 스튜디오 수정 안내

- 정적 사이트는 `dist/`에서 실행됩니다. 화면의 공통 HTML을 수정하면 `dist/index.html`과 `dist/youtube/index.html`에 같은 변경을 반영하세요.
- GitHub의 `main`을 기준으로 변경하세요. 배포하는 변경은 GitHub에도 반영하고, 커밋이나 풀 리퀘스트 링크를 작업 결과에 남기세요.
- 비공개 Sites를 갱신할 때는 기존 배포의 정적 파일이 있는 별도 체크아웃에 `node scripts/stage-sites-release.mjs <public-dist> <site-dist> <release-id>`로 새 브라우저 코드를 넣으세요. 이미 열린 탭이 기존 모듈을 계속 사용할 수 있도록 기존 경로와 이전 릴리스 폴더를 보존하세요.
- `local-server/`는 별도 웹 화면과 렌더링 파이프라인을 갖춘 독립 실행판입니다. 두 실행판에 공통으로 적용하는 동작을 수정할 때는 각 진입점에서 확인하세요.
- 자막을 수정할 때는 원본 영상의 절대 시간과 클립 시작을 기준으로 한 상대 시간을 구분하세요. 브라우저판에서 승인한 자막 문구와 시간을 MP4와 SRT에 공통으로 사용합니다.
- 테스트에는 저장소의 공개 샘플과 합성 데이터를 사용하세요. 원본 업로드, 비공개 검토본, 임시 다운로드 URL, 자격 증명, 비공개 배포 설정, `.jobs`, 모델 캐시와 가상환경은 Git에 추가하지 마세요.
- 화면이나 작업 결과가 달라지면 `CHANGELOG.md`에 한국 표준시 날짜와 변경 내용을 남기세요. 실행 방법이 달라지면 해당 실행판의 README도 갱신하세요.
- 보내기 전 `node --test tests/*.test.mjs`, `cmp dist/index.html dist/youtube/index.html`, `python3 -m compileall -q local-server`를 확인하세요. 미디어 처리 변경은 해당 진입점에서 샘플로 실행해 결과 영상과 SRT를 함께 확인하세요.
- GitHub의 푸시 및 풀 리퀘스트 검증과 Codex Sites의 게시를 각 도구에서 확인하세요. GitHub 검증에는 사이트 게시 권한을 사용하지 않습니다.
