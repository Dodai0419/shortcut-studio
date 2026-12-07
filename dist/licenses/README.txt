쇼트컷 스튜디오 · 오픈소스 및 샘플

영상 처리
Mediabunny 1.66.5 — Mozilla Public License 2.0
https://github.com/Vanilagy/mediabunny
https://www.npmjs.com/package/mediabunny/v/1.66.5

기기 내 음성 인식
Transformers.js 3.7.2 — Apache License 2.0
https://github.com/huggingface/transformers.js
Xenova Whisper Tiny ONNX — Apache License 2.0
https://huggingface.co/Xenova/whisper-tiny/tree/5332fcc35e32a33b86612b9a57a89be7906102b1
Xenova Whisper Base ONNX — Apache License 2.0
https://huggingface.co/Xenova/whisper-base/tree/64da57285918e20ea79ea5c88eed7197933abaa8
Xenova Whisper Small ONNX — Apache License 2.0
https://huggingface.co/Xenova/whisper-small/tree/2d67713f236afa48a18992566e7647f6ca848e13
Silero VAD 6.3 — MIT License
https://github.com/snakers4/silero-vad/tree/63d4a2a7bfce8cd9bb39ed8fa0afcb5236d73e01
ONNX Runtime Web — MIT License
https://github.com/microsoft/onnxruntime
모델 파일을 브라우저에서 내려받아 처리합니다. 영상과 음성은 모델 제공자에게 전송되지 않습니다.

브라우저 한국어 맞춤법 검사
GeulLint — MIT License
https://github.com/binibinibin123/geullint/tree/22f4d51a8bc9ec769eb23380cb832ed65928df81
공식 GitHub Pages 배포의 WebAssembly 검사기와 라이선스를 포함합니다. 자막 문구는 브라우저에서 검사합니다.

브라우저 발음 후보와 한국어 문맥 점수
Toss es-hangul 2.4.0 — MIT License
https://github.com/toss/es-hangul/tree/b48ebe9a1d1b186f53cd5ec83c978a4758facf76
LASSL RoBERTa-ko-small — Apache License 2.0
https://huggingface.co/lassl/roberta-ko-small/tree/cdf55ffe4dc1fed77e2b0ebf46de93fe370281ce
배포용 ONNX 변환과 출처는 assets/models/caption-context-lassl-v1의 NOTICE에 있습니다.

글꼴
Pretendard Variable 1.3.9 — SIL Open Font License 1.1
https://github.com/orioncactus/pretendard

샘플 쇼츠
한국어 생성 샘플 — 아래 Zeroth-Korean 음성의 112_003_1040, 112_003_2713 구간에서 세로 영상과 자막을 만들었습니다. 강의 샘플에는 자체 제작 연주곡을 추가했습니다.

이전 샘플 쇼츠
Big Buck Bunny Trailer © Blender Foundation — CC BY 3.0
원본 영상에서 구간을 선택하고 세로 화면으로 재편집했습니다.
https://commons.wikimedia.org/wiki/File:Big_Buck_Bunny_Trailer_1080p.ogv
https://creativecommons.org/licenses/by/3.0/

한국어 샘플 원본
음성은 Zeroth-Korean, Zeroth Project (Lucas Jo, Wonkyum Lee) — CC BY 4.0
아래 발화의 음량을 맞추고 쉼을 넣어 연결한 후 생성 이미지 영상에 합성했습니다.
112_003_1040, 112_003_1183, 112_003_1316, 112_003_1904,
112_003_2156, 112_003_2713, 112_003_2749, 112_003_2940
https://www.openslr.org/40/
https://creativecommons.org/licenses/by/4.0/

릴스 포맷 설계 참고

강의·교육, 제품 리뷰, 스포츠, 게임, 브랜드는 제목과 원본을 다른 영역에 놓습니다.
처음 제공된 Enlit 예시에서는 제목의 마지막 글자와 영상 사이가 일반 카드에서 화면 높이의 약 4–6%입니다. 패션 리뷰 예시는 여백이 더 넓습니다.
https://www.enlit.co.kr/#features
1080×1920 기준 제목 글자는 y=430 부근에서 끝나고, 원본은 강의·스포츠·게임에서 y=518, 브랜드에서 y=526, 제품 리뷰에서 y=536부터 시작합니다. 원본의 위쪽 가장자리를 맞추어 가로 영상도 같은 위치에서 시작합니다. 제품 리뷰에는 다른 카드보다 소폭 넓은 간격을 둡니다.
크리에이터와 인터뷰는 인물 중심 화면을 살리기 위해 기본 제목을 비웁니다. 자동 추천은 크리에이터 자막을 아래쪽에, 인터뷰 자막을 중앙 근처에 배치하고 인터뷰의 단어 강조는 줄였습니다.

2026년 10~11월 한국 릴스에서 비교한 사례
- 탑스타 그레이스, 분리된 제목 영역과 자르지 않은 강의 화면 https://www.instagram.com/topstar_grace/reel/DeslUs9y4Dd/
- 깡스타일리스트, 착장 전체가 보이는 패션 컷과 연도·상품 텍스트의 층위 https://www.instagram.com/kkang.stylist/reel/DgFWtD1y9_a/
- young0e24, 착장 전신을 유지하는 상단 한 줄 표기 https://www.instagram.com/young0e24/reel/DfrzU_-JhbK/
- gongjunora, 풀프레임과 하단 짧은 대사 자막 https://www.instagram.com/gongjunora/reel/DgMrFbSoMx8/
- hyun_sutyle, 인물 얼굴과 대화 자막 높이 분리 https://www.instagram.com/hyun_sutyle/reel/Df4PInphLQl/
- adidaskr, 제품마다 원본 구도를 살린 전환과 브랜드 엔드 카드 https://www.instagram.com/adidaskr/reel/DfyVuFOxVb3/
- dohyun_streetworkout, 동작과 장비가 보이는 전신 화면 https://www.instagram.com/dohyun_streetworkout/reel/DeEMYtjtNi6/
선정 후보 목록은 인스팟과 하입나우를 참고했습니다. 공개된 영상에서 프레임 구조를 비교해 제목, 영상, 자막의 배치를 정했습니다.
https://inspot.studio/hot-reels
https://www.hypenow.io/contents/2026-11-10_2026-11-13/analysis-report
Meta 광고의 안전영역 수치는 타이틀과 화면 버튼을 배치하는 비교 기준으로 참고했습니다.
https://eventsmanager.facebook.com/business/ads-guide/update/video/instagram-reels

편집 구현 참고 자료
- Auto-Editor: 음량·움직임에 따른 경계와 짧은 쉼 보존. ed80cb2738e15eee751d931b5f63e0cc99707dcf
https://github.com/WyattBlue/auto-editor
- Silero VAD: 허용 길이에서 쉼을 기준으로 발화 경계를 고르는 방식. 446da2ad95fc90d67a3b12e12ea3f5410b9b3ec4
https://github.com/snakers4/silero-vad
- libass: 제목·자막의 위치, 외곽선, 배경과 현재 단어 강조. 841c52561c39df6767e3948efa8e5307efb11f1f
https://github.com/libass/libass
