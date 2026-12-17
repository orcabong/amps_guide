/**
 * AMPS 장비 상태 · 고장 제보 (Google Apps Script)
 * 붙이는 곳: 구글 시트 "AMPS 고장 제보 (비공개)" → 확장 프로그램 → Apps Script
 * 이 시트의 탭: "고장 제보"(비공개, 학생 정보) / "장비 상태"(공지) / "장비 목록"(제보 칸 목록)
 *              "문제은행"(필기시험 문제, 정답 포함) / "필기 결과"(비공개, 학생 정보)
 * 페이지는 이 스크립트를 통해 "장비 상태"와 "장비 목록"만 읽습니다. "고장 제보" 탭은 밖으로 나가지 않습니다.
 * 필기시험: 문제는 정답을 뺀 채로 보내고, 채점은 여기서만 합니다(정답은 페이지로 나가지 않음).
 * 배포: 배포 → 배포 관리 → 연필(수정) → 버전 "새 버전" → 배포  (주소는 그대로 유지)
 */
const REPORT_TAB = '고장 제보';
const STATUS_TAB = '장비 상태';
const EQUIP_TAB = '장비 목록';
const MAX_PER_MINUTE = 20;      // 장난 제보 대비: 1분에 받는 최대 건수
const QUIZ_TAB = '문제은행';
const RESULT_TAB = '필기 결과';
const QUIZ_COUNT = 10;          // 한 번에 내는 문제 수
const PASS_SCORE = 10;          // 이만큼 맞혀야 합격 (10 = 전부)
const QUIZ_MINUTES = 60;        // 시험지 유효 시간(분)

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'grade') return grade_(p);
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
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'quiz') return quiz_();
  if (p.action === 'verify') return verify_(p.code);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const read = name => {
    const sh = ss.getSheetByName(name);
    return sh ? sh.getDataRange().getDisplayValues() : [];
  };
  return out_({ ok: true, status: read(STATUS_TAB), equip: read(EQUIP_TAB) });
}

/* ---------- 필기시험 ---------- */

/* 문제은행에서 사용(Y) 문제 중 무작위로 QUIZ_COUNT개를 골라 정답 없이 보냄 */
function quiz_() {
  if (!allow_('qn', 120)) return out_({ ok: false, error: 'busy' });
  const bank = bank_();
  if (bank.length < 1) return out_({ ok: false, error: 'empty' });
  const pick = shuffle_(bank.slice()).slice(0, Math.min(QUIZ_COUNT, bank.length));
  const token = Utilities.getUuid();
  CacheService.getScriptCache().put('quiz_' + token, JSON.stringify(pick.map(q => q.id)), QUIZ_MINUTES * 60);
  return out_({ ok: true, token: token, pass: Math.min(PASS_SCORE, pick.length),
    questions: pick.map(q => ({ id: q.id, q: q.q, c: q.c })) });
}

/* 답안 채점: 시험지(token)에 있던 문제만 채점, 한 시험지는 한 번만 제출 */
function grade_(p) {
  if (!allow_('gn', 120)) return out_({ ok: false, error: 'busy' });
  const cache = CacheService.getScriptCache();
  const key = 'quiz_' + String(p.token || '').slice(0, 60);
  const ids = JSON.parse(cache.get(key) || 'null');
  if (!ids) return out_({ ok: false, error: 'expired' });
  const major = clean_(p.major, 30), name = clean_(p.name, 30), sid = clean_(p.sid, 20);
  if (!major || !name || (!/^기타/.test(major) && !sid)) return out_({ ok: false, error: 'missing' });
  cache.remove(key);

  let answers = {};
  try { answers = JSON.parse(p.answers || '{}'); } catch (_) {}
  const byId = {};
  bank_().forEach(q => byId[q.id] = q);
  let correct = 0;
  const wrong = [];
  ids.forEach((id, i) => {
    const q = byId[id];
    if (q && Number(answers[id]) === q.a) correct++; else wrong.push(i + 1);
  });
  const need = Math.min(PASS_SCORE, ids.length);
  const pass = correct >= need;
  const now = new Date();
  const code = pass ? 'AMPS-' + Utilities.formatDate(now, 'Asia/Seoul', 'yyMMdd') + '-' + rand_(4) : '';

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet_(RESULT_TAB).appendRow([now, major, name, sid, correct + ' / ' + ids.length,
      pass ? '합격' : '불합격', code, pass ? '영상 제출 대기' : '', '']);
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true, pass: pass, correct: correct, total: ids.length, wrong: wrong, code: code,
    date: Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd HH:mm') });
}

/* 인증 번호 확인: 이름은 가운데를 가려서 돌려줌 */
function verify_(code) {
  if (!allow_('vn', 60)) return out_({ ok: false, error: 'busy' });
  code = String(code || '').trim().toUpperCase().slice(0, 30);
  if (!/^AMPS-\d{6}-[A-Z0-9]{4}$/.test(code)) return out_({ ok: true, found: false });
  const rows = sheet_(RESULT_TAB).getDataRange().getDisplayValues();
  for (let i = rows.length - 1; i > 0; i--) {
    if (rows[i][6] === code) {
      const n = rows[i][2];
      const masked = n.length <= 1 ? n : n.length === 2 ? n[0] + '*' : n[0] + '*'.repeat(n.length - 2) + n[n.length - 1];
      return out_({ ok: true, found: true, name: masked, major: rows[i][1], date: rows[i][0], practical: rows[i][7] });
    }
  }
  return out_({ ok: true, found: false });
}

function bank_() {
  const rows = sheet_(QUIZ_TAB).getDataRange().getDisplayValues().slice(1);
  const out = [];
  rows.forEach((r, i) => {
    const a = Number(r[6]);
    if (String(r[0]).trim().toUpperCase() === 'N' || !String(r[1]).trim()) return;
    const c = [r[2], r[3], r[4], r[5]].map(x => String(x).trim());
    if (!(a >= 1 && a <= 4) || !c[a - 1]) return;          // 정답 번호가 잘못된 줄은 빼고 냄
    out.push({ id: 'r' + (i + 2), q: String(r[1]).trim(), c: c, a: a - 1 });
  });
  return out;
}

function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function allow_(k, max) {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get(k) || 0);
  if (n >= max) return false;
  cache.put(k, String(n + 1), 60);
  return true;
}

function shuffle_(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function rand_(n) {
  const s = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let o = '';
  for (let i = 0; i < n; i++) o += s[Math.floor(Math.random() * s.length)];
  return o;
}

function clean_(v, max) {
  let s = String(v || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;                     // 수식으로 실행되지 않게
  return s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
