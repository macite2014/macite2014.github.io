/**
 * 칸 투어 웹앱 · 만족도·리워드 응답 수신 (Google Apps Script 웹앱)
 * 시트: 칸 투어 웹앱 · 만족도·리워드 응답
 * https://docs.google.com/spreadsheets/d/1IM-IaKOOpsEEz2LhLPVE1RbieGW_fa6WIyurLMLWMAI/edit
 * 시트의 확장 프로그램 > Apps Script 에 넣는 코드. 권한은 이 시트 하나로 제한한다.
 * @OnlyCurrentDoc
 *
 * 배포: 배포 > 새 배포 > 유형 '웹 앱' > 실행 계정 '나' > 액세스 권한 '모든 사용자' > 배포
 * 나온 웹앱 주소(…/exec)를 index.html의 SURVEY_URL에 넣으면 됩니다.
 */
const FAV = { story: '동화 보기', quiz: '퀴즈', memory: '카드 맞추기', color: '색칠하기', catch: '독수리 먹이주기', guide: '칸의 설명 듣기' };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    // 같은 참여번호가 이미 있으면 중복 저장하지 않음
    const ids = sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues().flat();
    if (d.id && ids.indexOf(d.id) >= 0) return out('dup');
    sh.appendRow([
      new Date(),
      txt(d.id, 20),
      d.skipped ? '예' : '',
      num(d.satisfaction),
      FAV[d.favorite] || '',
      num(d.recommend),
      txt(d.comment, 300),
      txt(d.childAge, 10),
      d.reward ? '예' : '',
      d.reward ? txt(d.guardianName, 30) : '',
      d.reward && d.phone ? "'" + String(d.phone).replace(/[^0-9]/g, '').slice(0, 15) : '',
      txt(d.promise, 30),
      num(d.cardMoves),
      num(d.minutes),
      num(d.colored),
      txt(d.ua, 120),
      txt(d.message, 30),
      txt(d.feel, 30)
    ]);
    return out('ok');
  } finally {
    lock.releaseLock();
  }
}

// 글이 =, +, -, @ 로 시작해도 수식으로 실행되지 않고 글자로 남게 한다
function txt(v, n) { const s = String(v == null ? '' : v).slice(0, n); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; }
function num(v) { const n = Number(v); return v === '' || v == null || !isFinite(n) ? '' : n; }

function doGet() { return out('칸 투어 응답 수신 중'); }
function out(t) { return ContentService.createTextOutput(t); }
