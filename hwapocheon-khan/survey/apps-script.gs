/**
 * 칸 투어 웹앱 · 만족도·리워드 응답 수신 (Google Apps Script 웹앱)
 * 시트: 칸 투어 웹앱 · 만족도·리워드 응답
 * https://docs.google.com/spreadsheets/d/1IM-IaKOOpsEEz2LhLPVE1RbieGW_fa6WIyurLMLWMAI/edit
 *
 * 배포: 배포 > 새 배포 > 유형 '웹 앱' > 실행 계정 '나' > 액세스 권한 '모든 사용자' > 배포
 * 나온 웹앱 주소(…/exec)를 index.html의 SURVEY_URL에 넣으면 됩니다.
 */
const SHEET_ID = '1IM-IaKOOpsEEz2LhLPVE1RbieGW_fa6WIyurLMLWMAI';
const FAV = { story: '동화 보기', quiz: '퀴즈', memory: '카드 맞추기', color: '색칠하기', catch: '독수리 먹이주기', move: '몸으로 하기' };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sh = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    // 같은 참여번호가 이미 있으면 중복 저장하지 않음
    const ids = sh.getRange(2, 2, Math.max(sh.getLastRow() - 1, 1), 1).getValues().flat();
    if (d.id && ids.indexOf(d.id) >= 0) return out('dup');
    sh.appendRow([
      new Date(),
      String(d.id || ''),
      d.skipped ? '예' : '',
      d.satisfaction || '',
      FAV[d.favorite] || '',
      d.recommend || '',
      String(d.comment || '').slice(0, 300),
      d.childAge || '',
      d.reward ? '예' : '',
      d.reward ? String(d.guardianName || '').slice(0, 30) : '',
      d.reward && d.phone ? "'" + String(d.phone).replace(/[^0-9]/g, '') : '',
      d.promise || '',
      d.cardMoves || '',
      d.minutes || '',
      d.colored || '',
      String(d.ua || '').slice(0, 120)
    ]);
    return out('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out('칸 투어 응답 수신 중'); }
function out(t) { return ContentService.createTextOutput(t); }
