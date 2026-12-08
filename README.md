# AMPS 녹음 가이드

실용음악과 AMPS 스튜디오 사용법과 문제 해결 안내 페이지입니다.

- 페이지 주소: https://orcabong.github.io/amps_guide/ (GitHub Pages)
- 내용은 `index.html` 한 파일에 모두 들어 있습니다.
- 탭 숨기기: `index.html`에서 `const HIDE=[...]`를 찾아 숨길 탭 이름을 넣거나 빼면 됩니다. (setup, trouble, ask, words, license, eng)
- 장비 상태 탭: 구글 시트 "AMPS 장비 상태 공지"(링크 보기 공유)를 읽어 보여줍니다. 시트가 안 열리면 `STATUS_FALLBACK`을 보여줍니다. 고장 제보는 `apps-script/report.gs`를 비공개 시트 "AMPS 고장 제보"에 붙여 웹 앱으로 배포하고, 그 주소를 `REPORT_ENDPOINT`에 넣으면 페이지에 제보 칸이 나타납니다.
