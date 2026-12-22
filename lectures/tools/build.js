// 강의 영상 만들기: 대본(<name>.js) → 프레임 PNG + 구간별 음성 → MP4
// 사용법: node lectures/tools/build.js zh-HSK1-01 lectures/zh/HSK1/01.mp4 [--frames]
//  - 작업 파일은 lectures/tools/work/<name>/ 에 생기며 저장소에 올리지 않습니다(.gitignore).
//  - 대본은 { meta, slides } 를 내보냅니다. meta.lang = 배우는 언어(zh·ja·ko), meta.ui = 해설 언어(ko·en),
//    meta.crumb = 머리말 문구. seg.l 이 meta.lang 과 같으면 목표 언어 낭독(색 자막), 아니면 해설입니다.
//  - 음성은 Google 번역 음성(ko, en, zh-CN, ja), 글꼴은 사이트의 Pretendard·Pretendard JP·Noto Sans SC, 영상 합성은 ffmpeg.
//  - 장 목록(lecture.js의 chapters)에 넣을 슬라이드별 시작 시각을 마지막에 출력합니다.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const NAME = process.argv[2], OUT = process.argv[3];
if (!NAME || !OUT) { console.error('node lectures/tools/build.js <대본 이름> <출력 mp4>'); process.exit(1); }
const PG = path.join(__dirname, '..', '..');     // 저장소 루트 (글꼴과 로고)
const DIR = path.join(__dirname, 'work', NAME);
const script = require('./' + NAME + '.js');
const slides = script.slides, meta = script.meta;
const STYLE = require('./style.js');
const LANG = STYLE.LANGS[meta.lang], UI = STYLE.UIS[meta.ui || 'ko'];
const FR = path.join(DIR, 'frames'), AU = path.join(DIR, 'audio');
fs.mkdirSync(FR, { recursive: true }); fs.mkdirSync(AU, { recursive: true });
const ONLY_FRAMES = process.argv.includes('--frames');

const css = STYLE.css(LANG);

function page(slide, si, seg) {
  const cap = meta.lang === 'zh' ? STYLE.pinyin(seg.c || seg.s) : seg.c || seg.s;
  return `<!doctype html><html lang="${meta.ui || 'ko'}"><head><meta charset="utf-8">
<link rel="stylesheet" href="assets/fonts/pretendard/pretendardvariable-dynamic-subset.css">
<link rel="stylesheet" href="assets/fonts/noto-sans-sc/noto-sans-sc.css">
<link rel="stylesheet" href="assets/fonts/pretendard-jp/pretendardvariable-jp-dynamic-subset.css">
<link rel="stylesheet" href="fonts.css">
<style>${css}</style></head>
<body class="${seg.reveal ? 'reveal' : ''}">
<header><img src="assets/mark.svg"><span class="brand">POLYGLOT</span><span class="crumb">${meta.crumb}</span><span class="pg">${si + 1} / ${slides.length}</span></header>
<div class="bar" style="width:${((si + 1) / slides.length * 100).toFixed(2)}%"></div>
<main class="${slide.html.includes('class="dialog"') ? 'dlg' : ''}">${slide.html}</main>
<div class="cap ${seg.l === meta.lang ? 'zhc' : ''}"><span class="badge">${seg.l === meta.lang ? LANG.badge : UI.badge}</span><span class="txt ${seg.l === meta.lang ? 'zh' : ''}">${cap}</span></div>
<script>
const hs=${JSON.stringify([].concat(seg.h || []))};
hs.forEach(k=>document.querySelectorAll('[data-k="'+k+'"]').forEach(e=>e.classList.add('on')));
</script></body></html>`;
}

function tts(seg, out) {
  if (fs.existsSync(out)) return;
  const target = seg.l === meta.lang;
  const tl = target ? LANG.tts : UI.tts;
  const sp = seg.slow && target ? '&ttsspeed=' + LANG.slow : '';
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
      const html = path.join(PG, '_lecture-frame-' + NAME + '.html');
      fs.writeFileSync(html, page(slide, si, seg));
      await pg.goto('file://' + html);
      await pg.evaluate(() => document.fonts.ready);
      await pg.waitForTimeout(120);
      // 자막이 칸을 넘치면 글자를 줄이고, 본문이 화면을 넘치면 경고
      const warn = await pg.evaluate(() => {
        const t = document.querySelector('.cap .txt'), cap = document.querySelector('.cap');
        let f = parseFloat(getComputedStyle(t).fontSize);
        while (t.scrollHeight > cap.clientHeight - 8 && f > 26) { f -= 2; t.style.fontSize = f + 'px'; }
        const out = [];
        if (t.scrollHeight > cap.clientHeight - 8) out.push('자막 넘침');
        const m = document.querySelector('main'), mb = m.getBoundingClientRect().bottom + 30;
        for (const e of m.querySelectorAll('*')) {
          const r = e.getBoundingClientRect();
          if (r.bottom > mb || r.right > 1920 - 60) { out.push('본문 넘침: ' + (e.className || e.tagName) + ' ' + e.textContent.slice(0, 20)); break; }
          if (e.children.length === 0 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') { out.push('잘림: ' + e.textContent.slice(0, 20)); break; }
        }
        return out;
      });
      if (warn.length) console.log('WARN slide', si + 1, 'seg', n - 1, warn.join(' / '));
      const png = path.join(FR, id + '.png');
      await pg.screenshot({ path: png });
      list.push({ id, seg, png });
    }
  }
  await browser.close();
  fs.rmSync(path.join(PG, '_lecture-frame-' + NAME + '.html'), { force: true });
  console.log('frames', list.length);
  if (ONLY_FRAMES) return;

  // 음성: 구간마다 앞 쉼 150ms + 낭독 + 뒤 쉼 p(기본 400ms), 24kHz 모노 wav
  let concatImgs = '', concatAud = '', total = 0; const durs = [];
  for (const it of list) {
    // 음성 파일 이름에 낭독 내용의 해시를 넣어, 대본을 고치면 그 구간만 새로 받음(예전 음성이 섞이지 않게)
    const h = require('crypto').createHash('sha1').update([it.seg.l, it.seg.s, it.seg.slow ? 1 : 0].join('|')).digest('hex').slice(0, 10);
    const mp3 = path.join(AU, it.id + '-' + h + '.mp3'), wav = path.join(AU, it.id + '.wav');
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
    // YouTube 업로드용(6과부터): 1080p·30fps·crf 18, 음성 48kHz AAC 192k.
    // YouTube가 다시 압축하므로 원본은 넉넉하게. (1~5과는 720p·15fps·crf 23·모노 64k 로 만들었음)
    '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-tune', 'stillimage',
    '-c:a', 'aac', '-b:a', '192k', '-ac', '1', '-af', 'aresample=48000:resampler=soxr,loudnorm=I=-16:TP=-1.5', '-ar', '48000', '-shortest', '-movflags', '+faststart', outMp4]);
  // 포스터: 첫 슬라이드 첫 화면, 1280px JPEG
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', list[0].png, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '4', outMp4.replace(/\.mp4$/, '.jpg')]);
  console.log('total sec', total.toFixed(1));
  // 슬라이드별 시작 시각 (장 목록용)
  let t = 0, k = 0;
  slides.forEach((sl, i) => { console.log(t.toFixed(1), (sl.html.match(/<h[12][^>]*>([^<]*)/) || [])[1] || ''); sl.segs.forEach(() => { t += durs[k++]; }); });
})();
