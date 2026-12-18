// Polyglot Korean TOPIK 1 Unit 1 「저는 마리아예요」 lecture script (books/ko/TOPIK1/u01.json), explained in English
const L = require('./lib');
const { ex, say } = L.voice('en', 'ko');

// Korean line, slow. Caption = Korean + English when it fits, otherwise Korean only (English is on the slide).
const ko = (t, k, h, p = 500) => say(t, k && (t.length + k.length) <= 88 ? `${t} — ${k}` : t, h, p, true);

const W1 = [
  ['한국', 'Hanguk', 'Korea'], ['미국', 'Miguk', 'the United States'], ['중국', 'Jungguk', 'China'], ['일본', 'Ilbon', 'Japan'], ['베트남', 'Beteunam', 'Vietnam'],
  ['몽골', 'Monggol', 'Mongolia'], ['브라질', 'Beurajil', 'Brazil'], ['나라', 'nara', 'country'], ['사람', 'saram', 'person'], ['이름', 'ireum', 'name'],
];
const W2 = [
  ['직업', 'jigeop', 'job, occupation'], ['저', 'jeo', 'I, me (humble)'], ['학생', 'haksaeng', 'student'], ['선생님', 'seonsaengnim', 'teacher'], ['회사원', 'hoesawon', 'office worker'],
  ['은행원', 'eunhaengwon', 'bank clerk'], ['간호사', 'ganhosa', 'nurse'], ['기자', 'gija', 'journalist, reporter'], ['경찰', 'gyeongchal', 'police officer'], ['요리사', 'yorisa', 'cook, chef'],
];
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

const D = [
  ['d1', '선생님', '여러분, 안녕하세요? 저는 박지은이에요. 한국어 선생님이에요.', 'Yeoreobun, annyeonghaseyo? Jeoneun Bakjieunieyo. Hangugeo seonsaengnimieyo.', "Hello, everyone. I'm Park Jieun. I'm your Korean teacher."],
  ['d2', '마리아', '안녕하세요, 선생님? 저는 마리아예요.', 'Annyeonghaseyo, seonsaengnim? Jeoneun Mariayeyo.', "Hello, Ms. Park. I'm Maria."],
  ['d3', '선생님', '마리아 씨, 반가워요. 마리아 씨는 어느 나라 사람이에요?', 'Maria ssi, bangawoyo. Maria ssineun eoneu nara saramieyo?', 'Nice to meet you, Maria. Where are you from?'],
  ['d4', '마리아', '저는 브라질 사람이에요.', 'Jeoneun Beurajil saramieyo.', "I'm Brazilian."],
  ['d5', '선생님', '직업은 뭐예요?', 'Jigeobeun mwoyeyo?', 'And what do you do?'],
  ['d6', '마리아', '간호사예요.', 'Ganhosayeyo.', "I'm a nurse."],
  ['d7', '투야', '안녕하세요? 저는 투야예요. 몽골 사람이에요.', 'Annyeonghaseyo? Jeoneun Tuyayeyo. Monggol saramieyo.', "Hello. I'm Tuya. I'm from Mongolia."],
  ['d8', '선생님', '투야 씨, 반가워요. 투야 씨는 학생이에요?', 'Tuya ssi, bangawoyo. Tuya ssineun haksaengieyo?', 'Nice to meet you, Tuya. Are you a student?'],
  ['d9', '투야', '아니요, 저는 요리사예요.', 'Aniyo, jeoneun yorisayeyo.', "No, I'm a cook."],
  ['d10', '마리아', '와, 요리사예요? 투야 씨, 반가워요.', 'Wa, yorisayeyo? Tuya ssi, bangawoyo.', "Wow, you're a cook? Nice to meet you, Tuya."],
  ['d11', '투야', '네, 마리아 씨. 반가워요.', 'Ne, Maria ssi. Bangawoyo.', 'Nice to meet you too, Maria.'],
].map(([k, s, t, p, m]) => ({ k, s, t, p, m }));
const line = (d, p = 500) => ko(d.t, d.m, d.k, p);

const RD = [
  ['안녕하세요? 저는 마리아예요. 브라질 사람이에요. 직업은 간호사예요. 반가워요!', "Hello! I'm Maria. I'm from Brazil. I work as a nurse. Nice to meet you!"],
  ['안녕하세요? 저는 다니엘 밀러예요. 미국 사람이에요. 저는 기자예요.', "Hello! I'm Daniel Miller. I'm American. I'm a journalist."],
  ['안녕하세요? 저는 투야예요. 몽골 사람이에요. 직업은 요리사예요.', "Hello! I'm Tuya. I'm from Mongolia. I work as a cook."],
  ['안녕하세요? 저는 다나카 유키예요. 일본 사람이에요. 은행원이에요. 반가워요!', "Hello! I'm Yuki Tanaka. I'm Japanese. I'm a bank clerk. Nice to meet you!"],
];
const readSlide = (head, part) => L.reading(head, '우리 반 친구들', part.map(r => r[0]).join('<br>'), part.map(r => r[1]).join('<br>'));
const pause = () => ex('Pause the video and think.', null, 3500);

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 1 「저는 마리아예요」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 1', title: "I'm Maria", big: '저는 마리아예요', sub: 'Jeoneun Mariayeyo' }),
      segs: [
        ex('Hello, and welcome to Polyglot Korean. This is your first lesson.'),
        ex("Today is TOPIK 1, Unit 1: I'm Maria."),
        ko('저는 마리아예요.', "I'm Maria.", 'big', 700),
      ],
    },
    {
      html: L.goals("Today's goals", [
        'Say who you are with <span class="zh">저는 … 이에요/예요</span>',
        'Say your nationality and your job',
        'Call people politely with <span class="zh">씨</span> and <span class="zh">님</span>',
      ]),
      segs: [
        ex('Our goal today: introduce yourself with your name, nationality and job.'),
        ex('First, you will say who you are.', 'g1'),
        ex('Second, you will say where you are from and what you do.', 'g2'),
        ex('Third, you will learn two polite words to use with names and titles.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · N은/는', pattern: 'N은/는', meaning: 'topic particle: as for N, N is …',
        rows: [
          { k: 'e1', t: '저는 마리아예요.', p: 'Jeoneun Mariayeyo.', m: "I'm Maria." },
          { k: 'e2', t: '선생님은 한국 사람이에요.', p: 'Seonsaengnimeun Hanguk saramieyo.', m: 'The teacher is Korean.' },
          { k: 'e3', t: '투야 씨는 학생이에요.', p: 'Tuya ssineun haksaengieyo.', m: 'Tuya is a student.' },
          { k: 'e4', t: '이름은 다니엘이에요.', p: 'Ireumeun Danierieyo.', m: 'My name is Daniel.' },
        ],
      }),
      segs: [
        ex('This is the topic particle. It marks the thing you are talking about.', 'pat', null, '은/는 is the topic particle. It marks the thing you are talking about.'),
        ex('Put it right after the noun. It means: as for this noun.', 'pat'),
        ex('Here the word for I ends in a vowel, so we use the vowel form.', 'e1', null, '저 ends in a vowel, so we use 는: 저는.'),
        ko('저는 마리아예요.', "I'm Maria.", 'e1'),
        ex('The word for teacher ends in a consonant, so we use the consonant form.', 'e2', null, '선생님 ends in a consonant (받침 ㅁ), so we use 은: 선생님은.'),
        ko('선생님은 한국 사람이에요.', 'The teacher is Korean.', 'e2'),
        ko('투야 씨는 학생이에요.', 'Tuya is a student.', 'e3'),
        ko('이름은 다니엘이에요.', 'My name is Daniel.', 'e4'),
        ex('So, a consonant at the end takes one form, and a vowel at the end takes the other.', 'pat', 600, 'Consonant at the end → 은. Vowel at the end → 는.'),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 2 · N이에요/예요', pattern: 'N이에요/예요', meaning: 'to be: N is N (polite)',
        rows: [
          { k: 'e1', t: '저는 회사원이에요.', p: 'Jeoneun hoesawonieyo.', m: "I'm an office worker." },
          { k: 'e2', t: '마리아 씨는 간호사예요.', p: 'Maria ssineun ganhosayeyo.', m: 'Maria is a nurse.' },
          { k: 'e3', t: '다니엘 씨는 미국 사람이에요?', p: 'Daniel ssineun Miguk saramieyo?', m: 'Is Daniel American?' },
          { k: 'e4', t: '네, 저는 요리사예요.', p: 'Ne, jeoneun yorisayeyo.', m: "Yes, I'm a cook." },
        ],
      }),
      segs: [
        ex('This ending means: is. It goes at the end of the sentence, after a noun.', 'pat', null, '이에요/예요 means “is”. It goes after a noun at the end of the sentence.'),
        ex('It is the everyday polite style. Use it with people you have just met.', 'pat'),
        ex('After a consonant, use the longer form.', 'e1', null, 'After a consonant, use 이에요: 회사원이에요.'),
        ko('저는 회사원이에요.', "I'm an office worker.", 'e1'),
        ex('After a vowel, use the shorter form.', 'e2', null, 'After a vowel, use 예요: 간호사예요.'),
        ko('마리아 씨는 간호사예요.', 'Maria is a nurse.', 'e2'),
        ex('To ask a question, raise your voice at the end and write a question mark.', 'e3'),
        ko('다니엘 씨는 미국 사람이에요?', 'Is Daniel American?', 'e3'),
        ko('네, 저는 요리사예요.', "Yes, I'm a cook.", 'e4'),
        ex('In speech, the vowel form usually sounds just like the end of the long form.', 'pat', 600, '예요 is usually pronounced like [에요].'),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 3 · N 씨 · N 님', pattern: 'N 씨 · N 님', meaning: 'Mr./Ms. N; polite title for people and positions',
        rows: [
          { k: 'e1', t: '마리아 씨, 안녕하세요?', p: 'Maria ssi, annyeonghaseyo?', m: 'Hello, Maria.' },
          { k: 'e2', t: '이민호 씨는 기자예요.', p: 'Iminho ssineun gijayeyo.', m: 'Lee Minho is a journalist.' },
          { k: 'e3', t: '박 선생님, 반가워요.', p: 'Bak seonsaengnim, bangawoyo.', m: 'Nice to meet you, Ms. Park.' },
          { k: 'e4', t: '사장님은 요리사예요.', p: 'Sajangnimeun yorisayeyo.', m: 'The owner is a chef.' },
        ],
      }),
      segs: [
        ex("Add this word after someone's full name or given name. It is polite, like Mr. or Ms.", 'pat', null, "Add 씨 after someone's full name or given name: 마리아 씨, 민수 씨."),
        ko('마리아 씨, 안녕하세요?', 'Hello, Maria.', 'e1'),
        ko('이민호 씨는 기자예요.', 'Lee Minho is a journalist.', 'e2'),
        ex('The second word is more respectful. It goes on titles, like teacher or company owner.', 'e3', null, '님 is more respectful. It goes on titles: 선생님 (teacher), 사장님 (owner).'),
        ko('박 선생님, 반가워요.', 'Nice to meet you, Ms. Park.', 'e3'),
        ko('사장님은 요리사예요.', 'The owner is a chef.', 'e4'),
        ex('Remember: never use the first word with your own name.', 'pat', 600, 'Remember: never use 씨 with your own name.'),
      ],
    },
    wordSlide('Words 1', W1, 1, "Now let's learn the words for this unit. Listen and repeat."),
    wordSlide('Words 2', W2, 11, 'Here are ten more words.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<span class="zh">×저은 · ×선생님는</span>', good: 'Look only at the 받침 → <span class="zh">저는 · 선생님은</span>' },
        { k: 'm2', bad: '<span class="zh">×학생예요 · ×간호사이에요</span>', good: 'Consonant → 이에요, vowel → 예요 → <span class="zh">학생이에요 · 간호사예요</span>' },
        { k: 'm3', bad: '<span class="zh">×박지은 씨</span> (to your teacher)', good: 'Use the title with 님 → <span class="zh">박 선생님</span>' },
      ]),
      segs: [
        ex("Let's look at three common mistakes."),
        ex("First, don't choose the topic particle by sound. Look only at whether the last syllable has a consonant.", 'm1', null, 'First: don’t choose 은/는 by sound. Look only at the 받침 (final consonant).'),
        ex('Second, the same rule works for the ending that means is. Check the last consonant.', 'm2', null, 'Second: check the 받침 for 이에요/예요 too: 학생이에요, 간호사예요.'),
        ex('Third, do not use the polite name word for your teacher. Use the teacher title instead.', 'm3', 600, 'Third: to your teacher, say 박 선생님, not 박지은 씨.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · The first day of class', D.slice(0, 4)),
      segs: [
        ex("Now let's listen to the dialogue. It is the first day of class at a Korean language school in Seoul."),
        ex('The teacher is Park Jieun. Maria is from Brazil.'),
        line(D[0]), line(D[1]),
        ex('The teacher uses the polite name word to call Maria.', 'd3', null, 'The teacher calls Maria “마리아 씨”.'),
        line(D[2]), line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Jobs', D.slice(4, 8)),
      segs: [
        ex('Next, the teacher asks about jobs. Then Tuya from Mongolia introduces herself.'),
        line(D[4]), line(D[5]), line(D[6]), line(D[7]),
        ex('This is a question. The voice goes up at the end.', 'd8', 600),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · Nice to meet you', D.slice(8)),
      segs: [
        line(D[8]), line(D[9]), line(D[10], 700),
      ],
    },
    {
      html: readSlide('Reading 1 / 2', RD.slice(0, 2)),
      segs: [
        ex("Now let's read: Our classmates. Follow the text with your eyes.", 'rd'),
        ko(RD[0][0], null, 'rd', 600),
        ko(RD[1][0], null, 'rd', 600),
      ],
    },
    {
      html: readSlide('Reading 2 / 2', RD.slice(2)),
      segs: [
        ko(RD[2][0], null, 'rd', 600),
        ko(RD[3][0], null, 'rd', 600),
        ex('Each person says their name, their country and their job. You can do it, too.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'Choose the best word for the blank.<br><span class="zh">저(　) 학생이에요.</span>', opts: ['은', '는', '이에요', '씨'], a: 1,
      ask: [ex("Quiz time! Question one. Choose the best word for the blank.")],
      pause: pause(),
      ans: [ex('The answer is number two. The word for I ends in a vowel, so we use the vowel form.', null, null, 'Answer: ② 는. 저 ends in a vowel, so it is 저는.'), ko('저는 학생이에요.', "I'm a student.", null, 700)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Choose the correct sentence.', opts: ['저는 회사원예요.', '저은 회사원이에요.', '저 씨는 회사원이에요.', '저는 회사원이에요.'], a: 3, small: true,
      ask: [ex('Question two. Choose the correct sentence.')],
      pause: pause(),
      ans: [ex('The answer is number four. Office worker ends in a consonant, and you never use the polite name word for yourself.', null, null, 'Answer: ④. 회사원 ends in ㄴ → 이에요, 저 → 저는. Never 씨 after 저.'), ko('저는 회사원이에요.', "I'm an office worker.", null, 700)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'Which sentence uses <span class="zh">씨</span> correctly?', opts: ['안녕하세요? 저는 마리아 씨예요.', '마리아 씨, 안녕하세요?', '박 선생님 씨, 반가워요.', '씨 투야, 반가워요.'], a: 1, small: true,
      ask: [ex('Last question. Which sentence uses the polite name word correctly?')],
      pause: pause(),
      ans: [ex("The answer is number two. It goes after another person's name, never for yourself, and never in front of a name.", null, null, "Answer: ② 마리아 씨. 씨 goes after another person's name only."), ko('마리아 씨, 안녕하세요?', 'Hello, Maria.', null, 700)],
    }),
    {
      html: L.summary('Summary', [
        'Topic <b>N은/는</b> · consonant → 은, vowel → 는 · <span class="zh">저는, 선생님은</span>',
        '“is” <b>N이에요/예요</b> · <span class="zh">학생이에요, 간호사예요</span> · ? = question',
        '<b>씨</b> after other people’s names · <span class="zh">마리아 씨</span>',
        '<b>님</b> on titles · <span class="zh">선생님, 사장님</span>',
      ], 'Next time · Unit 2 <b>「이게 뭐예요?」</b> What’s This?'),
      segs: [
        ex("Let's review today's lesson."),
        ex('The topic particle has two forms. One after a consonant, one after a vowel.', 's1', null, 'The topic particle: 은 after a consonant, 는 after a vowel.'),
        ex('The ending for is also has two forms. Raise your voice to ask a question.', 's2', null, '“Is”: 이에요 after a consonant, 예요 after a vowel. Raise your voice to ask.'),
        ex("Use the polite name word after other people's names, never your own.", 's3', null, "Use 씨 after other people's names, never your own."),
        ex('Use the more respectful word on titles, like teacher.', 's4', null, 'Use 님 on titles, like 선생님.'),
        ex("Next time is Unit 2: What's This? Please try the exercises for Unit 1 in the textbook.", 'nx'),
        ex('Great work today.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
