// 강의 슬라이드의 언어별 설정과 CSS. build.js(직접 쓴 대본)와 auto.js(교재에서 자동 제작)가 함께 씁니다.
// 언어별 색·글꼴·음성. zh 는 처음 만든 1과와 같은 값.
const LANGS = {
  zh: { color: '#9a5a62', tint: '#f1e1e3', font: '"Poly Latin","Noto Sans SC Variable",sans-serif', tts: 'zh-CN', slow: '0.6', badge: '🔊 중국어' },
  ja: { color: '#3d6684', tint: '#e1eaf2', font: '"Pretendard JP Variable","Pretendard Variable",sans-serif', tts: 'ja', slow: '0.24', badge: '🔊 일본어' },
  en: { color: '#44755a', tint: '#e0ece4', font: '"Pretendard Variable",sans-serif', tts: 'en', slow: '0.24', badge: '🔊 영어' },
  ko: { color: '#2f6f73', tint: '#dcecec', font: '"Pretendard Variable",sans-serif', tts: 'ko', slow: '0.24', badge: '🔊 Korean' },
};
const UIS = { ko: { tts: 'ko', badge: '설명' }, en: { tts: 'en', badge: 'Guide' } };
const css = LANG => `
:root{--zh:${LANG.color};--tint:${LANG.tint};--ink:#22201e;--mute:#7a736c;--line:#e6e1dc;--bg:#fbfaf7;--ok:#4d6b52;--okt:#eaf1e6}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",sans-serif;word-break:keep-all;overflow:hidden;position:relative}
.zh,.zh *{font-family:${LANG.font}}
header{height:96px;display:flex;align-items:center;gap:18px;padding:0 72px;border-bottom:2px solid var(--line);background:#fff}
header img{width:48px;height:48px}
header .brand{font-weight:800;letter-spacing:.06em;font-size:26px}
header .crumb{color:var(--mute);font-size:24px;margin-left:8px}
header .pg{margin-left:auto;color:var(--mute);font-size:22px;font-variant-numeric:tabular-nums}
.bar{position:absolute;top:94px;left:0;height:4px;background:var(--zh)}
main{position:absolute;top:96px;left:0;right:0;bottom:200px;padding:56px 120px 0}
h2{font-size:56px;font-weight:750;margin-bottom:44px;display:flex;align-items:center;gap:20px}
h2:before{content:"";width:12px;height:52px;border-radius:6px;background:var(--zh)}
[data-k]{transition:none;border-radius:24px}
.on{background:var(--tint)!important;box-shadow:0 0 0 4px var(--zh) inset}
.cap{position:absolute;left:120px;right:120px;bottom:40px;height:128px;background:#fff;border:2px solid var(--line);border-radius:24px;display:flex;align-items:center;gap:24px;padding:0 40px;font-size:38px;line-height:1.35}
.cap .badge{flex:none;font-size:22px;font-weight:700;padding:8px 16px;border-radius:999px;background:#efece8;color:var(--mute)}
.cap.zhc .badge{background:var(--zh);color:#fff}
.cap.zhc .txt{font-size:44px;font-weight:600}
.cap .txt .pn{font-family:"Pretendard Variable",sans-serif}
.light{opacity:.45;font-weight:400}
/* title */
.title{height:100%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding-left:40px}
.kicker{font-size:34px;color:var(--zh);font-weight:700;letter-spacing:.04em;margin-bottom:20px}
.title h1{font-size:120px;font-weight:800;margin-bottom:48px}
.big{font-size:110px;font-weight:700;padding:16px 40px;display:flex;align-items:baseline;gap:32px;margin-left:-40px}
.big .py{font-family:"Pretendard Variable";font-size:56px;color:var(--mute);font-weight:500}
/* goals */
.goals{list-style:none;display:flex;flex-direction:column;gap:28px}
.goals li{font-size:54px;font-weight:600;padding:28px 36px;background:#fff;border:2px solid var(--line);display:flex;gap:32px;align-items:center}
.goals b{width:76px;height:76px;border-radius:50%;background:var(--zh);color:#fff;display:grid;place-items:center;font-size:40px;flex:none}
/* layers */
.layers{display:flex;gap:120px;align-items:center;padding-left:40px}
.stack{display:flex;flex-direction:column;align-items:center;gap:0}
.stack>div{padding:0 32px}
.l-tn{display:flex;gap:150px;font-size:96px;line-height:.9;color:var(--zh);font-weight:800;padding-top:10px!important}
.l-py{font-size:84px;font-weight:600;letter-spacing:.02em;line-height:1.1}
.l-hz{font-size:220px;font-weight:700;line-height:1.15}
.legend{display:flex;flex-direction:column;gap:28px}
.legend div{font-size:40px;color:var(--mute);padding:24px 36px;background:#fff;border:2px solid var(--line);width:720px}
.legend b{display:block;font-size:50px;color:var(--ink);margin-bottom:6px}
/* tones */
.tones{display:grid;grid-template-columns:repeat(4,1fr);gap:32px}
.tone{background:#fff;border:2px solid var(--line);padding:28px 20px 32px;display:flex;flex-direction:column;align-items:center;gap:6px}
.tn-name{font-size:40px;font-weight:800;color:var(--zh)}
.tn-py{font-size:72px;font-weight:700}
.tn-hz{font-size:84px;font-weight:700;line-height:1.1}
.tn-m{font-size:36px;font-weight:600}
.tn-d{font-size:30px;color:var(--mute)}
/* words */
.center{display:flex;flex-direction:column;align-items:center;gap:48px;padding-top:10px}
.word,.part{background:#fff;border:2px solid var(--line);padding:30px 80px;text-align:center}
.hz-xl{font-size:200px;font-weight:700;line-height:1.15}
.hz-l{font-size:150px;font-weight:700;line-height:1.15}
.hz-m{font-size:88px;font-weight:700;line-height:1.2}
.py-xl{font-size:72px;font-weight:600}
.py-m{font-size:inherit;font-weight:700;color:var(--zh)}
.mean{font-size:38px;color:var(--mute);margin-top:6px}
.note{font-size:42px;padding:24px 40px;background:#fff;border:2px dashed var(--line);margin-top:36px;display:inline-block}
.nihao{display:flex;gap:56px;align-items:center;justify-content:center}
.nihao .part{min-width:420px;padding:20px 60px}
.nihao .part.wide{min-width:680px;padding:32px 60px}
.nihao .hz-xl{font-size:170px}
.plus{font-size:90px;color:var(--mute)}
.tag{display:inline-block;font-size:30px;font-weight:700;color:#fff;background:var(--zh);padding:6px 22px;border-radius:999px}
.rule{font-size:44px;margin-top:28px;padding:22px 36px;background:#fff;border:2px solid var(--line);display:flex;align-items:baseline;gap:20px}
.rule small{font-size:32px;color:var(--mute);margin-left:auto}
.rule b{color:var(--zh)}
/* pairs */
.pairs{border-collapse:separate;border-spacing:0 16px;width:100%}
.pairs th{font-size:32px;color:var(--mute);text-align:left;padding:0 36px;font-weight:600}
.pairs td{background:#fff;padding:20px 36px;font-size:40px;border-top:2px solid var(--line);border-bottom:2px solid var(--line)}
.pairs td:first-child{border-left:2px solid var(--line);border-radius:24px 0 0 24px}
.pairs td:last-child{border-right:2px solid var(--line);border-radius:0 24px 24px 0}
.pairs tr.on td{background:var(--tint);border-color:var(--zh)}
.pairs tr.on{box-shadow:none;background:none!important}
.pairs .zh{font-size:58px;font-weight:700;margin-right:24px}
.pairs i{font-style:normal;font-weight:600;color:var(--zh);margin-right:24px}
.pairs em{font-style:normal;color:var(--mute);font-size:34px}
.arr{font-size:48px;color:var(--mute);text-align:center;width:90px;padding:0!important}
/* mistakes */
.mistakes{display:flex;flex-direction:column;gap:36px}
.mk{display:flex;gap:40px;align-items:center;padding:40px 48px;background:#fff;border:2px solid var(--line);font-size:42px;color:var(--mute)}
.mk b{display:block;color:var(--ink);font-size:54px;margin-bottom:12px}
.mk .x{width:96px;height:96px;border-radius:50%;background:#bc5139;color:#fff;font-size:52px;display:grid;place-items:center;flex:none}
/* bu */
.big-rule{margin-top:0;margin-bottom:20px;font-size:48px}
.big-rule .zh{font-size:64px;font-weight:700}
.bu{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:28px}
.bu-c{background:#fff;border:2px solid var(--line);padding:24px;text-align:center}
.bu-c .py-m{font-size:46px}
.bu-c small{display:block;font-size:28px;color:var(--mute);margin-top:8px}
.bu-c.keep .py-m{color:var(--ink)}
/* dialog */
.dialog{display:flex;flex-direction:column;gap:2px}
.line{display:grid;grid-template-columns:170px 400px 500px 1fr;align-items:baseline;gap:24px;padding:4px 28px}
.who{font-size:32px;color:var(--zh);font-weight:700}
.line .t{font-size:46px;font-weight:600}
.line .p{font-size:34px;color:var(--mute)}
.line .m{font-size:34px}
main.dlg{padding-top:36px}
main.dlg h2{margin-bottom:24px}
/* quiz */
.q{font-size:64px;font-weight:700;margin-bottom:48px}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.opt{background:#fff;border:2px solid var(--line);padding:32px 40px;display:flex;gap:28px;align-items:center;font-size:60px;font-weight:600}
.opt b{width:72px;height:72px;border-radius:50%;border:3px solid var(--line);display:grid;place-items:center;font-size:36px;color:var(--mute);flex:none}
.opt.on{background:var(--tint)}
body:not(.reveal) .opt.on{background:#fff!important;box-shadow:none}
body.reveal .opt.on{background:var(--okt)!important;box-shadow:0 0 0 4px var(--ok) inset}
body.reveal .opt.on b{background:var(--ok);border-color:var(--ok);color:#fff}
/* summary */
.sum{list-style:none;display:flex;flex-direction:column;gap:18px}
.sum li{font-size:46px;padding:22px 36px;background:#fff;border:2px solid var(--line)}
.sum b{color:var(--zh)}
.next{margin-top:36px;font-size:44px;padding:26px 36px;border:2px dashed var(--zh);display:inline-block}
/* lib.js 틀 (2과 이후): h2.L 이 있는 슬라이드 */
main:has(h2.L){padding-top:34px}
h2.L{font-size:52px;margin-bottom:26px}
.pat{display:flex;align-items:baseline;gap:36px;padding:16px 40px;background:#fff;border:2px solid var(--line);margin-bottom:20px;flex-wrap:wrap}
.pat .zh{font-size:58px;font-weight:750;color:var(--zh)}
.pat em{font-style:normal;font-size:38px;color:var(--mute)}
.exs{display:flex;flex-direction:column;gap:12px}
.exr{display:grid;grid-template-columns:auto 1fr;column-gap:36px;align-items:baseline;padding:10px 36px;background:#fff;border:2px solid var(--line)}
.exr .et{font-size:44px;font-weight:650;grid-column:1;line-height:1.25}
.exr .ep{font-size:28px;color:var(--mute);grid-column:1;grid-row:2}
.exr .em{font-size:34px;grid-column:2;grid-row:1/span 2;align-self:center;color:#4a4540}
.pnote{margin-top:18px;font-size:34px;padding:14px 32px;border:2px dashed var(--line);display:inline-block;background:#fff}
.wgrid{display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;grid-template-rows:repeat(5,auto);gap:16px 32px}
.wc{display:flex;align-items:baseline;gap:22px;padding:16px 32px;background:#fff;border:2px solid var(--line);min-width:0}
.wc .ww{font-size:52px;font-weight:700;flex:none}
.wc .wr{font-size:30px;color:var(--zh);font-weight:600;flex:none}
.wc .wm{font-size:32px;color:#4a4540;margin-left:auto;text-align:right}
main:has(h2.L) .mistakes{gap:22px}
main:has(h2.L) .mk{padding:22px 40px;font-size:36px;gap:32px}
main:has(h2.L) .mk b{font-size:46px;margin-bottom:6px}
main:has(h2.L) .mk .x{width:80px;height:80px;font-size:44px}
.dlg2{display:flex;flex-direction:column;gap:6px}
.dl{display:grid;grid-template-columns:170px 1fr 600px;gap:24px;padding:8px 24px;align-items:center}
.dl .who{font-size:30px;color:var(--zh);font-weight:700}
.dl .dt{font-size:40px;font-weight:600;line-height:1.3}
.dl .dp{font-size:27px;color:var(--mute)}
.dl .dm{font-size:31px;color:#4a4540;line-height:1.35}
.rd{background:#fff;border:2px solid var(--line);padding:28px 44px}
.rd-t{font-size:44px;font-weight:750;color:var(--zh);margin-bottom:12px}
.rd-x{font-size:40px;line-height:1.6}
.rd-m{margin-top:18px;font-size:31px;color:#4a4540;line-height:1.5;padding:12px 24px}
.opts.small .opt{font-size:44px;padding:24px 36px}
main:has(h2.L) .q{line-height:1.3;font-size:56px;margin-bottom:40px}
main:has(h2.L) .sum{gap:14px}
main:has(h2.L) .sum li{font-size:42px;padding:16px 34px}
main:has(h2.L) .next{margin-top:24px;font-size:40px;padding:18px 34px}
/* auto.js 틀 */
.auto .exr{grid-template-columns:fit-content(66%) 1fr}
.auto .title .big{font-size:84px}
.tight{display:none}
main:has(.tight) .dl .dt{font-size:34px}main:has(.tight) .dl .dm{font-size:28px}main:has(.tight) .dl .dp{font-size:25px}
.auto .rd-x{font-size:36px}.auto .rd-m{font-size:29px;line-height:1.45}.auto .rd{padding:24px 40px}
.ten{position:absolute;left:160px;bottom:150px;font-size:52px;color:var(--mute);font-weight:600}
.goals b.gp{width:auto;height:auto;background:none;color:var(--zh);display:inline;font-size:inherit;margin-right:18px}
.goals small{font-size:.72em;color:var(--mute);font-weight:500}
.auto .goals{gap:18px}.auto .goals li{font-size:44px;padding:20px 32px}
.warns{display:flex;flex-direction:column;gap:18px}
.wn{background:#fff;border:2px solid var(--line);padding:20px 34px;font-size:36px;line-height:1.45}
.wn b{display:block;color:var(--zh);font-size:40px;margin-bottom:4px}
.rd-x span[data-k]{border-radius:8px}
.rd-x span.on{box-shadow:none;background:var(--tint)!important}
.sum .sx{color:#4a4540;font-size:.86em}
.auto .title h1{line-height:1.15}
`;
// 자막 속 병음은 Pretendard 로: 중국어 글꼴에는 ā·ō 같은 1성 글자가 없어 부호가 옆으로 밀려 보임
const pinyin = h => h.replace(/[a-zü'’ -]*[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ][a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü'’ -]*/gi, x => `<span class="pn">${x}</span>`);
module.exports = { LANGS, UIS, css, pinyin };
