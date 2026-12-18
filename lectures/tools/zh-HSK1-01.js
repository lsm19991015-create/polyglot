// 폴리글롯 중국어 HSK 1급 1과 강의 대본과 슬라이드.
// seg: {l:'ko'|'zh', s:낭독 문장, c:자막(없으면 s), h:강조할 data-k (문자열 또는 배열), p:뒤 쉼(ms), slow:true}
const ko = (s, h, p) => ({ l: 'ko', s, h, p });
const zh = (s, c, h, p, slow) => ({ l: 'zh', s, c, h, p, slow });

const toneSvg = (pts) => {
  // 5단계 음높이(1=낮음, 5=높음)를 선으로 그린다
  const W = 260, H = 200, pad = 20;
  const y = v => H - pad - (v - 1) * (H - 2 * pad) / 4;
  const xs = pts.map((_, i) => pad + i * (W - 2 * pad) / (pts.length - 1));
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${xs[i]},${y(v)}`).join(' ');
  const grid = [1, 2, 3, 4, 5].map(v => `<line x1="${pad}" x2="${W - pad}" y1="${y(v)}" y2="${y(v)}" stroke="#e6e1dc" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${grid}<path d="${d}" fill="none" stroke="var(--zh)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};

module.exports = { meta: { lang: 'zh', ui: 'ko', crumb: '중국어 · HSK 1급 1과 「성조와 병음 첫걸음」' }, slides: [
  {
    html: `<div class="title">
      <div class="kicker">중국어 · HSK 1급 · 1과</div>
      <h1>성조와 병음 첫걸음</h1>
      <div class="big zh" data-k="hello">你好！<span class="py">nǐ hǎo</span></div>
    </div>`,
    segs: [
      ko('안녕하세요. 폴리글롯 중국어 첫 시간입니다.'),
      ko('오늘은 HSK 1급 1과, 성조와 병음 첫걸음을 함께 배워 보겠습니다.'),
      zh('你好！', '你好！ nǐ hǎo — 안녕하세요!', 'hello', 700),
    ],
  },
  {
    html: `<h2>오늘의 목표</h2>
    <ol class="goals">
      <li data-k="g1"><b>1</b>중국어 글자의 세 겹 — 한자 · 병음 · 성조</li>
      <li data-k="g2"><b>2</b>네 가지 성조와 경성 구별하기</li>
      <li data-k="g3"><b>3</b>기본 인사와 대답을 짝으로 말하기</li>
    </ol>`,
    segs: [
      ko('오늘 수업이 끝나면 세 가지를 할 수 있게 됩니다.'),
      ko('첫째, 중국어 글자가 한자, 병음, 성조의 세 겹으로 되어 있다는 것을 이해합니다.', 'g1'),
      ko('둘째, 네 가지 성조와 경성을 구별해서 소리 낼 수 있습니다.', 'g2'),
      ko('셋째, 고맙습니다, 죄송합니다 같은 기본 인사와 그 대답을 짝으로 말할 수 있습니다.', 'g3', 600),
    ],
  },
  {
    html: `<h2>중국어 글자는 세 겹</h2>
    <div class="layers">
      <div class="stack">
        <div class="l-tn" data-k="tn"><span>ˇ</span><span>ˇ</span></div>
        <div class="l-py" data-k="py">ni hao</div>
        <div class="l-hz zh" data-k="hz">你好</div>
      </div>
      <div class="legend">
        <div data-k="hz"><b>한자 (간체자)</b>실제로 쓰는 글자</div>
        <div data-k="py"><b>병음</b>로마자로 적은 발음</div>
        <div data-k="tn"><b>성조</b>모음 위 기호 · 소리의 높낮이</div>
      </div>
    </div>`,
    segs: [
      ko('먼저 중국어 글자가 어떻게 이루어져 있는지 볼게요. 우리가 아는 니하오를 예로 들겠습니다.'),
      ko('맨 아래가 한자입니다. 중국 대륙에서는 획을 줄인 간체자를 씁니다.', 'hz'),
      ko('그 위의 로마자가 병음입니다. 한자를 어떻게 읽는지 알파벳으로 적은 발음 표기예요.', 'py'),
      ko('그리고 모음 위에 붙는 작은 기호가 성조입니다. 소리의 높낮이를 나타냅니다.', 'tn'),
      ko('중국어는 성조가 바뀌면 뜻이 완전히 바뀝니다. 그래서 처음부터 성조를 가장 신경 써야 합니다.', null, 600),
    ],
  },
  {
    html: `<h2>네 가지 성조</h2>
    <div class="tones">
      ${[
        ['t1', '1성', 'mā', '妈', '엄마', '높고 평평하게', [5, 5, 5]],
        ['t2', '2성', 'má', '麻', '삼베', '아래에서 위로', [3, 4, 5]],
        ['t3', '3성', 'mǎ', '马', '말', '낮게 깔았다 살짝 위로', [2, 1, 1.4, 4]],
        ['t4', '4성', 'mà', '骂', '욕하다', '위에서 뚝 아래로', [5, 3, 1]],
      ].map(([k, n, p, c, m, d, pts]) => `<div class="tone" data-k="${k}">
        <div class="tn-name">${n}</div>${toneSvg(pts)}
        <div class="tn-py">${p}</div><div class="tn-hz zh">${c}</div>
        <div class="tn-m">${m}</div><div class="tn-d">${d}</div></div>`).join('')}
    </div>`,
    segs: [
      ko('중국어에는 네 개의 성조가 있습니다. 하나씩 들어 볼게요.'),
      ko('1성은 높은 음을 평평하게 길게 끕니다. 노래의 솔 음을 쭉 유지한다고 생각하세요.', 't1'),
      zh('妈', '妈 mā — 엄마', 't1', 700, true),
      ko('2성은 아래에서 위로 올립니다. 응? 하고 되물을 때의 억양과 비슷합니다.', 't2'),
      zh('麻', '麻 má — 삼베', 't2', 700, true),
      ko('3성은 낮게 깔았다가 끝을 살짝 올립니다. 실제 대화에서는 낮게 깔리는 부분이 핵심이에요.', 't3'),
      zh('马', '马 mǎ — 말', 't3', 700, true),
      ko('4성은 위에서 아래로 뚝 떨어뜨립니다. 야! 하고 짧게 부르는 느낌입니다.', 't4'),
      zh('骂', '骂 mà — 욕하다', 't4', 700, true),
      ko('네 개를 이어서 들어 보세요.', ['t1', 't2', 't3', 't4']),
      zh('妈，麻，马，骂。', 'mā · má · mǎ · mà', ['t1', 't2', 't3', 't4'], 700, true),
      ko('이번에는 소리 내어 따라 해 보세요.', ['t1', 't2', 't3', 't4']),
      zh('妈，麻，马，骂。', 'mā · má · mǎ · mà — 따라 해 보세요', ['t1', 't2', 't3', 't4'], 3200, true),
    ],
  },
  {
    html: `<h2>가볍게 읽는 소리, 경성</h2>
    <div class="center">
      <div class="word" data-k="xx"><div class="zh hz-xl">谢谢</div><div class="py-xl">xiè<span class="light">xie</span></div><div class="mean">고맙습니다</div></div>
      <div class="note" data-k="tip">성조 기호가 없는 글자 = 경성 · 앞 글자에 붙여 짧고 가볍게</div>
    </div>`,
    segs: [
      ko('성조 기호가 없는 소리도 있습니다. 이것을 경성이라고 합니다.', 'tip'),
      ko('경성은 앞 글자에 붙여서 짧고 가볍게 읽습니다.', 'tip'),
      ko('고맙습니다라는 뜻의 씨에시에가 대표적인 예입니다. 첫 글자는 4성, 두 번째 글자는 경성이에요.', 'xx'),
      zh('谢谢', '谢谢 xièxie — 고맙습니다', 'xx', 700, true),
      ko('두 번째 글자를 세게 읽지 않도록 주의하세요.', 'xx', 600),
    ],
  },
  {
    html: `<h2>니하오 뜯어보기</h2>
    <div class="nihao">
      <div class="part" data-k="ni"><div class="zh hz-xl">你</div><div class="py-xl">nǐ</div><div class="mean">너, 당신 · 3성</div></div>
      <div class="plus">+</div>
      <div class="part" data-k="hao"><div class="zh hz-xl">好</div><div class="py-xl">hǎo</div><div class="mean">좋다 · 3성</div></div>
    </div>
    <div class="rule" data-k="rule"><b>3성 + 3성</b> → 앞 글자는 2성처럼: <span class="py-m">ní hǎo</span><small>표기는 nǐ hǎo 그대로</small></div>
    <div class="rule" data-k="nin"><b>존칭</b> 선생님·윗사람께는 <span class="zh">您好</span> <span class="py-m">nín hǎo</span></div>`,
    segs: [
      ko('이제 니하오를 뜯어볼까요?'),
      ko('니는 너, 당신이라는 뜻이고 3성입니다.', 'ni'),
      ko('하오는 좋다라는 뜻이고 역시 3성입니다.', 'hao'),
      ko('그런데 3성이 두 번 이어지면, 앞의 3성을 2성처럼 올려서 읽습니다.', 'rule'),
      ko('표기는 그대로 3성으로 적는다는 점도 기억해 두세요.', 'rule'),
      zh('你好', '你好 — 실제 발음은 ní hǎo', 'rule', 700, true),
      ko('선생님이나 윗사람께는 존칭인 닌을 써서 닌하오라고 인사합니다.', 'nin'),
      zh('您好', '您好 nín hǎo — 안녕하세요 (존칭)', 'nin', 700, true),
    ],
  },
  {
    html: `<h2>짝으로 외우는 인사 4쌍</h2>
    <table class="pairs">
      <tr><th>이렇게 말하면</th><th></th><th>이렇게 답합니다</th></tr>
      ${[
        ['r1', '你好', 'nǐ hǎo', '안녕하세요', '你好', 'nǐ hǎo', '안녕하세요'],
        ['r2', '谢谢', 'xièxie', '고맙습니다', '不客气', 'bú kèqi', '별말씀을요'],
        ['r3', '对不起', 'duìbuqǐ', '죄송합니다', '没关系', 'méiguānxi', '괜찮아요'],
        ['r4', '再见', 'zàijiàn', '안녕히 가세요', '再见', 'zàijiàn', '또 만나요'],
      ].map(([k, a, ap, am, b, bp, bm]) => `<tr data-k="${k}">
        <td><span class="zh">${a}</span><i>${ap}</i><em>${am}</em></td><td class="arr">→</td>
        <td><span class="zh">${b}</span><i>${bp}</i><em>${bm}</em></td></tr>`).join('')}
    </table>`,
    segs: [
      ko('이제 오늘의 핵심, 인사 네 쌍입니다. 중국어 인사는 대답과 짝으로 외우면 훨씬 쉽습니다.'),
      ko('먼저 안녕하세요. 똑같이 니하오로 답합니다.', 'r1'),
      zh('你好！你好！', '你好！ — 你好！', 'r1', 600),
      ko('고맙습니다는 씨에시에. 대답은 별말씀을요, 부커치입니다.', 'r2'),
      zh('谢谢！不客气。', '谢谢！ xièxie — 不客气。 bú kèqi', 'r2', 600),
      ko('죄송합니다는 뚜이부치. 대답은 괜찮아요, 메이꽌시입니다.', 'r3'),
      zh('对不起。没关系。', '对不起。 duìbuqǐ — 没关系。 méiguānxi', 'r3', 600),
      ko('헤어질 때는 짜이찌엔. 또 만나요라는 뜻이고, 똑같이 짜이찌엔으로 답합니다.', 'r4'),
      zh('再见！再见！', '再见！ zàijiàn — 再见！', 'r4', 600),
      ko('잠시 멈추고, 네 쌍을 소리 내어 읽어 보세요.', ['r1', 'r2', 'r3', 'r4'], 3000),
    ],
  },
  {
    html: `<h2>시간대별 인사</h2>
    <div class="nihao">
      <div class="part wide" data-k="m"><div class="tag">아침</div><div class="zh hz-l">早上好</div><div class="py-xl">zǎoshang hǎo</div><div class="mean">좋은 아침입니다</div></div>
      <div class="part wide" data-k="e"><div class="tag">저녁</div><div class="zh hz-l">晚上好</div><div class="py-xl">wǎnshang hǎo</div><div class="mean">안녕하세요 (저녁 인사)</div></div>
    </div>
    <div class="note" data-k="any"><span class="zh">你好</span>는 하루 중 언제든 쓸 수 있습니다</div>`,
    segs: [
      ko('시간대별 인사도 있습니다. 아침에는 자오상하오라고 합니다.', 'm'),
      zh('早上好！', '早上好！ zǎoshang hǎo — 좋은 아침입니다', 'm', 600, true),
      ko('저녁에는 완상하오라고 합니다.', 'e'),
      zh('晚上好！', '晚上好！ wǎnshang hǎo — 안녕하세요 (저녁)', 'e', 600, true),
      ko('물론 니하오는 하루 중 언제든 쓸 수 있습니다.', 'any', 600),
    ],
  },
  {
    html: `<h2>자주 하는 실수 2가지</h2>
    <div class="mistakes">
      <div class="mk" data-k="m1"><div class="x">✕</div><div><b>谢谢에 对不起로 답하기</b>감사에는 <span class="zh">不客气</span>, 사과에는 <span class="zh">没关系</span></div></div>
      <div class="mk" data-k="m2"><div class="x">✕</div><div><b>谢谢의 뒤 글자를 세게 읽기</b>뒤 글자는 경성 — xiè<span class="light">xie</span>, 가볍게</div></div>
    </div>`,
    segs: [
      ko('한국어 화자가 자주 하는 실수 두 가지를 짚고 넘어가겠습니다.'),
      ko('첫째, 고맙다는 말에 뚜이부치로 답하는 실수입니다. 감사에는 부커치, 사과에는 메이꽌시로 답합니다.', 'm1'),
      ko('둘째, 씨에시에의 뒤 글자를 세게 읽는 실수입니다. 뒤 글자는 경성이라 가볍게 읽어야 합니다.', 'm2', 600),
    ],
  },
  {
    html: `<h2>不의 성조 변화</h2>
    <div class="rule big-rule" data-k="base"><span class="zh">不</span> 원래 발음 <span class="py-m">bù</span> (4성)</div>
    <div class="rule big-rule" data-k="rule">뒤에 <b>4성</b>이 오면 → <span class="py-m">bú</span> (2성)</div>
    <div class="bu">
      ${[
        ['e1', '不客气', 'bú kèqi', '별말씀을요', 'kè 4성'],
        ['e2', '不是', 'bú shì', '~이 아니다', 'shì 4성'],
        ['e3', '不对', 'bú duì', '틀리다', 'duì 4성'],
        ['e4', '不好', 'bù hǎo', '좋지 않다', 'hǎo 3성 → 그대로'],
      ].map(([k, c, p, m, w]) => `<div class="bu-c${k === 'e4' ? ' keep' : ''}" data-k="${k}"><div class="zh hz-m">${c}</div><div class="py-m">${p}</div><div class="mean">${m}</div><small>${w}</small></div>`).join('')}
    </div>`,
    segs: [
      ko('마지막 발음 규칙입니다. 부정을 나타내는 부는 원래 4성입니다.', 'base'),
      ko('그런데 바로 뒤에 4성이 오면 2성으로 바뀝니다. 4성이 연달아 나오면 발음하기 어렵기 때문이에요.', 'rule'),
      ko('예를 들어 볼게요.'),
      zh('不客气', '不客气 bú kèqi — 별말씀을요', 'e1', 500, true),
      zh('不是', '不是 bú shì — ~이 아니다', 'e2', 500, true),
      zh('不对', '不对 bú duì — 틀리다', 'e3', 500, true),
      ko('세 단어 모두 뒤 글자가 4성이라 앞의 부가 2성으로 올라갑니다.', ['e1', 'e2', 'e3']),
      ko('반면 뒤 글자가 3성인 하오 앞에서는 원래대로 4성을 유지합니다.', 'e4'),
      zh('不好', '不好 bù hǎo — 좋지 않다', 'e4', 700, true),
    ],
  },
  {
    html: `<h2>회화 · 어학원 첫 수업 교실에서</h2>
    <div class="dialog">
      ${[
        ['L1', '王老师', '你们好！', 'nǐmen hǎo!', '여러분 안녕하세요!'],
        ['L2', '小林', '老师好！', 'lǎoshī hǎo!', '선생님 안녕하세요!'],
        ['L3', '王老师', '请坐。', 'qǐng zuò.', '앉으세요.'],
        ['L4', '小林', '谢谢老师。', 'xièxie lǎoshī.', '감사합니다, 선생님.'],
        ['L5', '王老师', '不客气。', 'bú kèqi.', '별말씀을요.'],
        ['L6', '玛丽', '对不起，老师。', 'duìbuqǐ, lǎoshī.', '죄송합니다, 선생님. (지각)'],
        ['L7', '王老师', '没关系，请坐。', 'méiguānxi, qǐng zuò.', '괜찮아요, 앉으세요.'],
      ].map(([k, s, t, p, m]) => `<div class="line" data-k="${k}"><div class="who zh">${s}</div><div class="zh t">${t}</div><div class="p">${p}</div><div class="m">${m}</div></div>`).join('')}
    </div>`,
    segs: [
      ko('이제 배운 표현을 회화로 들어 보겠습니다. 장면은 어학원 첫 수업 교실입니다.'),
      zh('你们好！', '王老师: 你们好！ — 여러분 안녕하세요!', 'L1', 500),
      ko('니먼은 여러분이라는 뜻입니다. 먼을 붙이면 복수가 돼요.', 'L1'),
      zh('老师好！', '小林: 老师好！ — 선생님 안녕하세요!', 'L2', 500),
      zh('请坐。', '王老师: 请坐。 — 앉으세요.', 'L3', 500),
      ko('칭 다음에 동사가 오면, 하세요 라는 정중한 권유가 됩니다.', 'L3'),
      zh('谢谢老师。', '小林: 谢谢老师。 — 감사합니다, 선생님.', 'L4', 500),
      zh('不客气。', '王老师: 不客气。 — 별말씀을요.', 'L5', 500),
      zh('对不起，老师。', '玛丽: 对不起，老师。 — 죄송합니다, 선생님.', 'L6', 500),
      zh('没关系，请坐。', '王老师: 没关系，请坐。 — 괜찮아요, 앉으세요.', 'L7', 700),
    ],
  },
  ...[
    {
      q: '친구가 “谢谢！”라고 하면?', opts: ['对不起。', '不客气。', '再见。', '请坐。'], a: 1,
      segs: [ko('퀴즈 시간입니다. 첫 번째 문제. 친구가 이렇게 말하면 어떻게 대답할까요?'), zh('谢谢！', '谢谢！')],
      ans: [ko('정답은 부커치, 별말씀을요입니다. 뚜이부치는 사과할 때 쓰는 말이에요.'), zh('不客气。', '不客气。 bú kèqi', null, 700)],
    },
    {
      q: '不를 bú(2성)로 읽는 것은?', opts: ['不对', '不好', '不说', '不来'], a: 0,
      segs: [ko('두 번째 문제. 다음 중 부를 2성으로 읽는 것은 무엇일까요?')],
      ans: [ko('정답은 첫 번째, 부뚜이입니다. 뚜이가 4성이기 때문이에요.'), zh('不对', '不对 bú duì', null, 700, true)],
    },
    {
      q: '저녁에 선생님을 만났을 때 하는 말은?', opts: ['老师，不客气！', '老师，没关系！', '老师，请！', '老师，晚上好！'], a: 3,
      segs: [ko('마지막 문제. 저녁에 선생님을 만났을 때 하는 인사는 무엇일까요?')],
      ans: [ko('정답은 네 번째입니다. 라오스, 완상하오.'), zh('老师，晚上好！', '老师，晚上好！ lǎoshī, wǎnshang hǎo!', null, 700)],
    },
  ].map((qz, i) => ({
    html: `<h2>확인 퀴즈 ${i + 1} / 3</h2><div class="quiz"><div class="q">${qz.q}</div>
      <div class="opts">${qz.opts.map((o, j) => `<div class="opt" data-k="${j === qz.a ? 'ans' : 'o' + j}"><b>${j + 1}</b><span class="zh">${o}</span></div>`).join('')}</div></div>`,
    segs: [
      ...qz.segs,
      ko('잠시 멈추고 생각해 보세요.', null, 3500),
      ...qz.ans.map(s => ({ ...s, h: 'ans', reveal: true })),
    ],
  })),
  {
    html: `<h2>오늘의 정리</h2>
    <ul class="sum">
      <li data-k="s1">성조는 <b>4개 + 경성</b> — mā má mǎ mà</li>
      <li data-k="s2"><b>3성 + 3성</b> → 앞은 2성 · <span class="zh">你好</span> ní hǎo</li>
      <li data-k="s3"><b>不 + 4성</b> → bú · <span class="zh">不客气</span> bú kèqi</li>
      <li data-k="s4">인사는 <b>대답과 짝으로</b> · <span class="zh">谢谢 → 不客气 · 对不起 → 没关系</span></li>
    </ul>
    <div class="next" data-k="nx">다음 시간 · 2과 <b>이름 묻고 답하기</b> <span class="zh">我叫…</span></div>`,
    segs: [
      ko('오늘 배운 내용을 정리하겠습니다.'),
      ko('성조는 네 개와 경성이 있습니다.', 's1'),
      ko('3성이 두 번 이어지면 앞의 글자는 2성처럼 읽습니다.', 's2'),
      ko('부 뒤에 4성이 오면 부는 2성으로 바뀝니다.', 's3'),
      ko('그리고 인사는 대답과 짝으로 기억하세요.', 's4'),
      ko('다음 시간에는 2과, 이름 묻고 답하기를 배웁니다. 폴리글롯 교재에서 1과 연습 문제도 꼭 풀어 보세요.', 'nx'),
      ko('수고하셨습니다.'),
      zh('再见！', '再见！ zàijiàn — 또 만나요!', null, 1500),
    ],
  },
] };
