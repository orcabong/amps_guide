# AMPS 녹음 가이드

실용음악과 AMPS 스튜디오 사용법과 문제 해결 안내 페이지입니다.

- 페이지 주소: https://orcabong.github.io/amps_guide/ (GitHub Pages)
- 내용은 `index.html` 한 파일에 모두 들어 있습니다.
- 탭 숨기기: `index.html`에서 `const HIDE=[...]`를 찾아 숨길 탭 이름을 넣거나 빼면 됩니다. (setup, trouble, ask, words, license, eng)
- 장비 상태 탭: 비공개 시트 "AMPS 고장 제보"의 "장비 상태"·"장비 목록" 탭을 앱스 스크립트(`REPORT_ENDPOINT`, doGet)로 읽습니다. 못 읽으면 `STATUS_FALLBACK`, `EQUIP`를 씁니다.

## 라이선스 필기시험
- 문제는 비공개 시트의 "문제은행" 탭(사용 Y/N, 문제, 보기 1~4, 정답 번호)에 넣습니다. 정답은 페이지에 들어가지 않습니다.
- 페이지의 라이선스 탭이 `REPORT_ENDPOINT?action=quiz`로 10문제를 무작위로 받고, 채점은 앱스 스크립트(`apps-script/report.gs`)가 합니다. 10문제 모두 맞히면 합격 인증 화면과 인증 번호가 나오고, 모든 응시 기록은 "필기 결과" 탭에 남습니다.
- 숨긴 탭은 주소 끝에 `#license`를 붙이면 미리 볼 수 있습니다.
