/**
 * AMPS 고장 제보 받기 (Google Apps Script)
 * 붙이는 곳: 구글 시트 "AMPS 고장 제보 (비공개)" → 확장 프로그램 → Apps Script
 * 배포: 배포 → 새 배포 → 유형 "웹 앱" → 실행 계정 "나", 액세스 권한 "모든 사용자" → 배포
 * 나온 웹 앱 URL(…/exec)을 가이드 index.html의 REPORT_ENDPOINT에 넣습니다.
 */
const SHEET_NAME = '';          // 비워 두면 첫 번째 시트에 기록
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
    const sh = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];
    sh.appendRow([new Date(), equip, symptom, clean_(p.when, 40), clean_(p.name, 30),
                  clean_(p.sid, 20), clean_(p.contact, 60) /* 전공 */, '접수', '']);
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true });
}

function doGet() { return out_({ ok: true, service: 'AMPS 고장 제보' }); }

function clean_(v, max) {
  let s = String(v || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;                     // 수식으로 실행되지 않게
  return s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
