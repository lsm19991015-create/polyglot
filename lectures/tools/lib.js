// 강의 대본에서 함께 쓰는 슬라이드 틀과 낭독 구간 만들기 (2과 이후 대본용).
// 슬라이드 html 은 build.js 의 CSS 를 씁니다. 목표 언어 글자는 class="zh" (이름은 그대로지만
// 글꼴·색은 build.js 가 meta.lang 에 맞춰 고릅니다).
//
// 낭독 구간(seg): {l:언어, s:읽을 문장, c:자막(없으면 s), h:강조할 data-k(문자열·배열), p:뒤 쉼 ms, slow:true}
//   voice(ui, tl) → { ex(설명), say(목표 언어) }
//     ex(s, h, p, c)            해설 낭독. c 를 주면 자막은 c (예: 낭독은 '니하오', 자막은 '你好').
//     say(s, c, h, p, slow)     목표 언어 낭독. c 는 자막(뜻을 붙여 보여 줄 때).
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const voice = (ui, tl) => ({
  ex: (s, h, p, c) => ({ l: ui, s, c, h, p }),
  say: (s, c, h, p, slow) => ({ l: tl, s, c, h, p, slow }),
});

// 표지: kicker(언어 · 레벨 · 과), title, big(목표 언어 대표 문장), sub(발음·뜻 작게)
const title = ({ kicker, title, big, sub }) => `<div class="title">
  <div class="kicker">${kicker}</div>
  <h1>${title}</h1>
  ${big ? `<div class="big zh" data-k="big">${big}${sub ? `<span class="py">${sub}</span>` : ''}</div>` : ''}
</div>`;

// 목표: 문장 배열 → data-k g1, g2, …
const goals = (head, list) => `<h2 class="L">${head}</h2>
<ol class="goals">${list.map((g, i) => `<li data-k="g${i + 1}"><b>${i + 1}</b><span>${g}</span></li>`).join('')}</ol>`;

// 문법: pattern(목표 언어 문형), meaning(뜻), rows: [{k, t(예문), p(발음, 선택), m(뜻)}], note(선택, 아래 한 줄)
const pattern = ({ head, pattern, meaning, rows, note }) => `<h2 class="L">${head}</h2>
<div class="pat" data-k="pat"><span class="zh">${pattern}</span><em>${meaning}</em></div>
<div class="exs">${rows.map(r => `<div class="exr" data-k="${r.k}"><div class="zh et">${r.t}</div>${r.p ? `<div class="ep">${r.p}</div>` : ''}<div class="em">${r.m}</div></div>`).join('')}</div>
${note ? `<div class="pnote" data-k="note">${note}</div>` : ''}`;

// 단어: items [{k, w(단어), r(발음), m(뜻)}] 최대 10개, 두 줄 칸
const words = (head, items) => `<h2 class="L">${head}</h2>
<div class="wgrid">${items.map(v => `<div class="wc" data-k="${v.k}"><span class="zh ww">${v.w}</span><span class="wr">${v.r || ''}</span><span class="wm">${v.m}</span></div>`).join('')}</div>`;

// 자주 하는 실수: [{k, bad(제목), good(바른 설명 html)}]
const mistakes = (head, list) => `<h2 class="L">${head}</h2>
<div class="mistakes">${list.map(m => `<div class="mk" data-k="${m.k}"><div class="x">✕</div><div><b>${m.bad}</b>${m.good}</div></div>`).join('')}</div>`;

// 회화: lines [{k, s(화자), t(대사), p(발음, 선택), m(뜻)}] 한 장에 6줄 정도
const dialog = (head, lines) => `<h2 class="L">${head}</h2>
<div class="dlg2">${lines.map(l => `<div class="dl" data-k="${l.k}"><div class="who zh">${l.s}</div><div><div class="zh dt">${l.t}</div>${l.p ? `<div class="dp">${l.p}</div>` : ''}</div><div class="dm">${l.m}</div></div>`).join('')}</div>`;

// 읽기: 제목, 본문(목표 언어), 뜻
const reading = (head, t, text, m) => `<h2 class="L">${head}</h2>
<div class="rd" data-k="rd"><div class="rd-t zh">${t}</div><div class="rd-x zh">${text}</div></div>
${m ? `<div class="rd-m" data-k="rdm">${m}</div>` : ''}`;

// 퀴즈 한 문제 → 슬라이드 1장. ask(문제 낭독 seg 배열), pause(멈춤 안내 seg), ans(정답 해설 seg 배열)
const quiz = ({ head, q, opts, a, ask, pause, ans, small }) => ({
  html: `<h2 class="L">${head}</h2><div class="quiz"><div class="q">${q}</div>
    <div class="opts${small ? ' small' : ''}">${opts.map((o, j) => `<div class="opt" data-k="${j === a ? 'ans' : 'o' + j}"><b>${j + 1}</b><span class="zh">${o}</span></div>`).join('')}</div></div>`,
  segs: [...ask, pause, ...ans.map(s => ({ ...s, h: 'ans', reveal: true }))],
});

// 정리: 항목 html 배열(s1, s2…), 다음 시간 안내
const summary = (head, items, next) => `<h2 class="L">${head}</h2>
<ul class="sum">${items.map((t, i) => `<li data-k="s${i + 1}">${t}</li>`).join('')}</ul>
${next ? `<div class="next" data-k="nx">${next}</div>` : ''}`;

module.exports = { esc, voice, title, goals, pattern, words, mistakes, dialog, reading, quiz, summary };
