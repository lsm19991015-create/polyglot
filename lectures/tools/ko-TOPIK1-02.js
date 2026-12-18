// Polyglot Korean TOPIK 1 Unit 2 「이게 뭐예요?」 lecture script (books/ko/TOPIK1/u02.json), explained in English
const L = require('./lib');
const { ex, say } = L.voice('en', 'ko');

// Korean line, slow. Caption = Korean + English when it fits, otherwise Korean only (English is on the slide).
const ko = (t, k, h, p = 500) => say(t, k && (t.length + k.length) <= 88 ? `${t} — ${k}` : t, h, p, true);

const W1 = [
  ['책', 'chaek', 'book'], ['공책', 'gongchaek', 'notebook'], ['교과서', 'gyogwaseo', 'textbook'], ['사전', 'sajeon', 'dictionary'], ['연필', 'yeonpil', 'pencil'],
  ['볼펜', 'bolpen', 'ballpoint pen'], ['지우개', 'jiugae', 'eraser'], ['필통', 'piltong', 'pencil case'], ['종이', 'jongi', 'paper'], ['가방', 'gabang', 'bag'],
];
const W2 = [
  ['책상', 'chaeksang', 'desk'], ['의자', 'uija', 'chair'], ['칠판', 'chilpan', 'blackboard, whiteboard'], ['시계', 'sigye', 'clock, watch'], ['우산', 'usan', 'umbrella'],
  ['지갑', 'jigap', 'wallet'], ['안경', 'angyeong', 'glasses'], ['모자', 'moja', 'hat, cap'], ['열쇠', 'yeolsoe', 'key'], ['물건', 'mulgeon', 'thing, item'],
];
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

const D = [
  ['d1', '소피', '리웨이 씨, 이게 뭐예요?', 'Riwei ssi, ige mwoyeyo?', "Li Wei, what's this?"],
  ['d2', '리웨이', '그거요? 필통이에요.', 'Geugeoyo? Piltongieyo.', "That? It's a pencil case."],
  ['d3', '소피', '아, 필통이에요. 이건요? 이건 지갑이에요?', 'A, piltongieyo. Igeonyo? Igeon jigabieyo?', 'Oh, a pencil case. And this one? Is this a wallet?'],
  ['d4', '리웨이', '아니요, 그건 지갑이 아니에요. 필통이에요.', 'Aniyo, geugeon jigabi anieyo. Piltongieyo.', "No, that's not a wallet. It's a pencil case."],
  ['d5', '소피', '또 필통이에요? 저건 뭐예요? 우산이에요?', 'Tto piltongieyo? Jeogeon mwoyeyo? Usanieyo?', "Another pencil case? What's that over there? An umbrella?"],
  ['d6', '리웨이', '네, 우산이에요. 하산 씨 우산이에요.', 'Ne, usanieyo. Hasan ssi usanieyo.', "Yes, it's an umbrella. It's Hassan's."],
  ['d7', '소피', '이 공책은요? 하산 씨 공책이에요?', 'I gongchaegeunyo? Hasan ssi gongchaegieyo?', "What about this notebook? Is it Hassan's?"],
  ['d8', '리웨이', '아니요, 하산 씨 공책이 아니에요. 여기, 소피 씨 이름이에요.', 'Aniyo, Hasan ssi gongchaegi anieyo. Yeogi, Sopi ssi ireumieyo.', "No, it's not Hassan's. Look, here's your name."],
  ['d9', '소피', '어, 정말이에요! 고마워요, 리웨이 씨.', 'Eo, jeongmarieyo! Gomawoyo, Riwei ssi.', "Oh, you're right! Thanks, Li Wei."],
  ['d10', '리웨이', '천만에요.', 'Cheonmaneyo.', "You're welcome."],
].map(([k, s, t, p, m]) => ({ k, s, t, p, m }));
const line = (d, p = 500) => ko(d.t, d.m, d.k, p);

const RD = [
  ['안녕하세요? 저는 나디아예요. 모로코 사람이에요. 오늘은 가방 속 물건 이야기예요.', "Hello! I'm Nadia. I'm from Morocco. Today's post is about the things in my bag."],
  ['이것은 지갑이에요. 모로코 지갑이에요. 이것은 한국어 교과서예요. 이건 공책이에요. 사전이 아니에요.', "This is my wallet. It's a Moroccan wallet. This is my Korean textbook. This one is a notebook, not a dictionary."],
  ['이건 뭐예요? 필통이 아니에요. 안경집이에요.', "What's this? It's not a pencil case. It's a glasses case."],
  ['이것은 열쇠예요. 집 열쇠가 아니에요. 회사 열쇠예요.', "This is a key. It's not my house key. It's my office key."],
  ['여러분 가방 속 물건은 뭐예요?', "What's in your bag, everyone?"],
];
const readSlide = (head, part) => L.reading(head, '이건 뭐예요?', part.map(r => r[0]).join('<br>'), part.map(r => r[1]).join('<br>'));
const pause = () => ex('Pause the video and think.', null, 3500);

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 2 「이게 뭐예요?」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 2', title: "What's This?", big: '이게 뭐예요?', sub: 'Ige mwoyeyo?' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex("Today is TOPIK 1, Unit 2: What's This?"),
        ko('이게 뭐예요?', 'What is this?', 'big', 700),
      ],
    },
    {
      html: L.goals("Today's goals", [
        'Ask what things are with <span class="zh">이게 뭐예요?</span>',
        'Point to things near and far: <span class="zh">이것 · 그것 · 저것</span>',
        'Say what something is not: <span class="zh">N이/가 아니에요</span>',
      ]),
      segs: [
        ex('Our goal today: ask and answer what things are, near you and far away.'),
        ex('First, you will ask: what is this?', 'g1'),
        ex('Second, you will use three words for this, that, and that over there.', 'g2'),
        ex('Third, you will say that something is not a certain thing.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · 이것·그것·저것', pattern: '이것 · 그것 · 저것', meaning: 'this (near me), that (near you), that over there',
        rows: [
          { k: 'e1', t: '이것은 한국어 책이에요.', p: 'Igeoseun hangugeo chaegieyo.', m: 'This is a Korean book.' },
          { k: 'e2', t: 'A: 그게 뭐예요? B: 이거요? 필통이에요.', p: 'A: Geuge mwoyeyo? B: Igeoyo? Piltongieyo.', m: "A: What's that? B: This? It's a pencil case." },
          { k: 'e3', t: '저건 시계예요.', p: 'Jeogeon sigyeyeyo.', m: 'That over there is a clock.' },
          { k: 'e4', t: '저 사람은 선생님이에요.', p: 'Jeo sarameun seonsaengnimieyo.', m: 'That person over there is the teacher.' },
        ],
      }),
      segs: [
        ex('Korean has three words for things. The first is for something near you, the speaker.', 'pat', null, '이것: something near the speaker (this).'),
        ex('The second is for something near the listener. The third is for something far from both of you.', 'pat', null, '그것: near the listener (that). 저것: far from both (that over there).'),
        ko('이것은 한국어 책이에요.', 'This is a Korean book.', 'e1'),
        ex('In speech they get shorter. What is this, becomes this short question.', 'e2', null, 'In speech: 이거·그거·저거. 이게 = 이것이, 이건 = 이것은.'),
        ko('그게 뭐예요? 이거요? 필통이에요.', "What's that? This? It's a pencil case.", 'e2'),
        ex('The pencil case is near B, so A asks with the word for that. B answers with the word for this.', 'e2', null, 'It is near B, so A says 그게. B holds it, so B says 이거요?'),
        ko('저건 시계예요.', 'That over there is a clock.', 'e3'),
        ex('Before a noun, drop the last part. Just say this book, or that person over there.', 'e4', null, 'Before a noun, drop 것: 이 책 (this book), 저 사람 (that person).'),
        ko('저 사람은 선생님이에요.', 'That person over there is the teacher.', 'e4', 700),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 2 · N이/가 아니에요', pattern: 'N이/가 아니에요', meaning: 'is not N (negative of 이에요/예요)',
        rows: [
          { k: 'e1', t: '이것은 볼펜이 아니에요. 연필이에요.', p: 'Igeoseun bolpeni anieyo. Yeonpirieyo.', m: "This isn't a ballpoint pen. It's a pencil." },
          { k: 'e2', t: '저는 학생이 아니에요. 회사원이에요.', p: 'Jeoneun haksaengi anieyo. Hoesawonieyo.', m: "I'm not a student. I'm an office worker." },
          { k: 'e3', t: 'A: 이게 사전이에요? B: 아니요, 사전이 아니에요. 교과서예요.', p: 'A: Ige sajeonieyo? B: Aniyo, sajeoni anieyo. Gyogwaseoyeyo.', m: "A: Is this a dictionary? B: No, it isn't. It's a textbook." },
          { k: 'e4', t: '저건 모자가 아니에요. 가방이에요.', p: 'Jeogeon mojaga anieyo. Gabangieyo.', m: "That over there isn't a hat. It's a bag." },
        ],
      }),
      segs: [
        ex('This form means: is not. It is the negative of the ending you learned in Unit 1.', 'pat', null, 'N이/가 아니에요 = “is not N”. It is the negative of 이에요/예요.'),
        ex('After a consonant, use the first particle.', 'e1', null, 'After a consonant: 이 아니에요 → 볼펜이 아니에요.'),
        ko('이것은 볼펜이 아니에요. 연필이에요.', "This isn't a ballpoint pen. It's a pencil.", 'e1'),
        ko('저는 학생이 아니에요. 회사원이에요.', "I'm not a student. I'm an office worker.", 'e2'),
        ex('For a question, just add a question mark. To say no, start your answer with this word.', 'e3', null, 'To say “no”, start with 아니요. Then: 사전이 아니에요.'),
        ko('이게 사전이에요? 아니요, 사전이 아니에요. 교과서예요.', null, 'e3'),
        ex('After a vowel, use the second particle.', 'e4', null, 'After a vowel: 가 아니에요 → 모자가 아니에요.'),
        ko('저건 모자가 아니에요. 가방이에요.', "That over there isn't a hat. It's a bag.", 'e4', 700),
      ],
    },
    wordSlide('Words 1', W1, 1, "Now let's learn the words for this unit. Listen and repeat."),
    wordSlide('Words 2', W2, 11, 'Here are ten more words.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<span class="zh">×이것 책</span>', good: 'Before a noun, drop 것 → <span class="zh">이 책 · 저 사람</span>' },
        { k: 'm2', bad: '<span class="zh">×아니예요</span>', good: 'The correct spelling is → <span class="zh">아니에요</span>' },
        { k: 'm3', bad: '<span class="zh">이거요?</span> when it is near the other person', good: 'Ask about it with → <span class="zh">그거 · 그게 뭐예요?</span>' },
      ]),
      segs: [
        ex("Let's look at three common mistakes."),
        ex('First, before a noun, do not use the full word. Drop the last part.', 'm1', null, 'First: before a noun, drop 것. Say 이 책, not 이것 책.'),
        ex('Second, there is a very common spelling mistake in the word for is not.', 'm2', null, 'Second: the spelling is 아니에요, never 아니예요.'),
        ex('Third, if the thing is near the other person, ask about it with the word for that.', 'm3', 600, 'Third: if it is near the other person, ask with 그거 (that).'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · Whose is this?', D.slice(0, 5)),
      segs: [
        ex("Now let's listen to the dialogue. After class, Sophie and Li Wei sort out a pile of things on the desks."),
        line(D[0]), line(D[1]),
        ex('Sophie holds a pencil case, so Li Wei says that, not this.', 'd2', null, 'The thing is near Sophie, so Li Wei says 그거요? (That?)'),
        line(D[2]), line(D[3]),
        ex('Here Li Wei uses the negative: it is not a wallet.', 'd4'),
        line(D[4], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Sophie’s notebook', D.slice(5)),
      segs: [
        line(D[5]), line(D[6]), line(D[7]),
        ex("The notebook is not Hassan's. Sophie's name is on it.", 'd8'),
        line(D[8]), line(D[9], 700),
      ],
    },
    {
      html: readSlide('Reading 1 / 2', RD.slice(0, 2)),
      segs: [
        ex("Now let's read Nadia's post: What's this? Follow the text with your eyes.", 'rd'),
        ko(RD[0][0], null, 'rd', 600),
        ko(RD[1][0], null, 'rd', 600),
      ],
    },
    {
      html: readSlide('Reading 2 / 2', RD.slice(2)),
      segs: [
        ko(RD[2][0], null, 'rd', 600),
        ko(RD[3][0], null, 'rd', 600),
        ko(RD[4][0], null, 'rd', 600),
        ex('Notice how Nadia says what each thing is, and what it is not.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'Li Wei is holding a bag. Choose the best word.<br><span class="zh">A: 리웨이 씨, (　) 뭐예요?<br>B: 이거요? 가방이에요.</span>', opts: ['이게', '저게', '그게', '여기'], a: 2,
      ask: [ex('Quiz time! Question one. Li Wei is holding a bag. Choose the best word for the blank.')],
      pause: pause(),
      ans: [ex('The answer is number three. The bag is near the listener, Li Wei. That is why he answers: this?', null, null, 'Answer: ③ 그게. The bag is near Li Wei, so he answers 이거요?'), ko('리웨이 씨, 그게 뭐예요?', null, null, 700)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Choose the best answer.<br><span class="zh">이것은 볼펜(　). 연필이에요.</span>', opts: ['이 아니에요', '가 아니에요', '이에요', '예요'], a: 0,
      ask: [ex('Question two. Choose the best answer for the blank.')],
      pause: pause(),
      ans: [ex('The answer is number one. It is a pencil, so the first sentence is negative. Pen ends in a consonant.', null, null, 'Answer: ① 이 아니에요. It is a pencil, and 볼펜 ends in a consonant.'), ko('이것은 볼펜이 아니에요. 연필이에요.', null, null, 700)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'Choose the correct sentence.', opts: ['이것 책은 사전이에요.', '이 책은 사전이에요.', '이 책은 사전이 아니예요.', '이것은 책이 안이에요.'], a: 1, small: true,
      ask: [ex('Last question. Choose the correct sentence.')],
      pause: pause(),
      ans: [ex('The answer is number two. Before a noun, drop the last part. And check the spelling of is not.', null, null, 'Answer: ② 이 책. The negative is spelled 아니에요, never 아니예요 or 안이에요.'), ko('이 책은 사전이에요.', null, null, 700)],
    }),
    {
      html: L.summary('Summary', [
        'Ask <b>이게 뭐예요?</b> · What is this?',
        '<b>이것</b> near me · <b>그것</b> near you · <b>저것</b> far from both',
        'Before a noun, no 것 · <span class="zh">이 책, 저 사람</span>',
        '“is not” <b>N이/가 아니에요</b> · <span class="zh">볼펜이 아니에요, 모자가 아니에요</span>',
      ], 'Next time · Unit 3 <b>「우리 가족 사진이에요」</b> This Is My Family'),
      segs: [
        ex("Let's review today's lesson."),
        ex('To ask what something is, use this question.', 's1'),
        ko('이게 뭐예요?', 'What is this?', 's1'),
        ex('Use three different words for this, that, and that over there.', 's2', null, '이것 near me, 그것 near you, 저것 far from both.'),
        ex('Before a noun, drop the last part.', 's3', null, 'Before a noun, drop 것: 이 책, 저 사람.'),
        ex('To say is not, use the consonant or vowel particle and then the negative.', 's4', null, '“Is not”: 이 아니에요 after a consonant, 가 아니에요 after a vowel.'),
        ex('Next time is Unit 3: This Is My Family. Please try the exercises for Unit 2 in the textbook.', 'nx'),
        ex('Great work today.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
