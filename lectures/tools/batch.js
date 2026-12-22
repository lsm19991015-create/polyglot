// 교재에서 강의 영상을 한꺼번에 만든다 (auto.js 대본 → 1080p MP4).
// 사용법: node lectures/tools/batch.js <zh/HSK1> <시작 과> <끝 과> <출력 폴더> [--frames] [--every=N]
//  - 이미 만든 영상은 건너뛰므로 멈췄다가 같은 명령으로 이어서 할 수 있음. 장 시각·길이는 <출력>/<이름>.json 에 저장.
//  - 화면은 슬라이드마다 한 번만 그리고 강조·자막만 바꿔 찍음. 정지 화면이라 10fps로 충분.
//  - 음성은 내용별로 work/tts/ 에 모아 두고 다시 씀. 필요: work/hangul-<lang>.json (hangul.js 로 만듦)
const { chromium } = require('playwright');
const { execFileSync, spawn } = require('child_process');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = require('./auto'), STYLE = require('./style');
const [book, from, to, OUT, ...flags] = process.argv.slice(2);
const [lang, level] = book.split('/'), ONLY = flags.includes('--frames');
const WORK = path.join(__dirname, 'work'), TTS = path.join(WORK, 'tts'); fs.mkdirSync(TTS, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const hangul = lang === 'ko' || lang === 'en' ? {} : JSON.parse(fs.readFileSync(path.join(WORK, `hangul-${lang}.json`), 'utf8'));
const LANG = STYLE.LANGS[lang], UI = STYLE.UIS[lang === 'ko' ? 'en' : 'ko'], css = STYLE.css(LANG);
const RATE = 24000, sh = s => crypto.createHash('sha1').update(s).digest('hex');
const run = (cmd, args, opt = {}) => new Promise((ok, no) => { const p = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] }); const o = []; let e = ''; p.stdout.on('data', d => o.push(d)); p.stderr.on('data', d => e += d); p.on('close', c => c ? no(new Error(cmd + ' ' + c + ' ' + e.slice(-400))) : ok(Buffer.concat(o))); p.stdin.on('error', () => {}); p.stdin.end(opt.input); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 한 번에 180자까지만 읽을 수 있어 문장 부호에서 나눈다
function cut(s) { const o = []; while (s.length > 180) { let i = Math.max(...['. ', ', ', '。', '、', '，', '? '].map(m => s.lastIndexOf(m, 175) + m.length - 1)); if (i < 40) i = s.lastIndexOf(' ', 175); if (i < 40) i = 175; o.push(s.slice(0, i + 1).trim()); s = s.slice(i + 1); } if (s.trim()) o.push(s.trim()); return o; }
const clip = p => { const tl = { ko: 'ko', en: 'en', zh: 'zh-CN', ja: 'ja' }[p.l], sp = p.slow ? 'ttsspeed=0.24&' : ''; return cut(p.s).map(s => ({ s, url: `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${tl}&${sp}q=${encodeURIComponent(s)}`, f: path.join(TTS, sh(tl + sp + s) + '.mp3') })); };
async function fetchAll(clips) {
  const good = f => { try { return fs.statSync(f).size > 500; } catch { return false; } };
  for (let t = 0; t < 7; t++) {
    const need = [...new Map(clips.filter(c => !good(c.f)).map(c => [c.f, c])).values()]; if (!need.length) return;
    if (t) { console.log(`  음성 다시 받기 ${t}: ${need.length}개`); await sleep(4000 * 2 ** t); }
    await run('curl', ['-s', '-f', '-Z', '--parallel-max', '4', '--max-time', '40', '-K', '-'], { input: need.map(c => `url = "${c.url}"\noutput = "${c.f}"\n`).join('') }).catch(() => {});
  }
  const bad = clips.filter(c => !good(c.f)); if (bad.length) throw new Error('음성을 받지 못함: ' + bad.length + '개, 예: ' + bad[0].s);
}
const trim = b => { const x = new Int16Array(b.buffer, b.byteOffset, b.length >> 1); let i = 0, j = x.length; while (i < j && Math.abs(x[i]) < 220) i++; while (j > i && Math.abs(x[j - 1]) < 220) j--; return x.subarray(Math.max(0, i - 480), Math.min(x.length, j + 960)); };

async function pcm(files) {   // mp3 여러 개를 한 번에 풀기 (ffmpeg 한 번, 출력 파일 여러 개)
  const map = new Map(), dir = fs.mkdtempSync(path.join(WORK, 'pcm-')); const list = [...new Set(files)];
  for (let i = 0; i < list.length; i += 40) { const L = list.slice(i, i + 40); await run('ffmpeg', ['-y', '-loglevel', 'error', ...L.flatMap(f => ['-i', f]), ...L.flatMap((f, k) => ['-map', k + ':a', '-f', 's16le', '-ac', '1', '-ar', RATE, path.join(dir, i + k + '.pcm')])]); L.forEach((f, k) => map.set(f, trim(fs.readFileSync(path.join(dir, i + k + '.pcm'))))); }
  fs.rmSync(dir, { recursive: true }); return map;
}
// 말소리 크기를 목소리마다 같게
const level16 = x => { let s = 0, n = 0; for (const v of x) if (Math.abs(v) > 600) { s += v * v; n++; } const g = Math.min(5, 5600 / Math.sqrt(s / Math.max(1, n))); const o = new Int16Array(x.length); for (let i = 0; i < x.length; i++) { const y = x[i] * g; o[i] = Math.abs(y) < 20000 ? y : Math.sign(y) * (20000 + 8500 * Math.tanh((Math.abs(y) - 20000) / 8500)); } return o; };

const doc = r => `<!doctype html><html lang="${UI.tts}"><head><meta charset="utf-8"><base href="file://${A.ROOT}/">
<link rel="stylesheet" href="assets/fonts/pretendard/pretendardvariable-dynamic-subset.css"><link rel="stylesheet" href="assets/fonts/noto-sans-sc/noto-sans-sc.css"><link rel="stylesheet" href="assets/fonts/pretendard-jp/pretendardvariable-jp-dynamic-subset.css"><link rel="stylesheet" href="fonts.css"><style>${css}</style></head>
<body class="auto"><header><img src="assets/mark.svg"><span class="brand">POLYGLOT</span><span class="crumb">${r.meta.crumb}</span><span class="pg"></span></header><div class="bar"></div><main></main><div class="cap"><span class="badge"></span><span class="txt"></span></div></body></html>`;
async function slide(pg, html, i, n) {
  return pg.evaluate(async ([html, i, n]) => {
    const m = document.querySelector('main'); m.style.zoom = 1; m.style.bottom = ''; m.innerHTML = html; document.querySelector('.pg').textContent = i + 1 + ' / ' + n; document.querySelector('.bar').style.width = (i + 1) / n * 100 + '%';
    await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await document.fonts.ready;
    // 넘치면 본문 전체를 조금씩 줄인다
    const over = z => { let b = 0, r = 0; for (const e of m.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (q.width && !e.closest('.ten')) { b = Math.max(b, q.bottom); r = Math.max(r, q.right); } } return b > 896 || r > 1850; };
    let z = 1; while (over() && z > .5) { z -= .04; for (const c of m.children) if (c.tagName !== 'H2') c.style.zoom = z; }
    return over() ? -1 : +z.toFixed(2);
  }, [html, i, n]);
}
const seg = (pg, s) => pg.evaluate(async ([s, tl, B, U]) => {
  document.body.classList.toggle('reveal', !!s.reveal); document.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
  for (const k of [].concat(s.h || [])) document.querySelectorAll(`[data-k="${k}"]`).forEach(e => e.classList.add('on'));
  const t = document.querySelector('.txt'), c = document.querySelector('.cap'), on = s.l === tl; c.classList.toggle('zhc', on); t.classList.toggle('zh', on); document.querySelector('.badge').textContent = on ? B : U;
  t.style.fontSize = ''; t.innerHTML = (s.c || s.s).replace(/[a-zü'’ -]*[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ][a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü'’ -]*/gi, x => tl === 'zh' ? `<span class="pn">${x}</span>` : x); let f = parseFloat(getComputedStyle(t).fontSize); while (t.scrollHeight > c.clientHeight - 8 && f > 24) { f -= 2; t.style.fontSize = f + 'px'; }
  await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await document.fonts.ready;
  return t.scrollHeight > c.clientHeight - 8;
}, [{ l: s.l, c: s.c, s: s.s, h: s.h, reveal: s.reveal }, lang, LANG.badge, UI.badge]);

(async () => {
  const U = A.load(lang, level); let br, pg;
  const files = async () => { br = await chromium.launch(); pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }); fs.writeFileSync(path.join(WORK, `page-${process.pid}.html`), ''); await pg.goto('file://' + path.join(WORK, `page-${process.pid}.html`)); };
  await files();
  for (let no = +from; no <= +to; no++) {
    const nn = String(no).padStart(2, '0'), name = `${lang}-${level}-${nn}`, out = path.join(OUT, name + '.mp4'); if (fs.existsSync(out) && !ONLY) continue;
    const t0 = Date.now(), r = A.make(U[no - 1], U[no], { lang, level, hangul }), warn = [];
    const segs = r.slides.flatMap((s, i) => s.segs.map(g => ({ ...g, i })));
    for (const g of segs) g.clips = (g.parts || [g]).map(clip);
    const net = ONLY ? null : fetchAll(segs.flatMap(g => g.clips.flat())); net?.catch(() => {});
    const FR = path.join(WORK, 'auto', name); fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
    await pg.setContent(doc(r)); await pg.waitForLoadState('load');
    let k = 0;
    for (const [i, s] of r.slides.entries()) {
      const z = await slide(pg, s.html, i, r.slides.length); if (z < .72) warn.push(`${i + 1}장(${s.ch[0]}) ${z < 0 ? '넘침' : '축소 ' + z}`);
      for (const g of s.segs) { if (await seg(pg, g)) warn.push(`${i + 1}장 자막 넘침: ${g.s.slice(0, 24)}`); await pg.screenshot({ path: path.join(FR, String(k++).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 96 }); }
    }
    if (ONLY) { console.log(name, k + '장면', warn.join(' / ')); continue; }
    await net;
    const P = await pcm(segs.flatMap(g => g.clips.flat().map(c => c.f)));
    const bufs = [], sil = ms => { const b = new Int16Array(Math.round(RATE * ms / 1000)); bufs.push(b); return b.length; };
    let list = '', t = 0; const starts = [], FPS = 10; let fr = 0;
    segs.forEach((g, j) => {
      if (starts.length <= g.i) starts.push(+(t / RATE).toFixed(1));
      let n = sil(150); g.clips.forEach((cs, a) => cs.forEach((c, b) => { if (a || b) n += sil(b ? 180 : 110); const x = level16(P.get(c.f)); bufs.push(x); n += x.length; })); n += sil(g.p ?? 400);
      t += n; const end = Math.round(t / RATE * FPS); list += `file '${path.join(FR, String(j).padStart(3, '0') + '.jpg')}'\nduration ${((end - fr) / FPS).toFixed(1)}\n`; fr = end;
    });
    list += `file '${path.join(FR, String(segs.length - 1).padStart(3, '0') + '.jpg')}'\n`;
    fs.writeFileSync(path.join(FR, 'v.txt'), list); const raw = path.join(FR, 'a.pcm'), fd = fs.openSync(raw, 'w'); for (const b of bufs) fs.writeSync(fd, Buffer.from(b.buffer, b.byteOffset, b.byteLength)); fs.closeSync(fd);
    const tmp = path.join(FR, 'out.mp4');
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(FR, 'v.txt'), '-f', 's16le', '-ar', RATE, '-ac', '1', '-i', raw, '-vf', `format=yuv420p,fps=${FPS}`, '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '20', '-tune', 'stillimage', '-g', '150', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', (t / RATE).toFixed(3), '-movflags', '+faststart', tmp]);
    // 장 목록: 확인 퀴즈 2·3 은 첫 장에 합침
    const ch = r.slides.map((s, i) => [starts[i], ...s.ch]).filter(c => !c[4]);
    fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify({ key: `${lang}/${level}/${no}`, ...r.meta, sec: +(t / RATE).toFixed(1), chapters: ch, warn }));
    fs.copyFileSync(path.join(FR, '000.jpg'), path.join(OUT, name + '.jpg'));
    fs.copyFileSync(tmp, out + '.part'); fs.renameSync(out + '.part', out); fs.rmSync(FR, { recursive: true });
    console.log(name, (t / RATE / 60).toFixed(1) + '분', (fs.statSync(out).size / 1e6).toFixed(1) + 'MB', ((Date.now() - t0) / 1000).toFixed(0) + '초', warn.join(' / '));
  }
  await br.close(); fs.rmSync(path.join(WORK, `page-${process.pid}.html`), { force: true });
})().catch(e => { console.error('실패', e.message); process.exit(1); });
