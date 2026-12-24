/* 폴리글롯 알림 메일 — Google Apps Script (무료)
   15분마다 데이터베이스를 살펴, 새 가입 신청·학생 질문·첨삭할 글·녹음·문제 신고가 있으면 이 스크립트의 주인에게 메일 한 통을 보냅니다.
   설치 방법: setup/README.md
   비밀번호나 키는 들어 있지 않습니다. 스크립트 주인(Firebase 프로젝트의 소유자)의 권한으로 읽기만 합니다. */
var PROJECT = 'polyglot-9747f';
var SITE = 'https://lsm19991015-create.github.io/polyglot/';
var EVERY = 15;      // 몇 분마다 살펴볼지: 1, 5, 10, 15, 30
var NIGHT = [23, 7]; // 이 시간에는 보내지 않고 아침에 한 번에 보냅니다. 항상 받으려면 null

/* 처음 한 번 실행: 권한을 묻고, 읽기를 시험하고, 자동 실행을 켭니다. */
function 설치() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  query_('members', 'status', 'EQUAL', { stringValue: 'pending' });
  ScriptApp.newTrigger('살펴보기').timeBased().everyMinutes(EVERY).create();
  PropertiesService.getScriptProperties().setProperty('last', String(Date.now()));
  MailApp.sendEmail(me_(), '[폴리글롯] 알림 메일이 켜졌습니다', '새 가입 신청, 질문, 첨삭할 글이 오면 이 주소로 알려 드립니다.\n\n' + SITE);
}
/* 알림을 끌 때 실행합니다. */
function 끄기() { ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); }); }

function 살펴보기() {
  var now = Date.now(), hour = Number(Utilities.formatDate(new Date(now), 'Asia/Seoul', 'H'));
  if (NIGHT && (NIGHT[0] > NIGHT[1] ? hour >= NIGHT[0] || hour < NIGHT[1] : hour >= NIGHT[0] && hour < NIGHT[1])) return;
  var props = PropertiesService.getScriptProperties(), last = Number(props.getProperty('last')) || now - EVERY * 60000;
  var news = collect_(last, now);
  if (news.length) MailApp.sendEmail(me_(), '[폴리글롯] ' + news.map(function (n) { return n.title + ' ' + n.lines.length + '건'; }).join(', '),
    news.map(function (n) { return '■ ' + n.title + '\n' + n.lines.join('\n') + '\n' + SITE + n.page; }).join('\n\n'));
  props.setProperty('last', String(now));
}

/* last 뒤에 새로 온 것들 */
function collect_(last, now) {
  var out = { join: [], ask: [], text: [], rec: [], report: [] }, names = {};
  query_('members', 'status', 'EQUAL', { stringValue: 'pending' }).forEach(function (d) {
    if (Date.parse((d.fields.createdAt || {}).timestampValue || d.createTime) > last) out.join.push('· ' + text_(d.fields.name));
  });
  /* 학생의 시계가 조금 다를 수 있어 10분 여유를 두고 찾습니다. 같은 것을 두 번 알리지 않도록 알린 것은 기억합니다. */
  var from = last - 600000, props = PropertiesService.getScriptProperties(), told = JSON.parse(props.getProperty('told') || '{}'), keep = {};
  query_('states', 'updatedAt', 'GREATER_THAN', { integerValue: String(from) }).forEach(function (d) {
    var id = d.name.split('/').pop(), st = {};
    try { st = JSON.parse(text_(d.fields.data)) || {}; } catch (e) {}
    var add = function (list, kind, time, what) {
      Object.keys(list || {}).forEach(function (k) {
        var r = list[k], at = Number(r && r[time]);
        if (!(at > from) || at > now + 600000) return;
        var key = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, id + kind + k + at)).slice(0, 10);
        keep[key] = at;
        if (told[key]) return;
        if (!(id in names)) names[id] = name_(id);
        var box = kind === 'text' && r.rec ? out.rec : out[kind];
        box.push('· ' + names[id] + ' — ' + String(what(r) || '').replace(/\s+/g, ' ').slice(0, 80));
      });
    };
    add(st.asks, 'ask', 'at', function (r) { return r.t; });
    add(st.sent, 'text', 'at', function (r) { return r.n; });
    add(st.reports, 'report', 't', function (r) { return r.q; });
  });
  Object.keys(told).forEach(function (k) { if (told[k] > from - 3600000) keep[k] = told[k]; });
  props.setProperty('told', JSON.stringify(keep));
  return [['join', '가입 신청', '#admin'], ['ask', '학생 질문', '#asks'], ['text', '첨삭할 글', '#fixes'], ['rec', '녹음', '#fixes'], ['report', '문제 신고', '#reports']]
    .filter(function (x) { return out[x[0]].length; }).map(function (x) { return { title: x[1], page: x[2], lines: out[x[0]] }; });
}

function me_() { return Session.getEffectiveUser().getEmail(); }
function text_(v) { return v && v.stringValue || ''; }
function name_(id) { var r = call_('get', '/members/' + id + '?mask.fieldPaths=name'); return text_((r.fields || {}).name) || '이름 없음'; }
function query_(from, field, op, value) {
  return call_('post', ':runQuery', { structuredQuery: { from: [{ collectionId: from }], where: { fieldFilter: { field: { fieldPath: field }, op: op, value: value } } } })
    .filter(function (r) { return r.document; }).map(function (r) { return r.document; });
}
function call_(method, path, body) {
  var r = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents' + path, {
    method: method, contentType: 'application/json', payload: body ? JSON.stringify(body) : undefined, muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT } });
  if (r.getResponseCode() !== 200) throw new Error('데이터베이스를 읽지 못했습니다 (' + r.getResponseCode() + '): ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText());
}
