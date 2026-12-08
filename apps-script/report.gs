/**
 * AMPS 장비 상태 · 고장 제보 (Google Apps Script)
 * 붙이는 곳: 구글 시트 "AMPS 고장 제보 (비공개)" → 확장 프로그램 → Apps Script
 * 이 시트의 탭: "고장 제보"(비공개, 학생 정보) / "장비 상태"(공지) / "장비 목록"(제보 칸 목록)
 * 페이지는 이 스크립트를 통해 "장비 상태"와 "장비 목록"만 읽습니다. "고장 제보" 탭은 밖으로 나가지 않습니다.
 * 배포: 배포 → 배포 관리 → 연필(수정) → 버전 "새 버전" → 배포  (주소는 그대로 유지)
 */
const REPORT_TAB = '고장 제보';
const STATUS_TAB = '장비 상태';
const EQUIP_TAB = '장비 목록';
const MAX_PER_MINUTE = 20;      // 장난 제보 대비: 1분에 받는 최대 건수

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return out_({ ok: true });                 // 봇 차단용 숨은 칸
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('n') || 0);
  if (n >= MAX_PER_MINUTE) return out_({ ok: false, error: 'busy' });
  cache.put('n', String(n + 1), 60);

  const equip = clean_(p.equip, 60);
  const symptom = clean_(p.symptom, 1000);
  if (!equip || !symptom) return out_({ ok: false, error: 'missing' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(REPORT_TAB) || ss.getSheets()[0];
    sh.appendRow([new Date(), equip, symptom, clean_(p.when, 40), clean_(p.name, 30),
                  clean_(p.sid, 20), clean_(p.contact, 60) /* 학과 */, '접수', '']);
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true });
}

/* 페이지가 공지와 장비 목록을 읽어 가는 곳 (고장 제보 탭은 절대 보내지 않음) */
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const read = name => {
    const sh = ss.getSheetByName(name);
    return sh ? sh.getDataRange().getDisplayValues() : [];
  };
  return out_({ ok: true, status: read(STATUS_TAB), equip: read(EQUIP_TAB) });
}

function clean_(v, max) {
  let s = String(v || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;                     // 수식으로 실행되지 않게
  return s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
