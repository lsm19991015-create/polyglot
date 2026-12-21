// Polyglot Korean TOPIK 1 Unit 8 「몇 시에 문을 열어요?」 lecture script (books/ko/TOPIK1/u08.json)
// Times written in digits in the book are written out in Hangul in the spoken Korean (say s), so the voice reads
// hours with native numbers (세 시) and minutes with Sino-Korean numbers (십 분); captions keep the book's digits.
const L = require('./lib');
const B = require('../../books/ko/TOPIK1/u08.json');
const { ex, say } = L.voice('en', 'ko');

const V = B.vocab.map(v => [v.w, v.r, v.k]);
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

const D = B.dialogue.lines.map((l, i) => ({ k: 'd' + (i + 1), s: l.s, t: l.t, p: l.p, m: l.k }));
const line = (d, p = 500) => say(d.t, `${d.t} — ${d.m}`, d.k, p, true);
const G = B.grammar.map(g => g.examples.map((e, i) => ({ k: 'e' + (i + 1), t: e.t, p: e.p, m: e.k })));
const RT = B.reading.text.split('\n'), RK = B.reading.k.split('\n');

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 8 「몇 시에 문을 열어요?」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 8', title: 'What Time Do You Open?', big: '몇 시에 문을 열어요?', sub: 'What time do you open?' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('This is TOPIK level one, unit eight: What time do you open?'),
        say('몇 시에 문을 열어요?', '몇 시에 문을 열어요? — What time do you open?', 'big', 700, true),
      ],
    },
    {
      html: L.goals('Today\'s goals', [
        'Tell the time with <span class="zh">N시 N분</span>',
        'Say when something happens with <span class="zh">N에</span>',
        'Say from when until when with <span class="zh">N부터 N까지</span>',
      ]),
      segs: [
        ex('Today\'s goal is to tell the time and ask about opening hours.'),
        ex('First, we learn to tell the time.', 'g1'),
        ex('Second, we say when something happens.', 'g2'),
        ex('Third, we say from when until when.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · N시 N분', pattern: 'N시 N분', meaning: 'N o\'clock, N minutes',
        rows: [
          { k: 'e1', t: '한 시 · 두 시 · 세 시 · 네 시 · 열두 시', m: 'Hours: native numbers, short form' },
          { k: 'e2', t: '십 분 · 이십오 분', m: 'Minutes: Sino-Korean numbers' },
          { k: 'e3', t: '두 시 반', m: 'Half past two' },
          { k: 'e4', t: '오후 세 시', m: '3 p.m. · 오전 a.m. · 오후 p.m.' },
        ],
      }),
      segs: [
        ex('To tell the time, Korean uses both sets of numbers.', 'pat'),
        ex('Hours use the native Korean numbers from unit six, in their short form.', 'e1', null, 'Hours: native numbers in the short form + 시'),
        say('한 시, 두 시, 세 시, 네 시, 열두 시', '한 시 1:00 · 두 시 2:00 · 세 시 3:00 · 네 시 4:00 · 열두 시 12:00', 'e1', 500, true),
        ex('But minutes use the Sino-Korean numbers from unit five.', 'e2', null, 'Minutes: Sino-Korean numbers + 분'),
        say('십 분, 이십오 분', '십 분 10 minutes · 이십오 분 25 minutes', 'e2', 500, true),
        ex('Half past is one short word.', 'e3', null, 'Half past = 반'),
        say('두 시 반', '두 시 반 — half past two', 'e3', 500, true),
        ex('For a.m. and p.m., put the word in front. Words like morning or night go in front, too.', 'e4', null, '오전 / 오후 / 아침 / 밤 + time'),
        say('오후 세 시', '오후 세 시 — 3 p.m.', 'e4', 500, true),
        ex('To ask the time, say: what time is it?', 'pat'),
        say('몇 시예요?', '몇 시예요? — What time is it?', 'pat', 600, true),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 1 · Examples', pattern: 'N시 N분', meaning: 'telling the time', rows: G[0] }),
      segs: [
        ex('When you see digits, read the hour with native numbers, and the minutes with Sino-Korean numbers.', 'e1', null, '3시 10분 = 세 시 십 분'),
        say('지금 몇 시예요? 세 시 십 분이에요.', '지금 몇 시예요? — 3시 10분이에요.', 'e1', 500, true),
        say('수업은 아홉 시 반이에요.', '수업은 9시 반이에요. — Class is at half past nine.', 'e2', 500, true),
        say('지금 오후 네 시 사십오 분이에요.', '지금 오후 4시 45분이에요. — It\'s 4:45 p.m. now.', 'e3', 500, true),
        say('열두 시예요. 점심 먹어요!', '12시예요. 점심 먹어요! — It\'s twelve o\'clock. Let\'s have lunch!', 'e4', 600, true),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 2 · N에 (time)', pattern: 'N에', meaning: 'at, on, in (a point in time)', rows: G[1] }),
      segs: [
        ex('After a time word, this particle tells when something happens.', 'pat', null, '세 시에 (at three) · 아침에 (in the morning) · 토요일에 (on Saturday)'),
        ex('It is the same particle as in unit four, and it is the same after a consonant or a vowel.', 'pat', null, 'The same 에 as in 학교에 있어요 (Unit 4)'),
        say('저는 아침 일곱 시에 일어나요.', '저는 아침 일곱 시에 일어나요. — I get up at seven in the morning.', 'e1', 500, true),
        say('수영장은 여섯 시에 문을 열어요.', '수영장은 여섯 시에 문을 열어요. — The swimming pool opens at six.', 'e2', 500, true),
        say('오후에 친구를 만나요.', '오후에 친구를 만나요. — I\'m meeting a friend in the afternoon.', 'e3', 500, true),
        ex('But some time words never take it: now, today, tomorrow and every day.', 'e4', null, 'No 에 after 지금, 오늘, 내일, 매일'),
        say('내일 뭐 해요?', '내일 뭐 해요? — What are you doing tomorrow?', 'e4', 500, true),
        ex('Also, do not confuse it with the particle for the place of an action.', 'pat', 600, '에 = point in time · 에서 = place of an action (Unit 7)'),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 3 · N부터 N까지', pattern: 'N부터 N까지', meaning: 'from N until N (time)', rows: G[2] }),
      segs: [
        ex('The first particle marks the starting time. The second marks the end.', 'pat', null, '부터 = from (start) · 까지 = until (end)'),
        say('아홉 시부터 다섯 시까지', '아홉 시부터 다섯 시까지 — from nine to five', 'pat', 500, true),
        ex('They attach directly to the time word. You can also use either one alone.', 'pat', null, 'Either one alone: 세 시까지 (until three)'),
        ex('The phrase can end a sentence, with the verb "to be".', 'e1', null, '… 까지 + 예요: 수업은 한 시까지예요.'),
        say('수업은 아홉 시부터 한 시까지예요.', '수업은 아홉 시부터 한 시까지예요. — Class is from nine to one.', 'e1', 500, true),
        say('은행은 오전 아홉 시부터 오후 네 시까지 문을 열어요.', '은행은 오전 아홉 시부터 오후 네 시까지 문을 열어요.', 'e2', 500, true),
        say('월요일부터 금요일까지 일해요.', '월요일부터 금요일까지 일해요. — I work from Monday to Friday.', 'e3', 500, true),
        say('저는 밤 열한 시부터 아침 여섯 시까지 자요.', '저는 밤 열한 시부터 아침 여섯 시까지 자요.', 'e4', 500, true),
        ex('For a starting place, Korean normally uses a different particle. So for now, keep this one for time.', 'pat', 600, 'A starting place takes 에서 (Unit 24). Keep 부터 for time for now.'),
      ],
    },
    wordSlide('Words 1', V.slice(0, 10), 1, 'Now let\'s learn the words for this unit. Listen and repeat out loud.'),
    wordSlide('Words 2', V.slice(10), 11, 'Here are the other ten.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<u>삼</u> 시 · <u>하나</u> 시 · <u>스무</u> 분', good: 'Hours are native, minutes are Sino-Korean → <span class="zh">세 시 · 한 시 · 이십 분</span>' },
        { k: 'm2', bad: '<u>오늘에</u> · <u>내일에</u>', good: 'No 에 after 지금, 오늘, 내일, 매일 → <span class="zh">오늘 · 내일</span>' },
        { k: 'm3', bad: '아홉 시<u>에부터</u>', good: '부터 and 까지 already include the meaning of 에 → <span class="zh">아홉 시부터</span>' },
      ]),
      segs: [
        ex('Let\'s look at three common mistakes.'),
        ex('First, the classic one. Hours are native numbers, and minutes are Sino-Korean numbers.', 'm1', null, 'First: not ×삼 시, ×하나 시, ×스무 분, but 세 시, 한 시, 이십 분.'),
        ex('Second, today and tomorrow do not take the time particle.', 'm2', null, 'Second: not ×오늘에, ×내일에, but 오늘, 내일.'),
        ex('Third, do not add the time particle before "from". It already includes that meaning.', 'm3', 600, 'Third: not ×아홉 시에부터, but 아홉 시부터.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · A new member', D.slice(0, 4)),
      segs: [
        ex('Now let\'s listen to the dialogue. We are at the front desk of a public swimming pool in Jamsil, Seoul.'),
        ex('Dariya is an office worker from Kazakhstan. She has just joined, and asks about the hours.'),
        line(D[0]), line(D[1]), line(D[2]),
        ex('She asks "what time" with the time particle.', 'd3', null, '몇 시에 …?'),
        line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Opening hours', D.slice(4, 8)),
      segs: [
        line(D[4]), line(D[5]),
        ex('On Saturdays: from seven in the morning until six in the evening.', 'd6', null, '아침 일곱 시부터 저녁 여섯 시까지'),
        line(D[6]), line(D[7], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · Swimming classes', D.slice(8)),
      segs: [
        line(D[8]), line(D[9]),
        ex('Half past six to half past seven.', 'd10', null, '여섯 시 반부터 일곱 시 반까지'),
        line(D[10]), line(D[11], 700),
      ],
    },
    {
      html: L.reading('Reading 1', B.reading.title, RT.slice(0, 2).join('<br>'), RK.slice(0, 2).join('<br>')),
      segs: [
        ex('Now a reading: a notice about the opening hours of a community service center. Follow the text with your eyes.', 'rd'),
        say('행복동 주민센터는 월요일부터 금요일까지 문을 열어요. 시간은 오전 아홉 시부터 오후 여섯 시까지예요.', '행복동 주민센터는 월요일부터 금요일까지 문을 열어요. …', 'rd', 400, true),
        say('점심시간은 열두 시부터 한 시까지예요. 이 시간에는 직원이 한 명 일해요.', '점심시간은 12시부터 1시까지예요. …', 'rd', 400, true),
        say('토요일과 일요일에는 문을 닫아요.', '토요일과 일요일에는 문을 닫아요.', 'rd', 500, true),
        ex('Read the meaning below.', 'rdm', 600),
      ],
    },
    {
      html: L.reading('Reading 2', B.reading.title, RT.slice(2).join('<br>'), RK.slice(2).join('<br>')),
      segs: [
        say('이층에 문화 교실이 있어요. 요가 수업은 화요일 저녁 일곱 시부터 여덟 시까지예요.', '2층에 문화 교실이 있어요. …', 'rd', 400, true),
        say('한국어 수업은 목요일 오전 열 시에 시작해요. 수업은 열두 시에 끝나요.', '한국어 수업은 목요일 오전 10시에 시작해요. …', 'rd', 500, true),
        ex('Notice how the hours are read with native numbers, and the floor with a Sino-Korean number.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'How do you read the time? 3:20', opts: B.exercises[0].options, a: 3,
      ask: [ex('Quiz time. Question one. How do you read the time?')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number four. Hours use native numbers, and minutes use Sino-Korean numbers.', null, null, 'Answer: ④ 세 시 이십 분. Hours are native (세 시), minutes are Sino-Korean (이십 분).'), say('세 시 이십 분', '세 시 이십 분 — 3:20', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Which sentence is correct?', opts: B.exercises[2].options, a: 2, small: true,
      ask: [ex('Question two. Which sentence is correct?')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. Today, tomorrow and every day never take the time particle.', null, null, 'Answer: ③. 오늘, 내일 and 매일 never take 에.'), say('오늘 친구를 만나요.', '오늘 친구를 만나요. — I\'m meeting a friend today.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'Choose the best word for the blank. 은행은 아홉 시(　) 네 시까지 문을 열어요.', opts: B.exercises[3].options, a: 1,
      ask: [ex('Last question. Choose the best word for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number two. The start takes "from", and the end takes "until".', null, null, 'Answer: ② 부터. 아홉 시부터 네 시까지 — from nine to four.'), say('은행은 아홉 시부터 네 시까지 문을 열어요.', '은행은 아홉 시부터 네 시까지 문을 열어요.', null, 700, true)],
    }),
    {
      html: L.summary('Summary', [
        'Hours: native · minutes: Sino-Korean · <span class="zh">세 시 이십 분, 두 시 반</span>',
        '<b>오전 · 오후</b> + time · <span class="zh">오후 세 시</span> · Ask <b>몇 시예요?</b>',
        'Time + <b>에</b> · <span class="zh">일곱 시에, 아침에</span> · but <span class="zh">오늘, 내일</span> with no 에',
        '<b>N부터 N까지</b> · <span class="zh">아홉 시부터 다섯 시까지</span>',
      ], 'Next time · Unit 9 <b>「생일이 언제예요?」</b>'),
      segs: [
        ex('Let\'s review what we learned today.'),
        ex('Hours use native numbers, and minutes use Sino-Korean numbers. Half past is one short word.', 's1'),
        ex('Put a.m. or p.m. in front of the time. And ask: what time is it?', 's2'),
        ex('A point in time takes the time particle, but not now, today, tomorrow or every day.', 's3'),
        ex('And to say from when until when, use these two particles.', 's4'),
        ex('Next time is unit nine: When\'s your birthday?', 'nx'),
        ex('Please also try the exercises for unit eight in the book.', 'nx'),
        ex('Great work today. See you next time.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
