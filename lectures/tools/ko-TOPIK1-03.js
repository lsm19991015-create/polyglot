// Polyglot Korean TOPIK 1 Unit 3 「우리 가족 사진이에요」 lecture script (books/ko/TOPIK1/u03.json), explained in English
const L = require('./lib');
const { ex, say } = L.voice('en', 'ko');

// Korean line, slow. Caption = Korean + English when it fits, otherwise Korean only (English is on the slide).
const ko = (t, k, h, p = 500) => say(t, k && (t.length + k.length) <= 88 ? `${t} — ${k}` : t, h, p, true);

const W1 = [
  ['가족', 'gajok', 'family'], ['아버지', 'abeoji', 'father'], ['어머니', 'eomeoni', 'mother'], ['아빠', 'appa', 'dad'], ['엄마', 'eomma', 'mom'],
  ['부모님', 'bumonim', 'parents'], ['형', 'hyeong', 'older brother (said by a man)'], ['오빠', 'oppa', 'older brother (said by a woman)'], ['누나', 'nuna', 'older sister (said by a man)'], ['언니', 'eonni', 'older sister (said by a woman)'],
];
const W2 = [
  ['동생', 'dongsaeng', 'younger brother or sister'], ['남동생', 'namdongsaeng', 'younger brother'], ['여동생', 'yeodongsaeng', 'younger sister'], ['남편', 'nampyeon', 'husband'], ['아내', 'anae', 'wife'],
  ['아들', 'adeul', 'son'], ['딸', 'ttal', 'daughter'], ['사진', 'sajin', 'photo'], ['친구', 'chingu', 'friend'], ['우리', 'uri', 'we; our, my (with family, home)'],
];
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

const D = [
  ['d1', '지민', '흐엉 씨, 그게 뭐예요?', 'Heueong ssi, geuge mwoyeyo?', "Huong, what's that?"],
  ['d2', '흐엉', '우리 가족 사진이에요. 부모님하고 여동생이에요.', 'Uri gajok sajinieyo. Bumonimhago yeodongsaengieyo.', "It's a photo of my family. These are my parents and my younger sister."],
  ['d3', '지민', '와! 이분은 흐엉 씨의 어머니예요?', 'Wa! Ibuneun Heueong ssiui eomeoniyeyo?', 'Wow! Is this your mother?'],
  ['d4', '흐엉', '네, 제 어머니예요. 어머니는 선생님이에요.', 'Ne, je eomeoniyeyo. Eomeonineun seonsaengnimieyo.', "Yes, that's my mother. She's a teacher."],
  ['d5', '지민', '아버지도 선생님이에요?', 'Abeojido seonsaengnimieyo?', 'Is your father a teacher too?'],
  ['d6', '흐엉', '아니요, 아버지는 선생님이 아니에요. 요리사예요.', 'Aniyo, abeojineun seonsaengnimi anieyo. Yorisayeyo.', "No, my father isn't a teacher. He's a cook."],
  ['d7', '지민', '이 사람은 흐엉 씨 언니예요?', 'I sarameun Heueong ssi eonniyeyo?', 'Is this your older sister?'],
  ['d8', '흐엉', '아니요, 언니가 아니에요. 제 여동생이에요. 여동생은 대학생이에요.', 'Aniyo, eonniga anieyo. Je yeodongsaengieyo. Yeodongsaengeun daehaksaengieyo.', "No, she isn't my older sister. She's my younger sister. She's a university student."],
  ['d9', '지민', '그래요? 제 동생도 대학생이에요.', 'Geuraeyo? Je dongsaengdo daehaksaengieyo.', 'Really? My younger sibling is a university student too.'],
  ['d10', '흐엉', '아, 지민 씨 동생 이름은 뭐예요?', 'A, Jimin ssi dongsaeng ireumeun mwoyeyo?', "Oh, what's your sibling's name?"],
  ['d11', '지민', '서지우예요. 지우하고 저는 쌍둥이예요!', 'Seojiuyeyo. Jiuhago jeoneun ssangdungiyeyo!', 'Seo Jiwoo. Jiwoo and I are twins!'],
].map(([k, s, t, p, m]) => ({ k, s, t, p, m }));
const line = (d, p = 500) => ko(d.t, d.m, d.k, p);

const RD = [
  ['안녕하세요? 저는 카를로스예요. 멕시코 사람이에요. 이건 우리 가족 사진이에요.', "Hello! I'm Carlos. I'm from Mexico. This is a photo of my family."],
  ['제 아버지는 경찰이에요. 어머니는 은행원이에요. 아버지와 어머니는 멕시코 사람이에요.', 'My father is a police officer. My mother is a bank clerk. My father and mother are Mexican.'],
  ['이 사람은 제 형이에요. 형은 회사원이에요. 형의 아내도 회사원이에요. 이 아이는 형의 딸이에요. 이름은 소피아예요.', "This is my older brother. He's an office worker. His wife is an office worker too. This child is my brother's daughter. Her name is Sofía."],
  ['저는 한국어 학생이에요. 제 누나도 이 반 학생이에요. 누나 이름은 루시아예요.', "I'm a Korean-language student. My older sister is also a student in this class. Her name is Lucía."],
];
const readSlide = (head, part) => L.reading(head, '우리 가족', part.map(r => r[0]).join('<br>'), part.map(r => r[1]).join('<br>'));
const pause = () => ex('Pause the video and think.', null, 3500);

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 3 「우리 가족 사진이에요」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 3', title: 'This Is My Family', big: '우리 가족 사진이에요', sub: 'Uri gajok sajinieyo' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('Today is TOPIK 1, Unit 3: This Is My Family.'),
        ko('우리 가족 사진이에요.', "It's a photo of my family.", 'big', 700),
      ],
    },
    {
      html: L.goals("Today's goals", [
        'Say whose it is with <span class="zh">N의 · 제</span>',
        'Say “too” and “also” with <span class="zh">N도</span>',
        'Join two nouns with <span class="zh">하고 · 와/과</span>',
      ]),
      segs: [
        ex("Our goal today: introduce your family, and say whose things are whose."),
        ex('First, you will say who owns something.', 'g1'),
        ex('Second, you will say too, or also.', 'g2'),
        ex('Third, you will join two nouns with and.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · N의 (제·내)', pattern: 'N의 (제·내)', meaning: "possessive: N's, of N",
        rows: [
          { k: 'e1', t: '이건 제 가방이에요.', p: 'Igeon je gabangieyo.', m: 'This is my bag.' },
          { k: 'e2', t: '마리아 씨의 어머니는 간호사예요.', p: 'Maria ssiui eomeonineun ganhosayeyo.', m: "Maria's mother is a nurse." },
          { k: 'e3', t: '이 사람은 제 남동생이에요.', p: 'I sarameun je namdongsaengieyo.', m: 'This is my younger brother.' },
          { k: 'e4', t: '우리 가족 사진이에요.', p: 'Uri gajok sajinieyo.', m: "It's a photo of my family." },
        ],
      }),
      segs: [
        ex("This particle shows who owns something. It is like the English apostrophe s.", 'pat', null, "의 shows who owns something, like English 's: 마리아 씨의 가방."),
        ex('It is the same after a consonant or a vowel.', 'pat'),
        ex('The polite word for my is almost always this short form.', 'e1', null, 'Polite “my”: 저의 → almost always 제. Casual 나의 → 내.'),
        ko('이건 제 가방이에요.', 'This is my bag.', 'e1'),
        ko('마리아 씨의 어머니는 간호사예요.', "Maria's mother is a nurse.", 'e2'),
        ko('이 사람은 제 남동생이에요.', 'This is my younger brother.', 'e3'),
        ex('In conversation, the particle is often dropped.', 'e3', null, 'In conversation 의 is often dropped: 마리아 씨 가방.'),
        ex('And for their own family, home and country, Koreans say our.', 'e4', null, 'For their own family, home and country, Koreans say 우리 (our): 우리 가족.'),
        ko('우리 가족 사진이에요.', "It's a photo of my family.", 'e4', 700),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 2 · N도', pattern: 'N도', meaning: 'also, too (and in negatives: either)',
        rows: [
          { k: 'e1', t: '저는 학생이에요. 제 동생도 학생이에요.', p: 'Jeoneun haksaengieyo. Je dongsaengdo haksaengieyo.', m: "I'm a student. My younger sibling is a student, too." },
          { k: 'e2', t: '아버지는 회사원이에요. 어머니도 회사원이에요.', p: 'Abeojineun hoesawonieyo. Eomeonido hoesawonieyo.', m: 'My father is an office worker. My mother is too.' },
          { k: 'e3', t: 'A: 반가워요. B: 저도 반가워요.', p: 'A: Bangawoyo. B: Jeodo bangawoyo.', m: 'A: Nice to meet you. B: Nice to meet you, too.' },
          { k: 'e4', t: '이건 제 책이 아니에요. 그것도 제 책이 아니에요.', p: 'Igeon je chaegi anieyo. Geugeotdo je chaegi anieyo.', m: "This isn't my book. That one isn't my book either." },
        ],
      }),
      segs: [
        ex('This particle means also, or too. Attach it directly to the noun.', 'pat', null, '도 means “also, too”. Attach it directly to the noun: 저도, 동생도.'),
        ex('It takes the place of the topic particle. You do not use both.', 'pat', null, '도 replaces 은/는 and 이/가. Never use both together.'),
        ko('저는 학생이에요. 제 동생도 학생이에요.', null, 'e1'),
        ko('아버지는 회사원이에요. 어머니도 회사원이에요.', null, 'e2'),
        ko('반가워요. 저도 반가워요.', 'Nice to meet you. Nice to meet you, too.', 'e3'),
        ex('In a negative sentence, it means either.', 'e4', null, 'In a negative sentence, 도 means “either”.'),
        ko('이건 제 책이 아니에요. 그것도 제 책이 아니에요.', null, 'e4', 700),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 3 · N하고·N와/과', pattern: 'N하고 · N와/과', meaning: 'and (joining nouns)',
        rows: [
          { k: 'e1', t: '아버지하고 어머니는 한국 사람이에요.', p: 'Abeojihago eomeonineun Hanguk saramieyo.', m: 'My father and mother are Korean.' },
          { k: 'e2', t: '이건 제 남편과 아들 사진이에요.', p: 'Igeon je nampyeongwa adeul sajinieyo.', m: 'This is a photo of my husband and my son.' },
          { k: 'e3', t: '언니와 저는 간호사예요.', p: 'Eonniwa jeoneun ganhosayeyo.', m: 'My older sister and I are nurses.' },
          { k: 'e4', t: '가방 속 물건은 지갑하고 열쇠예요.', p: 'Gabang sok mulgeoneun jigaphago yeolsoeyeyo.', m: 'The things in the bag are a wallet and a key.' },
        ],
      }),
      segs: [
        ex('These particles join two nouns. They mean and.', 'pat'),
        ex('The first one is the same after any noun. It is the most common in conversation.', 'e1', null, '하고 is the same after any noun. It is the most common in speech.'),
        ko('아버지하고 어머니는 한국 사람이에요.', 'My father and mother are Korean.', 'e1'),
        ex('The other pair is a little more formal, and typical of writing. One form after a consonant.', 'e2', null, '와/과 is more formal, typical of writing. After a consonant: 과 → 남편과.'),
        ko('이건 제 남편과 아들 사진이에요.', null, 'e2'),
        ex('And one form after a vowel.', 'e3', null, 'After a vowel: 와 → 언니와.'),
        ko('언니와 저는 간호사예요.', 'My older sister and I are nurses.', 'e3'),
        ex('The particle for the whole phrase goes on the last noun.', 'e4', null, 'The particle of the whole phrase goes on the last noun.'),
        ko('가방 속 물건은 지갑하고 열쇠예요.', null, 'e4', 700),
      ],
    },
    wordSlide('Words 1', W1, 1, "Now let's learn the family words for this unit. Listen and repeat."),
    wordSlide('Words 2', W2, 11, 'Here are ten more words.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<span class="zh">×저 가방 · ×저의 가방</span>', good: 'In speech, polite “my” is → <span class="zh">제 가방</span>' },
        { k: 'm2', bad: '<span class="zh">×저는도 · ×저도는</span>', good: '도 replaces 은/는 → <span class="zh">저도</span>' },
        { k: 'm3', bad: '<span class="zh">×학생이에요하고 회사원이에요</span>', good: '하고 and 와/과 join nouns only, not sentences' },
      ]),
      segs: [
        ex("Let's look at three common mistakes."),
        ex('First, in speech, polite my is the short form. The long forms sound wrong.', 'm1', null, 'First: in speech, polite “my” is 제. 저 가방 and 저의 가방 sound wrong.'),
        ex('Second, the particle for also replaces the topic particle. Do not stack them.', 'm2', null, 'Second: 도 replaces 은/는. Never stack them: 저도, not 저는도.'),
        ex('Third, the words for and join nouns only. They cannot join sentences.', 'm3', 600, 'Third: 하고 and 와/과 join nouns only. They cannot join sentences.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · A family photo', D.slice(0, 4)),
      segs: [
        ex("Now let's listen to the dialogue. In a university dormitory, Huong from Vietnam shows family photos to her roommate, Jimin."),
        line(D[0]), line(D[1]),
        ex('Huong says our family, and joins parents and younger sister with and.', 'd2', null, 'Huong says 우리 가족 (our family) and 부모님하고 여동생 (parents and sister).'),
        line(D[2]), line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Father and sister', D.slice(4, 8)),
      segs: [
        line(D[4]),
        ex('Jimin uses the particle for too: is your father a teacher, too?', 'd5', null, '아버지도 = “your father too”.'),
        line(D[5]), line(D[6]), line(D[7], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · Twins!', D.slice(8)),
      segs: [
        line(D[8]), line(D[9]), line(D[10], 700),
        ex('Jimin and her sibling are twins!', 'd11', 600),
      ],
    },
    {
      html: readSlide('Reading 1 / 2', RD.slice(0, 2)),
      segs: [
        ex("Now let's read: My family. Carlos introduces his family. Follow the text with your eyes.", 'rd'),
        ko(RD[0][0], null, 'rd', 600),
        ko(RD[1][0], null, 'rd', 600),
      ],
    },
    {
      html: readSlide('Reading 2 / 2', RD.slice(2)),
      segs: [
        ko(RD[2][0], null, 'rd', 600),
        ko(RD[3][0], null, 'rd', 600),
        ex('Look for the words for my, too, and and in the text.', 'rdm', 600, 'Look for 제, 의, 도 and 와 in the text.'),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'Choose the best word for the blank.<br><span class="zh">이건 (　) 가방이에요.</span>', opts: ['저', '저는', '저도', '제'], a: 3,
      ask: [ex('Quiz time! Question one. Choose the best word for the blank.')],
      pause: pause(),
      ans: [ex('The answer is number four. In polite speech, my is this short form.', null, null, 'Answer: ④ 제. Polite “my” is 제 (short for 저의): 제 가방.'), ko('이건 제 가방이에요.', 'This is my bag.', null, 700)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Choose the best word for the blank.<br><span class="zh">아버지는 회사원이에요. 어머니(　) 회사원이에요.</span>', opts: ['의', '도', '와', '하고'], a: 1,
      ask: [ex('Question two. Choose the best word for the blank.')],
      pause: pause(),
      ans: [ex('The answer is number two. The mother has the same job as the father, so we use the particle for also.', null, null, 'Answer: ② 도. The mother has the same job, so 도 (also) fits.'), ko('아버지는 회사원이에요. 어머니도 회사원이에요.', null, null, 700)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'Choose the best word for the blank.<br><span class="zh">이건 제 남편(　) 아들 사진이에요.</span>', opts: ['와', '도', '과', '는'], a: 2,
      ask: [ex('Last question. Choose the best word for the blank.')],
      pause: pause(),
      ans: [ex('The answer is number three. The word for husband ends in a consonant, so we use the consonant form.', null, null, 'Answer: ③ 과. 남편 ends in the consonant ㄴ, so it takes 과.'), ko('이건 제 남편과 아들 사진이에요.', null, null, 700)],
    }),
    {
      html: L.summary('Summary', [
        'Possessive <b>N의</b> · polite “my” <b>제</b> · <span class="zh">제 가방, 우리 가족</span>',
        '“too / also” <b>N도</b> · replaces 은/는 · <span class="zh">저도</span>',
        '“and” <b>하고</b> (speech) · <b>와</b> after a vowel, <b>과</b> after a consonant',
        'Join nouns only · <span class="zh">언니와 저, 남편과 아들</span>',
      ], 'Next time · Unit 4 <b>「편의점이 어디에 있어요?」</b> Where’s the Convenience Store?'),
      segs: [
        ex("Let's review today's lesson."),
        ex('To show who owns something, use the possessive particle. Polite my is the short form.', 's1', null, 'Possessive 의. Polite “my” is 제. For family, say 우리.'),
        ex('The particle for too replaces the topic particle.', 's2', null, '도 (too, also) replaces 은/는: 저도.'),
        ex('To say and, use the common spoken form, or the more formal pair.', 's3', null, '“And”: 하고 in speech; 와 after a vowel, 과 after a consonant.'),
        ex('These words join nouns only.', 's4'),
        ex("Next time is Unit 4: Where's the Convenience Store? Please try the exercises for Unit 3 in the textbook.", 'nx'),
        ex('Great work today.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
