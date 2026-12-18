// 강의 영상 만들기: 대본(<name>.js) → 프레임 PNG + 구간별 음성 → MP4
// 사용법: node lectures/tools/build.js zh-HSK1-01 lectures/zh/HSK1/01.mp4 [--frames]
//  - 작업 파일은 lectures/tools/work/<name>/ 에 생기며 저장소에 올리지 않습니다(.gitignore).
//  - 음성은 Google 번역 음성(ko, zh-CN), 글꼴은 사이트의 Pretendard·Noto Sans SC, 영상 합성은 ffmpeg.
//  - 장 목록(lecture.js의 chapters)에 넣을 슬라이드별 시작 시각을 마지막에 출력합니다.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const NAME = process.argv[2], OUT = process.argv[3];
if (!NAME || !OUT) { console.error('node lectures/tools/build.js <대본 이름> <출력 mp4>'); process.exit(1); }
const PG = path.join(__dirname, '..', '..');     // 저장소 루트 (글꼴과 로고)
const DIR = path.join(__dirname, 'work', NAME);
const slides = require('./' + NAME + '.js');
const FR = path.join(DIR, 'frames'), AU = path.join(DIR, 'audio');
fs.mkdirSync(FR, { recursive: true }); fs.mkdirSync(AU, { recursive: true });
const ONLY_FRAMES = process.argv.includes('--frames');

const css = `
:root{--zh:#9a5a62;--tint:#f1e1e3;--ink:#22201e;--mute:#7a736c;--line:#e6e1dc;--bg:#fbfaf7;--ok:#4d6b52;--okt:#eaf1e6}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",sans-serif;word-break:keep-all;overflow:hidden;position:relative}
.zh,.zh *{font-family:"Poly Latin","Noto Sans SC Variable",sans-serif}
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
`;

function page(slide, si, seg) {
  const cap = seg.c || seg.s;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="assets/fonts/pretendard/pretendardvariable-dynamic-subset.css">
<link rel="stylesheet" href="assets/fonts/noto-sans-sc/noto-sans-sc.css">
<link rel="stylesheet" href="fonts.css">
<style>${css}</style></head>
<body class="${seg.reveal ? 'reveal' : ''}">
<header><img src="assets/mark.svg"><span class="brand">POLYGLOT</span><span class="crumb">중국어 · HSK 1급 1과 「성조와 병음 첫걸음」</span><span class="pg">${si + 1} / ${slides.length}</span></header>
<div class="bar" style="width:${((si + 1) / slides.length * 100).toFixed(2)}%"></div>
<main class="${slide.html.includes('class="dialog"') ? 'dlg' : ''}">${slide.html}</main>
<div class="cap ${seg.l === 'zh' ? 'zhc' : ''}"><span class="badge">${seg.l === 'zh' ? '🔊 중국어' : '설명'}</span><span class="txt ${seg.l === 'zh' ? 'zh' : ''}">${cap}</span></div>
<script>
const hs=${JSON.stringify([].concat(seg.h || []))};
hs.forEach(k=>document.querySelectorAll('[data-k="'+k+'"]').forEach(e=>e.classList.add('on')));
</script></body></html>`;
}

function tts(seg, out) {
  if (fs.existsSync(out)) return;
  const tl = seg.l === 'zh' ? 'zh-CN' : 'ko';
  const sp = seg.slow ? '&ttsspeed=0.6' : '';
  const url = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${tl}${sp}&q=${encodeURIComponent(seg.s)}`;
  for (let i = 0; i < 4; i++) {
    try { execFileSync('curl', ['-sf', '-o', out, url]); if (fs.statSync(out).size > 1000) return; } catch (e) {}
    execFileSync('sleep', ['2']);
  }
  throw new Error('TTS failed: ' + seg.s);
}

(async () => {
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const list = [];
  let n = 0;
  for (const [si, slide] of slides.entries()) {
    for (const seg of slide.segs) {
      const id = String(n++).padStart(3, '0');
      const html = path.join(PG, '_lecture-frame.html');
      fs.writeFileSync(html, page(slide, si, seg));
      await pg.goto('file://' + html);
      await pg.evaluate(() => document.fonts.ready);
      await pg.waitForTimeout(120);
      const png = path.join(FR, id + '.png');
      await pg.screenshot({ path: png });
      list.push({ id, seg, png });
    }
  }
  await browser.close();
  fs.rmSync(path.join(PG, '_lecture-frame.html'), { force: true });
  console.log('frames', list.length);
  if (ONLY_FRAMES) return;

  // 음성: 구간마다 앞 쉼 150ms + 낭독 + 뒤 쉼 p(기본 400ms), 24kHz 모노 wav
  let concatImgs = '', concatAud = '', total = 0; const durs = [];
  for (const it of list) {
    const mp3 = path.join(AU, it.id + '.mp3'), wav = path.join(AU, it.id + '.wav');
    tts(it.seg, mp3);
    const post = (it.seg.p ?? 400) / 1000;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3, '-af', `adelay=150:all=1,apad=pad_dur=${post}`, '-ar', '24000', '-ac', '1', wav]);
    const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString());
    total += dur; durs.push(dur);
    concatImgs += `file '${it.png}'\nduration ${dur.toFixed(4)}\n`;
    concatAud += `file '${wav}'\n`;
  }
  concatImgs += `file '${list[list.length - 1].png}'\n`;
  fs.writeFileSync(path.join(DIR, 'imgs.txt'), concatImgs);
  fs.writeFileSync(path.join(DIR, 'auds.txt'), concatAud);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(DIR, 'auds.txt'), path.join(DIR, 'narration.wav')]);
  const outMp4 = path.resolve(OUT);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(DIR, 'imgs.txt'), '-i', path.join(DIR, 'narration.wav'),
    '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-tune', 'stillimage',
    '-c:a', 'aac', '-b:a', '160k', '-af', 'loudnorm=I=-16:TP=-1.5', '-shortest', '-movflags', '+faststart', outMp4]);
  console.log('total sec', total.toFixed(1));
  // 슬라이드별 시작 시각 (장 목록용)
  let t = 0, k = 0;
  slides.forEach((sl, i) => { console.log(t.toFixed(1), (sl.html.match(/<h[12]>([^<]*)/) || [])[1] || ''); sl.segs.forEach(() => { t += durs[k++]; }); });
})();
