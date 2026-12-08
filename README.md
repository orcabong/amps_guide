# AMPS · VRS 녹음 가이드

실용음악과 AMPS 스튜디오 사용법과 문제 해결 안내 페이지입니다.

- 페이지 주소: https://orcabong.github.io/amps_guide/ (GitHub Pages)
- 내용은 `index.html` 한 파일에 모두 들어 있습니다.
- 탭 숨기기: `index.html`에서 `const HIDE=[...]`를 찾아 숨길 탭 이름을 넣거나 빼면 됩니다. (setup, trouble, ask, words, license, eng)
- 장비 상태 탭: 비공개 시트 "AMPS 고장 제보"의 "장비 상태"·"장비 목록" 탭을 앱스 스크립트(`REPORT_ENDPOINT`, doGet)로 읽습니다. 못 읽으면 `STATUS_FALLBACK`, `EQUIP`를 씁니다.
- 공간 구분: AMPS와 VRS 페이지가 같은 시트를 씁니다. "장비 상태"·"장비 목록" 탭의 `공간` 열에 AMPS / VRS / 공통을 적으면 각 페이지가 자기 줄만 보여줍니다(빈칸은 AMPS). VRS 고장 제보는 장비 이름 앞에 `[VRS]`가 붙어 같은 "고장 제보" 탭에 쌓입니다. 페이지별 설정은 `const ROOM='AMPS'`.
- VRS 페이지: `vrs/index.html` → https://orcabong.github.io/amps_guide/vrs/ . AMPS 페이지 구조를 그대로 복사했고 라이선스 탭은 없습니다. 같은 시트를 `ROOM='VRS'`로 읽습니다.
