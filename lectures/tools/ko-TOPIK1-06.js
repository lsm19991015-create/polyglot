// Polyglot Korean TOPIK 1 Unit 6 「사과 세 개 주세요」 lecture script (books/ko/TOPIK1/u06.json)
// Counting uses native Korean numbers (already in Hangul in the book). Prices are written in digits in the book;
// the spoken Korean (say s) writes them out in Hangul so the voice reads them the Sino-Korean way (천오백 원), captions keep the digits.
const L = require('./lib');
const B = require('../../books/ko/TOPIK1/u06.json');
const { ex, say } = L.voice('en', 'ko');

const V = B.vocab.map(v => [v.w, v.r, v.k]);
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

// Dialogue lines from the book; spoken forms (Hangul prices) where the text has digits.
const SP = {
  d3: '한 개에 천오백 원이에요.',
  d5: '네, 세 개요. 귤도 있어요. 귤은 열 개에 삼천 원이에요.',
  d7: '여기 있어요. 전부 칠천오백 원이에요.',
};
const D = B.dialogue.lines.map((l, i) => ({ k: 'd' + (i + 1), s: l.s, t: l.t, p: l.p, m: l.k, sp: SP['d' + (i + 1)] }));
const line = (d, p = 500) => say(d.sp || d.t, `${d.t} — ${d.m}`, d.k, p, true);
const G = B.grammar.map(g => g.examples.map((e, i) => ({ k: 'e' + (i + 1), t: e.t, p: e.p, m: e.k })));
const RT = B.reading.text.split('\n'), RK = B.reading.k.split('\n');

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 6 「사과 세 개 주세요」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 6', title: 'Three Apples, Please', big: '사과 세 개 주세요', sub: 'Three apples, please.' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('This is TOPIK level one, unit six: Three apples, please.'),
        say('사과 세 개 주세요.', '사과 세 개 주세요. — Three apples, please.', 'big', 700, true),
      ],
    },
    {
      html: L.goals('Today\'s goals', [
        'Count with native Korean numbers <span class="zh">하나·둘·셋 …</span>',
        'Use counters: <span class="zh">개·명·병·잔·마리·권</span>',
        'Ask for things in a shop with <span class="zh">N 주세요</span>',
      ]),
      segs: [
        ex('Today\'s goal is to buy things and say quantities.'),
        ex('First, we learn the native Korean numbers.', 'g1'),
        ex('Second, we use them with counters, for things, people, bottles, cups, animals and books.', 'g2'),
        ex('Third, we ask for things in a shop, a market or a restaurant.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · Native Korean numbers', pattern: '하나·둘·셋·넷·다섯·여섯·일곱·여덟·아홉·열', meaning: '1 – 10',
        rows: [
          { k: 'e1', t: '열하나 11 · 스물 20', m: '10 + 1 · 20' },
          { k: 'e2', t: '하나 → 한 · 둘 → 두 · 셋 → 세 · 넷 → 네', m: 'Before a counter: a shorter form' },
          { k: 'e3', t: '스물 → 스무 · 열하나 → 열한', m: '스무 개 · 열한 개' },
        ],
        note: 'Used for counting things and people (and later for hours and age)',
      }),
      segs: [
        ex('In unit five we learned the Sino-Korean numbers. Today we learn the other set: the native Korean numbers.', 'pat'),
        ex('Listen to one to ten.', 'pat'),
        say('하나, 둘, 셋, 넷, 다섯, 여섯, 일곱, 여덟, 아홉, 열', '하나 1 · 둘 2 · 셋 3 · 넷 4 · 다섯 5 · 여섯 6 · 일곱 7 · 여덟 8 · 아홉 9 · 열 10', 'pat', 600, true),
        ex('Eleven is ten and one. Twenty has its own word.', 'e1'),
        say('열하나, 스물', '열하나 11 · 스물 20', 'e1', 500, true),
        ex('Before a counter, five of these numbers change their shape. One, two, three and four get shorter.', 'e2', null, 'Before a counter: 하나 → 한 · 둘 → 두 · 셋 → 세 · 넷 → 네'),
        say('한 개, 두 명', '한 개 · 두 명', 'e2', 500, true),
        ex('Twenty changes too. And so eleven becomes ten and the short form of one.', 'e3', null, '스물 → 스무, and 11 becomes 열한'),
        say('스무 개, 열한 개', '스무 개 · 열한 개', 'e3', 500, true),
        ex('We use these numbers for counting things and people, and later for hours and age.', 'note', 600),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 1 · Examples', pattern: '하나·둘·셋 …', meaning: 'native Korean numbers', rows: G[0] }),
      segs: [
        ex('Here is how Koreans count before a photo.', 'e1'),
        say('하나, 둘, 셋! 김치!', '하나, 둘, 셋! 김치! — One, two, three! Say cheese!', 'e1', 500, true),
        ex('To ask how many people, use the question word with the counter for people. Four takes its short form.', 'e2', null, '몇 명? — how many people? · 넷 → 네 명'),
        say('가족이 몇 명이에요? 네 명이에요.', '가족이 몇 명이에요? — 네 명이에요.', 'e2', 500, true),
        say('귤이 열 개 있어요.', '귤이 열 개 있어요. — There are ten tangerines.', 'e3', 500, true),
        ex('Twelve is ten and two, and two takes its short form.', 'e4', null, '12 = 열 + 둘 → 열두 명'),
        say('우리 반 학생은 열두 명이에요.', '우리 반 학생은 열두 명이에요. — There are twelve students in our class.', 'e4', 600, true),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 2 · Counters', pattern: '개·명·병·잔·마리·권', meaning: 'things, people, bottles, cups, animals, books', rows: G[1] }),
      segs: [
        ex('To count, say the noun first. Then the number, and then the counter.', 'pat', null, 'Noun + number + counter: 사과 세 개 (three apples)'),
        ex('Here are six counters. Listen.', 'pat'),
        say('개, 명, 병, 잔, 마리, 권', '개 things · 명 people · 병 bottles · 잔 cups · 마리 animals · 권 books', 'pat', 600, true),
        say('교실에 학생이 다섯 명 있어요.', '교실에 학생이 다섯 명 있어요. — There are five students in the classroom.', 'e1', 500, true),
        say('물 두 병하고 커피 한 잔 주세요.', '물 두 병하고 커피 한 잔 주세요. — Two bottles of water and a cup of coffee, please.', 'e2', 500, true),
        say('우리 집에 고양이가 한 마리 있어요.', '우리 집에 고양이가 한 마리 있어요. — We have a cat at home.', 'e3', 500, true),
        say('가방 안에 책이 세 권 있어요.', '가방 안에 책이 세 권 있어요. — There are three books in the bag.', 'e4', 500, true),
        ex('To ask how many, use the question word with the counter.', 'pat', null, 'Ask with 몇: 몇 개? 몇 명?'),
        say('몇 개, 몇 명', '몇 개 how many (things) · 몇 명 how many people', 'pat', 500, true),
        ex('In writing, put a space between a number word and its counter. But write digits together with the counter.', 'pat', 600, 'Spacing: 세 개 (number word) · 3개 (digits)'),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 3 · N 주세요', pattern: 'N 주세요', meaning: 'please give me N; N, please', rows: G[2] }),
      segs: [
        ex('This is a polite way to ask for something in a shop, a market or a restaurant.', 'pat'),
        say('사과 주세요.', '사과 주세요. — Apples, please.', 'pat', 500, true),
        ex('You can point and say: this one, please.', 'e1'),
        say('이거 주세요.', '이거 주세요. — This one, please.', 'e1', 500, true),
        ex('Add the quantity after the noun.', 'e2', null, 'Noun + quantity + 주세요'),
        say('토마토 다섯 개 주세요.', '토마토 다섯 개 주세요. — Five tomatoes, please.', 'e2', 500, true),
        say('아저씨, 봉투 하나 주세요.', '아저씨, 봉투 하나 주세요. — Excuse me, could I have a bag, please?', 'e3', 500, true),
        say('커피 두 잔 주세요.', '커피 두 잔 주세요. — Two coffees, please.', 'e4', 500, true),
        ex('In everyday speech, the object particle is usually left out here. We learn it in unit seven.', 'pat', null, 'The object particle 을/를 (Unit 7) is usually left out here.'),
        ex('This pattern asks for a thing. To ask the price, say: how much is it?', 'pat'),
        say('얼마예요?', '얼마예요? — How much is it?', 'pat', 600, true),
      ],
    },
    wordSlide('Words 1', V.slice(0, 10), 1, 'Now let\'s learn the words for this unit. Listen and repeat out loud.'),
    wordSlide('Words 2', V.slice(10), 11, 'Here are the other ten.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<u>하나</u> 개 · <u>셋</u> 명', good: 'Before a counter, use the short form → <span class="zh">한 개 · 세 명</span>' },
        { k: 'm2', bad: '사과 <u>삼</u> 개', good: 'Count things with native numbers, not Sino-Korean → <span class="zh">사과 세 개</span>' },
        { k: 'm3', bad: '<u>세 사과</u> · 사과 <u>세</u>', good: 'Keep the order noun + number + counter → <span class="zh">사과 세 개</span>' },
      ]),
      segs: [
        ex('Let\'s look at three common mistakes.'),
        ex('First, before a counter, do not use the full form of the number. Use the short form.', 'm1', null, 'First: not ×하나 개 or ×셋 명, but 한 개, 세 명.'),
        ex('Second, do not count things with the Sino-Korean numbers from unit five.', 'm2', null, 'Second: not ×사과 삼 개, but 사과 세 개.'),
        ex('Third, do not put the number before the noun, as in English. And do not leave out the counter.', 'm3', 600, 'Third: not ×세 사과 or ×사과 세, but 사과 세 개.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · How much?', D.slice(0, 4)),
      segs: [
        ex('Now let\'s listen to the dialogue. We are at a fruit stall at Gwangjang Market in Seoul.'),
        ex('Andrei is an engineer from Russia who lives in Seoul. He buys fruit from the stall owner.'),
        line(D[0]), line(D[1]),
        ex('He asks the price of one apple with "how much".', 'd2'),
        line(D[2]),
        ex('Prices use the Sino-Korean numbers from unit five.', 'd3', null, 'Prices use Sino-Korean numbers: 1,500원 = 천오백 원'),
        line(D[3]),
        ex('Noun, number, counter, and "please". Just like our pattern.', 'd4', 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Tangerines too', D.slice(4, 8)),
      segs: [
        line(D[4]),
        ex('Ten tangerines for three thousand won.', 'd5', null, '귤 열 개 → 3,000원 (삼천 원)'),
        line(D[5]), line(D[6]), line(D[7]),
        ex('He asks for one bag. Without a counter, one keeps its full form.', 'd8', 700, '봉투 하나 — no counter, so 하나 keeps its full form.'),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · On the house', D.slice(8)),
      segs: [
        line(D[8]),
        ex('One tangerine is free. It is on the house.', 'd9'),
        line(D[9]), line(D[10], 700),
      ],
    },
    {
      html: L.reading('Reading 1', B.reading.title, RT.slice(0, 2).join('<br>'), RK.slice(0, 2).join('<br>')),
      segs: [
        ex('Now a reading: the price board of a fruit and vegetable shop. Follow the text with your eyes.', 'rd'),
        say('사과 한 개 천오백 원, 배 한 개 삼천 원, 귤 열 개 삼천 원.', '사과 한 개 1,500원 / 배 한 개 3,000원 / …', 'rd', 400, true),
        say('감자 다섯 개 이천 원, 양파 세 개 이천 원, 오이 두 개 천 원.', '감자 다섯 개 2,000원 / 양파 세 개 2,000원 / …', 'rd', 500, true),
        ex('Read the meaning below.', 'rdm', 600),
      ],
    },
    {
      html: L.reading('Reading 2', B.reading.title, RT.slice(2).join('<br>'), RK.slice(2).join('<br>')),
      segs: [
        say('오늘의 특가는 딸기예요! 딸기는 한 상자에 육천 원, 두 상자에 만 원이에요.', '오늘의 특가는 딸기예요! …', 'rd', 400, true),
        say('수박은 오늘 없어요. 토마토는 한 바구니에 사천 원이에요.', '수박은 오늘 없어요. …', 'rd', 400, true),
        say('봉투는 한 장에 백 원이에요.', '봉투는 한 장에 100원이에요.', 'rd', 500, true),
        ex('Notice: the counts use native numbers, and the prices use Sino-Korean numbers.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'Choose the best word for the blank. (3) 사과 (　) 개 주세요.', opts: ['셋', '세', '삼', '석'], a: 1,
      ask: [ex('Quiz time. Question one. Choose the best word for the blank. The number is three.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number two. Before a counter, three takes its short form.', null, null, 'Answer: ② 세. Before a counter, 셋 → 세. 삼 is Sino-Korean, and 석 is not used with 개.'), say('사과 세 개 주세요.', '사과 세 개 주세요. — Three apples, please.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'You see two cats. Choose the correct expression.', opts: B.exercises[3].options, a: 2,
      ask: [ex('Question two. You see two cats. Choose the correct expression.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. Noun, number, counter, and two takes its short form.', null, null, 'Answer: ③. Noun + number + counter, and 둘 → 두. The Sino-Korean 이 is not used here.'), say('고양이 두 마리', '고양이 두 마리 — two cats', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'You want twenty eggs. Choose the correct expression.', opts: B.exercises[4].options, a: 0,
      ask: [ex('Last question. You want twenty eggs. Choose the correct expression.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number one. Twenty changes its shape before a counter.', null, null, 'Answer: ① 스무 개. 스물 → 스무 before a counter. ×두십 does not exist, and 열둘 is 12.'), say('계란 스무 개', '계란 스무 개 — twenty eggs', null, 700, true)],
    }),
    {
      html: L.summary('Summary', [
        'Native numbers <b>하나 둘 셋 넷 다섯 … 열</b> · <span class="zh">열하나 11, 스물 20</span>',
        'Before a counter: <b>한 · 두 · 세 · 네 · 스무</b> · <span class="zh">한 개, 두 명, 스무 개</span>',
        'Noun + number + counter · <span class="zh">사과 세 개, 물 두 병, 커피 한 잔</span>',
        'Ask for things with <b>N 주세요</b> · <span class="zh">이거 주세요. 얼마예요?</span>',
      ], 'Next time · Unit 7 <b>「토요일 아침에 뭐 해요?」</b>'),
      segs: [
        ex('Let\'s review what we learned today.'),
        ex('The native Korean numbers count things and people.', 's1'),
        ex('Before a counter, one, two, three, four and twenty take a short form.', 's2'),
        ex('The order is noun, number, counter.', 's3'),
        ex('And to ask for something in a shop, use the noun and "please". To ask the price, say "how much is it?"', 's4'),
        ex('Next time is unit seven: What do you do on Saturday mornings?', 'nx'),
        ex('Please also try the exercises for unit six in the book.', 'nx'),
        ex('Great work today. See you next time.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
