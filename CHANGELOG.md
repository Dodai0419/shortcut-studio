# 변경 이력

아래 시각은 Git 작성 시각을 한국 표준시(KST, UTC+9)로 표시한 값입니다.

## 2026-12-03

- 새 작업을 시작해도 이전 결과를 계속 볼 수 있고, 브라우저 작업 기록에서 완료한 MP4와 SRT를 다시 열 수 있습니다.
- YouTube에서 전체 원본을 가져오는 단계와 쇼트컷에서 구간·자막을 편집하는 단계를 나눴습니다. Whisper Small 정밀 모드, 자막 시각 일괄 조정과 현재 재생점 적용을 추가했습니다. 오디오와 영상 트랙의 시작 시각이 달라도 원음, 편집 미리보기, MP4와 SRT를 같은 시점으로 계산합니다.
- 브라우저 다운로드가 제한된 경우를 위해 결과 카드에 영상 열기, 파일로 저장, 지원 기기의 공유 저장을 추가했습니다. 로컬 서버판은 다운로드 응답을 첨부 파일로 보냅니다.
- 공개 GitHub 이관용으로 브라우저판의 기존 커밋 날짜를 보존하고, 로컬 서버판 소스와 자동 검사 워크플로를 추가했습니다. 한국어 샘플에는 CC BY 4.0 공개 음성을 사용합니다.

| 시각 (KST) | 변경 | 커밋 |
| --- | --- | --- |
| 17:39:28 | 인식 결과의 단어 시간이 빠져도 자막 문구를 보존하고, 원본 영상 전체의 SRT를 가져와 클립마다 검토하고 내보낼 수 있게 했습니다. | [`f67abdd`](https://github.com/Dodai0419/shortcut-studio/commit/f67abdd49cf32660ae20a7ccfa5cde4cfd076f6e) |
| 17:15:54 | 한국어 띄어쓰기·맞춤법 제안과 용어 힌트를 추가했습니다. 자막 검토에서 선택한 구간의 소리를 다시 확인해 용어 교정을 제안합니다. | [`427e09c`](https://github.com/Dodai0419/shortcut-studio/commit/427e09c80c60003a2ba5b1ef2b93325fa0beca31) |
| 16:37:48 | 클립별 자막 문구와 시간 편집, 원음 확인, 승인, 브라우저의 검토본 저장, 승인한 자막의 MP4·SRT 출력을 추가했습니다. | [`fd78fb9`](https://github.com/Dodai0419/shortcut-studio/commit/fd78fb9b24d9a1f041f27263dde97a8f6b0bbf90) |
| 15:51:39 | 영상 입력 흐름에서 제목과 자막 설정을 공통으로 쓰고, 브라우저 렌더링에 자동 자막과 제목을 연결했습니다. | [`ae9c077`](https://github.com/Dodai0419/shortcut-studio/commit/ae9c07762973eb017b9fafbb88ab7c6c78b39208) |
| 15:32:39 | 제목과 원본 영상 사이 여백을 줄이고, 포맷별 세로 화면과 샘플의 구도를 조정했습니다. | [`4f7268a`](https://github.com/Dodai0419/shortcut-studio/commit/4f7268a09c421b32edddce8da9173e5c1ed2e640) |
| 15:22:53 | vidIQ에서 받은 원본 링크를 불러오는 경로와 클립 최소·최대 길이 설정을 추가하고, 제목 영역을 조정했습니다. | [`98c15d0`](https://github.com/Dodai0419/shortcut-studio/commit/98c15d03eaf99c95122f1a5e88bb65e714a550ef) |
| 14:47:16 | 7개 편집 포맷, 파일 및 YouTube 링크 입력 화면, 브라우저 내 쇼츠 렌더링을 갖춘 첫 브라우저판의 코드를 저장했습니다. | [`a3d52cc`](https://github.com/Dodai0419/shortcut-studio/commit/a3d52ccf6d25831c19b9f436ffae3d93c89bcd97) |
