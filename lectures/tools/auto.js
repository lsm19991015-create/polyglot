// 교재 단원(books/<lang>/<level>/uNN.json)에서 강의 대본을 자동으로 만든다.
// build.js 용으로 직접 쓴 1~10과와 같은 순서: 시작 → 목표 → 문법 → 단어 → 주의할 점 → 회화 → 읽기 → 확인 퀴즈 → 정리.
// 문장은 모두 교재 것을 그대로 쓰고, 틀에 박힌 진행 문장만 더한다.
//  make(unit, next, opt) → { meta, slides:[{html, segs, ch:[장 제목, 교재 구역]}] }
//  seg: {l, s, c, h, p, slow, reveal} 또는 여러 음성을 이어 읽는 {parts:[{l,s,slow}], l, c, …}
const fs = require('fs'), path = require('path');
const L = require('./lib');
const esc = L.esc;
const ROOT = path.join(__dirname, '..', '..');
const LV = {
  zh: l => ['중국어', l.replace('HSK', 'HSK ') + '급'], ja: l => ['일본어', 'JLPT ' + l], ko: l => ['Korean', 'TOPIK ' + l.slice(5)],
  en: l => ['영어', 'TOEIC ' + ({ A1: 300, A2: 450, B1: 600, B2: 750, C1: 900 })[l] + '점'],
};
const EASY = new Set(['HSK1', 'HSK2', 'N5', 'N4', 'TOPIK1', 'TOPIK2', 'A1', 'A2']);
const HAN = /[가-힣]/, CJK = '\\u3005\\u3040-\\u30ff\\u3400-\\u9fff々ー';
// 목표 언어 조각: 한자·가나와 그 사이의 문장 부호
const RUN = { zh: new RegExp(`[${CJK}]+(?:[，、…·—\\s]*[${CJK}]+)*`, 'g'), ja: new RegExp(`[${CJK}]+(?:[ \\u3000、〜]*[${CJK}]+)*`, 'g') };
const PIN = /^\s*[（(]\s*([a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüêńňǹḿ\s'’-]+)[,，、;]?\s*[^（）()]*[）)]/;

const wid = s => [...String(s)].reduce((a, c) => a + (/[\u2E80-\u9FFF\uAC00-\uD7AF\uFF00-\uFFEF\u3000-\u303F]/.test(c) ? 1 : .54), 0);
const lines = (s, em) => String(s).split('\n').reduce((a, x) => a + Math.max(1, Math.ceil(wid(x) / em)), 0);

// 문장 나누기 (닫는 따옴표·괄호까지 한 문장)
function sents(t, lang) {
  t = String(t).trim();
  if (lang === 'zh' || lang === 'ja') return (t.match(/[^。！？!?\n]+[。！？!?]*[」』”’）)]*|\n/g) || [t]).map(x => x.trim()).filter(Boolean);
  const out = []; let cur = '';
  for (const w of t.split(/(?<=[.!?…]["'”’」』)）]*)\s+|\n+/)) {
    cur = cur ? cur + ' ' + w : w;
    if (/(?:\b(?:Mr|Ms|Mrs|Dr|St|vs|etc|e\.g|i\.e|cf|No|a\.m|p\.m)\.)$/.test(cur)) continue;
    out.push(cur); cur = '';
  }
  if (cur) out.push(cur);
  // 따옴표나 괄호 안에서 끊긴 조각은 다시 붙인다
  const r = [];
  for (const x of out) {
    const p = r[r.length - 1];
    if (p && ((p.match(/[(（]/g) || []).length > (p.match(/[)）]/g) || []).length || (p.match(/[“「『]/g) || []).length > (p.match(/[”」』]/g) || []).length)) r[r.length - 1] = p + ' ' + x; else r.push(x);
  }
  return r;
}
// 긴 문장을 자막 두 줄 안쪽으로 (쉼표에서)
function chop(s, max) {
  if (wid(s) <= max) return [s];
  const bits = s.split(/(?<=[,，、;；:：])\s*(?![^（(]*[）)])/); const out = []; let cur = '';
  const sp = /[가-힣a-zA-Z]/.test(s) ? ' ' : '';
  for (const b of bits) { if (cur && wid(cur + b) > max) { out.push(cur); cur = b; } else cur = cur ? cur + sp + b : b; }
  if (cur) out.push(cur);
  if (out.length > 1 && wid(out[out.length - 1]) < 12) { const z = out.pop(); out[out.length - 1] += sp + z; }
  return out;
}

function make(u, next, { lang, level, hangul, collect }) {
  const ui = lang === 'ko' ? 'en' : 'ko', en = ui === 'en', easy = EASY.has(level);
  const [langName, lvName] = LV[lang](level);
  const vr = Object.fromEntries(u.vocab.map(v => [v.w, v.r]));
  const CTX = [...u.vocab.map(v => ({ t: v.w, p: v.r })), ...u.grammar.flatMap(g => g.examples), ...u.dialogue.lines].filter(x => x.p);
  const T = (k, e) => en ? e : k;

  // 한국어 해설 낭독문: 목표 언어를 한글 발음으로, 기호를 읽을 수 있게
  const look = (w, p) => {
    const r = p || vr[w];
    let key = r && !(lang === 'ja' && /[〜～]/.test(w)) ? [w, r] : w;
    // 다음자: 이 과의 예문·대사에 같은 말이 있으면 그 문장의 병음을 따른다
    if (lang === 'zh' && typeof key === 'string' && !/[^\u3400-\u9fff]/.test(w)) { const c = CTX.find(x => x.t.includes(w)); if (c) key = [w, c.t, c.p]; }
    const k = typeof key === 'string' ? key : key.join('\t');
    if (collect) { collect.set(k, key); return '가'; }
    if (hangul[k] == null) throw new Error('발음 표에 없음: ' + k);
    return hangul[k];
  };
  const koSay = s => {
    let r = '', i = 0; s = String(s);
    for (const m of s.matchAll(RUN[lang])) {
      if (m.index < i) continue;
      r += s.slice(i, m.index); i = m.index + m[0].length;
      const p = lang === 'zh' && PIN.exec(s.slice(i));
      if (p) { r += look(m[0], [...m[0]].length <= 4 && !/[^\u3400-\u9fff]/.test(m[0]) ? p[1] : null); const inner = p[0].replace(/^\s*[（(]\s*/, '').replace(/[）)]$/, '').slice(p[1].length); i += p[0].length; if (HAN.test(inner) && !/^[가-힣]/.test(s.slice(i))) r += ', ' + inner.replace(/^[,，、;]\s*/, '') + ','; }
      else r += look(m[0]);
    }
    r += s.slice(i);
    return clean(r.replace(/[（(][^（）()]*[）)](?=[가-힣])/g, '').replace(/[（(]([^（）()]*)[）)]/g, (m, x) => HAN.test(x) ? ', ' + x + ', ' : /^\s*[+＋]/.test(x) ? ' ' + x + ' ' : /[a-zāáǎàēéěèīíǐìōóǒòūúǔù]/.test(x) ? ' ' : ' ' + x + ' '));
  };
  const clean = s => s.replace(/(?<=[a-zA-Z])[’'](?=[a-z])/g, '\u0001').replace(/["“”'‘’「」『』《》【】]/g, '').replace(/\u0001/g, "'").replace(/[~〜～…×✕○◯★\[\]*]/g, ' ').replace(/[＋+]/g, en ? ' plus ' : ' 더하기 ').replace(/\s*(?:→|⇒|=|\/|／|·|・|—|–|\|)\s*/g, ', ')
    .replace(/，|、/g, ', ').replace(/。/g, '. ').replace(/\s+([,.!?])/g, '$1').replace(/([,.:;])(?:\s*,)+/g, '$1').replace(/^\s*;\s*/, '').replace(/,\s*\./g, '.').replace(/^[\s,.]+/, '').replace(/\s+/g, ' ').trim();
  // 목표 언어 낭독문
  const tgt = s => String(s).replace(/[（(]([^（）()]*)[）)]/g, lang === 'ko' ? '$1' : lang === 'en' ? (m, x) => /^[A-D]$/.test(x) ? x + '. ' : HAN.test(x) ? '' : ', ' + x + ', ' : (m, x) => /[a-zA-Z가-힣+＋]/.test(x) ? '' : x).replace(/[〜～~×✕*]/g, '').replace(/^\s*-|(?<=[\s/])-/g, '')
    .replace(/\s*[/／・]\s*/g, lang === 'ko' || lang === 'en' ? ', ' : '、').replace(/——|—/g, lang === 'zh' ? '。' : ', ').replace(/([。！？!?.])[。]/g, '$1').replace(/^[\s,]+/, '').replace(/\s+,/g, ',').trim();
  // 낱자는 이름으로 읽는다 (ㅅ → 시옷, ㅏ → 아)
  const JAMO = Object.fromEntries('ㄱ기역 ㄲ쌍기역 ㄴ니은 ㄷ디귿 ㄸ쌍디귿 ㄹ리을 ㅁ미음 ㅂ비읍 ㅃ쌍비읍 ㅅ시옷 ㅆ쌍시옷 ㅇ이응 ㅈ지읒 ㅉ쌍지읒 ㅊ치읓 ㅋ키읔 ㅌ티읕 ㅍ피읖 ㅎ히읗 ㄳ기역시옷 ㄵ니은지읒 ㄶ니은히읗 ㄺ리을기역 ㄻ리을미음 ㄼ리을비읍 ㄾ리을티읕 ㄿ리을피읖 ㅀ리을히읗 ㅄ비읍시옷 ㅏ아 ㅐ애 ㅑ야 ㅒ얘 ㅓ어 ㅔ에 ㅕ여 ㅖ예 ㅗ오 ㅘ와 ㅙ왜 ㅚ외 ㅛ요 ㅜ우 ㅝ워 ㅞ웨 ㅟ위 ㅠ유 ㅡ으 ㅢ의 ㅣ이'.split(' ').map(x => [x[0], x.slice(1)]));
  const jamo = s => s.replace(/[ㄱ-ㅣ]/g, (c, i) => (/[가-힣ㄱ-ㅣ]/.test(s[i - 1] || '') ? ' ' : '') + JAMO[c] + (/[가-힣]/.test(s[i + 1] || '') ? ' ' : ''));
  // 영어 해설 속 한국어는 한국어 음성으로 이어 읽는다
  const enParts = s => {
    const parts = []; let i = 0; s = String(s);
    const push = (l, t) => { if (!/[a-zA-Z0-9가-힣]/.test(t)) return; const q = parts[parts.length - 1]; if (q && q.l === l) q.s += (l === 'ko' && !/[,.?!]$/.test(q.s) ? ', ' : ' ') + t; else parts.push({ l, s: t, slow: l === 'ko' && easy || undefined }); };
    for (const m of s.matchAll(/([×✕*])?[-~]?[(（]?[가-힣ㄱ-ㅣ][가-힣ㄱ-ㅣ0-9\s,.?!~/()（）·…-]*[가-힣ㄱ-ㅣ)）](?:[?!])?|([×✕*])?[-~]?[가-힣ㄱ-ㅣ]/g)) {
      push('en', clean(s.slice(i, m.index).replace(/[()（）]/g, ', ')) + (m[1] || m[2] ? (/wrong|incorrect/i.test(s) ? '' : ', incorrect:') : ''));
      let t = m[0]; const o = (t.match(/[(（]/g) || []).length, c = (t.match(/[)）]/g) || []).length; if (c > o) t = t.replace(/[)）]$/, '');
      push('ko', clean(jamo(tgt(t)))); i = m.index + m[0].length;
    }
    push('en', clean(s.slice(i).replace(/[()（）]/g, ', ')));
    return parts;
  };
  // 한국어 해설 속 영어: 세 낱말 이상은 영어 음성으로, 짧은 말은 한국어 음성이 그대로 읽는다
  const koEn = s => {
    const parts = []; let i = 0; s = String(s).replace(/\((명|동|형|부|전|접|구|구동사|표현)\)/g, ' ').replace(/(?<=[a-zA-Z])\s*\/\s*(?=[a-zA-Z])/g, ', ').replace(/-{3,}/g, ', ');
    const push = (l, t) => { t = clean(t); if (!/[a-zA-Z0-9가-힣]/.test(t)) return; const q = parts[parts.length - 1]; if (q && q.l === l) q.s += (l === 'en' && !/[,.?!]$/.test(q.s) ? ', ' : ' ') + t; else parts.push({ l, s: t }); };
    for (const m of s.matchAll(/[a-zA-Z$][a-zA-Z0-9$%.,:;?!'’"“”() -]*[a-zA-Z0-9.?!)]/g)) {
      if ((m[0].match(/[a-zA-Z]+/g) || []).length < 3) continue;
      push('ko', s.slice(i, m.index).replace(/[()（）]/g, ', ')); push('en', m[0].replace(/[()]/g, ', ')); i = m.index + m[0].length;
    }
    push('ko', s.slice(i).replace(/[()（）]/g, ', ')); return parts;
  };
  const ex = (s, h, p, c) => {   // 해설 구간
    if (lang === 'en') { const parts = koEn(s); return { l: 'ko', parts, s: parts.map(x => x.s).join(' '), c: esc(c ?? s), h, p }; }
    if (!en) return { l: 'ko', s: koSay(s), c: esc(c ?? s), h, p };
    const parts = enParts(s); return { l: 'en', parts, s: parts.map(x => x.s).join(' '), c: esc(c ?? s), h, p };
  };
  const say = (s, c, h, p = 450, slow = easy) => ({ l: lang, s: tgt(s), c: esc(c ?? s), h, p, slow: slow || undefined });
  const withK = (t, k) => wid(t) + wid(k) <= 62 ? t + ' — ' + k : t;
  const exAll = (txt, h, cap = en ? 74 : 72) => sents(txt, ui).flatMap(s => chop(s, cap).map(x => ex(x, h)));
  const slides = []; const add = (ch, html, segs) => slides.push({ html, segs, ch });
  const ORD = T(['첫 번째', '두 번째', '세 번째', '네 번째'], ['The first', 'The second', 'The third', 'The fourth']);
  const G = u.grammar;

  // 1. 표지
  const title = u.title, keyEx = G.flatMap(g => g.examples).filter(e => wid(e.t) <= 19 && !/——|A[:：「]/.test(e.t))[0];
  const endT = /[.?!]$/.test(title) ? '' : '.';
  const crumb = en ? `${langName} · ${lvName} · Unit ${u.no} 「${title}」` : `${langName} · ${lvName} ${u.no}과 「${title}」`;
  add(['시작하며'], L.title({ kicker: en ? `${langName} · ${lvName} · Unit ${u.no}` : `${langName} · ${lvName} · ${u.no}과`, title: esc(title), big: en ? null : keyEx && esc(keyEx.t) }) + (en ? `<div class="ten">${esc(u.title_en)}</div>` : ''), [
    ex(T(`안녕하세요. 폴리글롯 ${langName} 강의입니다.`, 'Hello. Welcome to Polyglot Korean.')),
    en ? ex(`This is TOPIK level ${level.slice(5)}, Unit ${u.no}: ${u.title_en}${/[.?!]$/.test(u.title_en) ? '' : '.'}`) : ex(`오늘은 ${lvName} ${u.no}과입니다. 제목은, ${title}${endT}`, null, 500, `오늘은 ${lvName} ${u.no}과 「${title}」입니다.`),
    ...(en ? [say(title, `${title} — ${u.title_en}`, null, 700)] : keyEx ? [say(keyEx.t, withK(keyEx.t, keyEx.k), 'big', 700)] : []),
  ]);
  // 2. 목표
  add(['오늘의 목표'], L.goals(T('오늘의 목표', "Today's goals"), [esc(u.goal), ...G.map(g => `<b class="gp zh">${esc(g.pattern)}</b> <small>${esc(g.meaning)}</small>`)]), [
    ...chop(u.goal, 70).map((x, i) => ex((i ? '' : T('오늘의 목표입니다. ', "Here is today's goal. ")) + x, 'g1')),
    ex(T(`오늘 배울 문법은 ${['', '한', '두', '세', '네'][G.length]} 가지입니다.`, G.length > 1 ? `We will learn ${['', 'one', 'two', 'three', 'four'][G.length]} grammar points.` : 'We will learn one grammar point.')),
    ...G.map((g, i) => ex(en ? `${ORD[i]} is ${g.pattern}: ${g.meaning}.` : `${ORD[i]}, ${g.pattern}. ${g.meaning}.`, 'g' + (i + 2), i === G.length - 1 ? 700 : 400, `${g.pattern} — ${g.meaning}`)),
  ]);
  // 3. 문법. 설명 중 '주의' 문장은 5번 슬라이드로
  const warnRe = en ? /×|✕|mistake|do not|don't|never|cannot|can't|not used|be careful|incorrect|wrong|avoid/i : /×|✕|실수|주의|틀린|틀립|혼동|착각|잘못|안 됩니다|쓸 수 없|쓰지 않|붙이지 않|하지 않|않도록/;
  const warns = [];
  G.forEach((g, gi) => {
    const S = sents(g.explain, ui); const w = S.filter((s, i) => i > 0 && warnRe.test(s)).slice(-2);
    const main = S.filter(s => !w.includes(s)); warns.push(...w.map(s => ({ g, s })));
    add([(en ? `문법 ${gi + 1} · ` : `문법 ${gi + 1} · `) + g.pattern, gi ? null : 'grammar', `Grammar ${gi + 1} · ${g.pattern}`],
      L.pattern({ head: T('문법 ', 'Grammar ') + (gi + 1), pattern: esc(g.pattern), meaning: esc(g.meaning), rows: g.examples.map((e, i) => ({ k: 'e' + i, t: esc(e.t), p: e.p && esc(e.p), m: esc(e.k) })) }), [
        ex(en ? `Grammar ${gi + 1}. ${g.pattern}. It means: ${g.meaning}.` : `문법 ${gi + 1}. ${g.pattern}. 뜻은, ${g.meaning}.`, 'pat', 450, `${g.pattern} — ${g.meaning}`),
        ...main.flatMap(s => chop(s, en ? 74 : 72).map(x => ex(x, 'pat'))),
        ex(T('예문을 들어 보세요.', 'Listen to the examples.'), null, 300),
        ...g.examples.map((e, i) => say(e.t, withK(e.t, e.k), 'e' + i, 600)),
      ]);
  });
  // 4. 단어
  for (let i = 0; i < u.vocab.length; i += 10) {
    const n = i / 10 + 1, V = u.vocab.slice(i, i + 10), plain = v => v.w.replace(/[（(].*?[）)]/g, '').replace(/[〜～~\s]/g, '');
    add([`단어 ${n}`, i ? null : 'vocab', `Words ${n}`], L.words(T('단어 ', 'Words ') + n, V.map((v, j) => ({ k: 'w' + j, w: esc(v.w), r: v.r && v.r !== v.w && v.r !== plain(v) ? esc(v.r) : '', m: esc(v.k) }))), [
      ex(i ? T('이어서 나머지 단어입니다.', 'Here are the other words.') : T('이제 이번 과의 단어입니다. 소리 내어 따라 해 보세요.', 'Now, the words. Listen and repeat.')),
      ...V.map((v, j) => say(lang === 'ja' && v.r ? v.r : v.w, `${v.w}${v.r && v.r !== v.w && v.r !== plain(v) ? ' ' + v.r : ''} — ${v.k}`, 'w' + j, easy ? 500 : 400)),
    ]);
  }
  // 5. 주의할 점
  const W = warns.slice(0, 4);
  if (W.length) add([T('주의할 점', '주의할 점'), null, 'Watch out'], `<h2 class="L">${T('주의할 점', 'Watch out')}</h2><div class="warns">${W.map((w, i) => `<div class="wn" data-k="m${i}"><b class="zh">${esc(w.g.pattern)}</b><span>${esc(w.s)}</span></div>`).join('')}</div>`, [
    ex(T('틀리기 쉬운 점을 짚어 보겠습니다.', 'Now, some points to be careful about.')),
    ...W.flatMap((w, i) => chop(w.s, en ? 74 : 72).map(x => ex(x, 'm' + i))),
  ]);
  // 6. 회화
  const D = u.dialogue.lines.map((l, i) => ({ k: 'd' + i, s: l.s, t: l.t, p: l.p, m: l.k }));
  const tight = D.reduce((a, l) => a + wid(l.t), 0) / D.length > 24;
  const dh = l => tight ? Math.max(lines(l.t, 24) * 44 + (l.p ? lines(l.p, 33) * 32 : 0), lines(l.m, 21) * 38) + 20 : Math.max(lines(l.t, 20) * 52 + (l.p ? lines(l.p, 30) * 34 : 0), lines(l.m, 19) * 42) + 22;
  const pages = [[]]; let hh = 0;
  D.forEach((l, i) => { const x = dh(l); if (pages[pages.length - 1].length && hh + x > 690) { pages.push([]); hh = 0; } pages[pages.length - 1].push(l); hh += x; });
  if (pages.length > 1 && pages[pages.length - 1].length === 1 && pages[pages.length - 2].length > 2) pages[pages.length - 1].unshift(pages[pages.length - 2].pop());
  pages.forEach((P, i) => add([`회화 ${i + 1}`, i ? null : 'dialogue', `Dialogue ${i + 1}`], (tight ? '<i class="tight"></i>' : '') + L.dialog(T('회화 ', 'Dialogue ') + (i + 1), P.map(l => ({ ...l, s: esc(l.s), t: esc(l.t), p: l.p && esc(l.p), m: esc(l.m) }))), [
    ...(i ? [] : [ex(T('이제 회화를 들어 보겠습니다. 장면은 다음과 같습니다.', 'Now, the dialogue. Here is the scene.'), null, 300), ...chop(u.dialogue.scene, 72).map(x => ex(x))]),
    ...P.map(l => say(l.t, wid(l.t) <= 44 ? `${l.s}: ${l.t}` : l.t, l.k, 550, false)),
  ]));
  // 7. 읽기: 교재 글을 앞에서부터, 길면 일부만
  const R = u.reading, pt = R.text.split('\n').map(x => sents(x, lang)), pk = (R.k || '').split('\n').map(x => sents(x, ui));
  const units = []; pt.forEach((S, i) => { if (!S.join('').trim()) return; const K = pk.length === pt.length ? pk[i] : null; if (K && K.length === S.length) S.forEach((t, j) => units.push({ t, k: K[j], end: j === S.length - 1 })); else if (S.length) units.push({ t: S.join(lang === 'ko' || lang === 'en' ? ' ' : ''), S, k: K ? K.join(' ') : '', end: true }); });
  const LIM = lang === 'en' ? 850 : lang === 'ko' ? 430 : lang === 'ja' ? 420 : 300; let used = 0; const take = []; let cut = false;
  for (const x of units) { if (take.length && used + x.t.length > LIM) { cut = true; break; } take.push(x); used += x.t.length; }
  // 쪽 나누기: 높이는 이어 붙인 길이로 어림하고, 쪽마다 분량을 고르게
  const ph = P => Math.ceil(P.reduce((a, x) => a + wid(x.t), 0) / 41) * 58 + (P.some(x => x.k) ? Math.ceil(P.reduce((a, x) => a + wid(x.k), 0) / 50) * 43 : 0) + (lang === 'en' ? P.filter(x => x.end).length * 38 : 0);
  let np = 1; while (np < take.length && ph(take) / np > 545) np++;
  const rp = []; { let rest = take.slice(); for (let left = np; left > 0; left--) { const goal = ph(rest) / left, P = [rest.shift()]; while (rest.length >= left && (left === 1 || ph([...P, rest[0]]) <= Math.max(goal + 40, 0))) P.push(rest.shift()); rp.push(P); } }
  rp.forEach((P, i) => {
    const head = T('읽기', 'Reading') + (rp.length > 1 ? ` ${i + 1} / ${rp.length}` : '');
    const bits = P.flatMap((x, a) => (x.S || [x.t]).map((t, b) => ({ t, k: `r${a}_${b}` })));
    const body = P.map((x, a) => (x.S || [x.t]).map((t, b) => `<span data-k="r${a}_${b}">${esc(t)}</span>`).join(lang === 'ko' || lang === 'en' ? ' ' : '') + (lang === 'en' && x.end && a < P.length - 1 ? '<br>' : '')).join(lang === 'ko' || lang === 'en' ? ' ' : '');
    add([rp.length > 1 ? `읽기 ${i + 1}` : '읽기', i ? null : 'reading', rp.length > 1 ? `Reading ${i + 1}` : 'Reading'], `<h2 class="L">${head}</h2><div class="rd"><div class="rd-t zh">${esc(R.title)}</div><div class="rd-x zh">${body}</div></div>${P.some(x => x.k) ? `<div class="rd-m">${esc(P.map(x => x.k).join(' '))}</div>` : ''}`, [
      ...(i ? [] : [ex(T('교재의 읽기 글입니다. 눈으로 따라가며 들어 보세요.', 'Now, the reading. Follow the text as you listen.'))]),
      ...bits.flatMap(b => chop(b.t, 84).map(x => say(x, x, b.k, 350, false))),
      ...(i === rp.length - 1 && cut ? [ex(T('이어지는 글은 교재에서 읽어 보세요.', 'Read the rest of the text in your textbook.'))] : []),
    ]);
  });
  // 8. 퀴즈 3문제: 지문 없이 풀 수 있는 것, 유형을 섞어서
  const okQ = u.exercises.filter(e => e.type !== 'reading' && !e.script && !/지문|본문|대화문|윗글|위 글|passage|the text|the dialogue|reading/i.test(e.q));
  const pick = []; const lis = u.exercises.find(e => e.script && e.script.length <= 4 && (lang !== 'en' || /Part [12]/.test(e.q))); if (lis) pick.push(lis);
  for (const ty of ['grammar', 'vocab', 'order', 'usage', 'grammar', 'kanji', 'vocab', 'grammar', 'usage']) { if (pick.length === 3) break; const e = okQ.find(x => x.type === ty && !pick.includes(x)); if (e) pick.push(e); }
  for (const e of [...okQ, ...u.exercises]) { if (pick.length >= 3) break; if (!pick.includes(e)) pick.push(e); }
  const NUM = T(['첫 번째', '두 번째', '마지막'], ['Question one', 'Question two', 'The last question']);
  pick.forEach((e, i) => {
    const blank = /[（(][\s\u3000]*[）)]|_{2,}|-{4,}/g, last = e.q.split('\n').pop().trim(), body = en ? (e.q.includes('\n') ? last : '') : last.replace(/^.*[가-힣][^\u3040-\u30ff\u3400-\u9fff（(]*[.?:]?\s+(?=[\u3040-\u30ff\u3400-\u9fff（(“「A-Z])/, '');
    let full = null; const opt = e.options[e.answer];
    if (body && (body.match(blank) || []).length === 1) full = body.replace(blank, () => opt);
    else if (opt.length > 6 && lang !== 'en') full = opt;
    if (e.script) full = null;
    if (full && (lang === 'en' ? HAN.test(full) : en ? !HAN.test(full) || /[a-zA-Z]{3}/.test(full) : HAN.test(full) || !new RegExp(`[${CJK}]`).test(full))) full = null;
    const E = sents(e.explain, ui); let expl = [], n = 0; for (const s of E) { if (expl.length && n + s.length > (en ? 240 : 130)) break; expl.push(s); n += s.length; }
    const q = L.quiz({
      head: `${T('확인 퀴즈', 'Quiz')} ${i + 1} / 3`, q: esc(e.q).replace(/\n/g, '<br>'), opts: e.options.map(esc), a: e.answer, small: e.options.some(o => wid(o) > 11),
      ask: [ex(T(`${i ? '' : '퀴즈 시간입니다. '}${NUM[i]} 문제. 화면의 문제를 읽고 알맞은 답을 고르세요.`.replace('화면의 문제를 읽고', e.script ? '잘 듣고' : '화면의 문제를 읽고'), `${i ? '' : "It's quiz time. "}${NUM[i]}. Read the question and choose the best answer.`)), ...(e.script || []).map(x => say(x.t, '🎧 듣기', null, 600))],
      pause: ex(T('잠시 멈추고 생각해 보세요.', 'Pause and think.'), null, 3500),
      ans: [ex(T(`정답은 ${e.answer + 1}번입니다.`, `The answer is number ${e.answer + 1}.`), null, 300, T('정답은 ', 'Answer: ') + '①②③④⑤'[e.answer] + ' ' + opt), ...expl.flatMap(s => chop(s, en ? 74 : 72).map(x => ex(x))), ...(e.script ? e.script.filter((x, j) => !/^\(?A\)?$/.test(e.options[0]) || j === e.answer).map(x => say(x.t, x.t, null, 500)) : []), ...(e.script && e.script.length === 1 && !HAN.test(opt) ? [say(opt, opt, null, 700)] : []), ...(full ? [say(full, full, null, 700)] : [])],
    });
    add(['확인 퀴즈' + (i ? ' ' + (i + 1) : ''), i ? null : 'quiz', i ? `Quiz ${i + 1}` : 'Quiz', i > 0], q.html, q.segs);
  });
  // 9. 정리
  const fin = { zh: ['再见！', '再见！ — 안녕히 가세요!'], ja: ['さようなら。', 'さようなら。 — 안녕히 가세요.'], en: ['Goodbye!', 'Goodbye! — 안녕히 가세요!'], ko: ['안녕히 계세요!', '안녕히 계세요! — Goodbye!'] }[lang];
  add(['오늘의 정리'], L.summary(T('오늘의 정리', 'Summary'), G.map(g => { const e = g.examples[0]; return `<b class="zh">${esc(g.pattern)}</b> ${esc(g.meaning)}<br><span class="zh sx">${esc(e.t)}</span>`; }), next ? (en ? `Next time · Unit ${next.no} <b>${esc(next.title)}</b> ${esc(next.title_en || '')}` : `다음 시간 · ${next.no}과 <b>${esc(next.title)}</b>`) : null), [
    ex(T('오늘 배운 내용을 정리하겠습니다.', "Let's review today's lesson.")),
    ...G.flatMap((g, i) => [ex(en ? `${g.pattern}: ${g.meaning}.` : `${g.pattern}. ${g.meaning}.`, 's' + (i + 1), 250, `${g.pattern} — ${g.meaning}`), say(g.examples[0].t, withK(g.examples[0].t, g.examples[0].k), 's' + (i + 1), 500)]),
    next ? ex(en ? `Next time, Unit ${next.no}: ${next.title_en}${/[.?!]$/.test(next.title_en) ? '' : '.'} Please try the exercises in your textbook, too.` : `다음 시간은 ${next.no}과입니다. 제목은, ${next.title}${/[.?!]$/.test(next.title) ? '' : '.'} 교재의 연습 문제도 꼭 풀어 보세요.`, 'nx', null, en ? null : `다음 시간에는 ${next.no}과 「${next.title}」. 교재의 연습 문제도 꼭 풀어 보세요.`)
      : ex(T('이 교재의 마지막 과입니다. 끝까지 함께해 주셔서 감사합니다. 교재의 연습 문제도 꼭 풀어 보세요.', 'This is the last unit of this textbook. Thank you for studying with us. Please try the exercises in your textbook, too.')),
    ex(T('수고하셨습니다.', 'Well done.')),
    say(fin[0], fin[1], null, 1500),
  ]);
  // 마지막 손질: 음성이 소리 내어 읽거나 못 읽는 기호를 정리한다 (자막은 그대로)
  const COM = { ko: ', ', en: ', ', ja: '、', zh: '，' }, MIN = { ko: ' 빼기 ', en: ' minus ' };
  const norm = (l, t) => {
    const c = COM[l];
    t = t.replace(/\s*[→⇒↔≒＝]\s*/g, c).replace(/[■□●○◆※★☆▶▷☎✕×•₁₂₃🎧]/g, ' ').replace(/[〇]{2,}/g, l === 'ko' ? '땡땡 ' : '').replace(/ı/g, 'i').replace(/±/g, l === 'ko' ? '플러스 마이너스 ' : ' plus or minus ').replace(/÷/g, l === 'ko' ? ' 나누기 ' : ' divided by ').replace(/…+/g, l === 'en' || l === 'ko' ? ', ' : '…');
    if (l === 'ko' || l === 'en') t = t.replace(/？/g, '?').replace(/！/g, '!').replace(/：/g, ': ').replace(/；/g, ', ').replace(/[「」『』“”]/g, ' ').replace(/[‘’](?![a-z])/g, ' ').replace(/’/g, "'").replace(/\s*[·―–]\s*/g, ', ').replace(/\s*−\s*/g, MIN[l])
      .replace(/[①-⑨]/g, x => ' ' + (x.charCodeAt(0) - 0x245f) + (l === 'ko' ? '번, ' : ', ')).replace(l === 'en' ? /[\u3400-\u9fff]+/g : /[\u3040-\u30ff\u3400-\u9fff]+/g, ' ');
    if (l === 'en') t = t.replace(/(^|\s)-(?=[a-zA-Z])/g, '$1');
    if (l === 'ja') t = t.replace(/체면/g, 'チェミョン'); // N1 48과: 일본어 지문 속 한국어 낱말
    return t.replace(/\s+([,.?!:;、。，])/g, '$1').replace(/([?!])[.,]/g, '$1').replace(/([,、，:])(?:\s*[,、，:])+/g, '$1').replace(/([.。])\s*[,、，]/g, '$1').replace(/^[\s,、，.:]+/, '').replace(/\s{2,}/g, ' ').trim();
  };
  for (const s of slides) for (const g of s.segs) { if (g.parts) { for (const x of g.parts) x.s = norm(x.l, x.s); g.parts = g.parts.filter(x => /[\p{L}\p{N}]/u.test(x.s)); g.s = g.parts.map(x => x.s).join(' '); } else g.s = norm(g.l, g.s); }
  for (const s of slides) s.segs = s.segs.filter(g => /[\p{L}\p{N}]/u.test(g.s));
  return { meta: { lang, ui, crumb: esc(crumb), title, title_en: u.title_en, lvName, langName, goal: u.goal, no: u.no }, slides };
}
const load = (lang, level) => fs.readdirSync(path.join(ROOT, 'books', lang, level)).filter(f => /^u\d+\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(path.join(ROOT, 'books', lang, level, f), 'utf8')));
module.exports = { make, load, ROOT };
