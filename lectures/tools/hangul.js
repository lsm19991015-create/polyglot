// 일본어·중국어 교재 해설에 나오는 말의 한글 발음 표 만들기 → work/hangul-<lang>.json (batch.js 가 씀)
// 사용법: PYTHON=<pypinyin·fugashi·unidic-lite 가 있는 python> node lectures/tools/hangul.js zh ja
const A = require('./auto'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
for (const lang of process.argv.slice(2)) {
  const c = new Map();
  for (const level of fs.readdirSync(path.join(A.ROOT, 'books', lang))) { const U = A.load(lang, level); U.forEach((u, i) => A.make(u, U[i + 1], { lang, level, collect: c })); }
  fs.mkdirSync(path.join(__dirname, 'work'), { recursive: true });
  const out = path.join(__dirname, 'work', `hangul-${lang}.json`); fs.writeFileSync(out + '.tmp', execFileSync(process.env.PYTHON || 'python3', [path.join(__dirname, 'hangul.py'), lang], { input: JSON.stringify([...c.values()]), maxBuffer: 1e9 }));
  fs.renameSync(out + '.tmp', out); console.log(lang, c.size);
}
