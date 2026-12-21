// Polyglot Korean TOPIK 1 Unit 10 「처음 뵙겠습니다」 lecture script (books/ko/TOPIK1/u10.json)
// The one number written in digits (5층 in the reading) is spoken in Hangul (오층); captions keep the textbook's digits.
const L = require('./lib');
const { ex, say } = L.voice('en', 'ko');

const V = [
  ['회사', 'hoesa', 'company'], ['직원', 'jigwon', 'employee, staff member'], ['신입 사원', 'sinip sawon', 'new employee'],
  ['사장님', 'sajangnim', 'company president, owner'], ['부장님', 'bujangnim', 'department head'], ['팀장님', 'timjangnim', 'team leader'],
  ['팀', 'tim', 'team'], ['회의', 'hoeui', 'meeting'], ['회의실', 'hoeuisil', 'meeting room'], ['출근하다', 'chulgeunhada', 'to go to work, to start work'],
  ['퇴근하다', 'toegeunhada', 'to leave work'], ['일', 'il', 'work, job, task'], ['컴퓨터', 'keompyuteo', 'computer'], ['인사', 'insa', 'greeting'],
  ['처음', 'cheoeum', 'the first time; at first'], ['소개하다', 'sogaehada', 'to introduce'], ['환영하다', 'hwanyeonghada', 'to welcome'],
  ['부탁하다', 'butakhada', 'to ask (a favor)'], ['여러분', 'yeoreobun', 'everyone (when addressing a group)'], ['질문', 'jilmun', 'question'],
];
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

const D = [
  ['d1', '정 팀장', '여러분, 환영합니다. 저는 개발팀 팀장 정혜원입니다.', 'Yeoreobun, hwanyeonghamnida. Jeoneun gaebaltim timjang Jeonghyewonimnida.', 'Welcome, everyone. I\'m Jeong Hyewon, leader of the development team.'],
  ['d2', '하준', '안녕하십니까? 저는 김하준이라고 합니다. 잘 부탁드립니다.', 'Annyeonghasimnikka? Jeoneun Gimhajunirago hamnida. Jal butakdeurimnida.', 'How do you do? My name is Kim Hajun. I look forward to working with you.'],
  ['d3', '마크', '처음 뵙겠습니다. 저는 마크 산토스라고 합니다. 필리핀 사람입니다.', 'Cheoeum boepgetseumnida. Jeoneun Makeu Santoseurago hamnida. Pillipin saramimnida.', 'Nice to meet you. I\'m Mark Santos. I\'m from the Philippines.'],
  ['d4', '정 팀장', '반갑습니다. 마크 씨는 한국어를 아주 잘합니다!', 'Bangapseumnida. Makeu ssineun hangugeoreul aju jalhamnida!', 'Pleased to meet you. Mark, your Korean is excellent!'],
  ['d5', '마크', '감사합니다. 저는 매일 한국어를 공부합니다.', 'Gamsahamnida. Jeoneun maeil hangugeoreul gongbuhamnida.', 'Thank you. I study Korean every day.'],
  ['d6', '정 팀장', '우리 팀은 매일 아침 아홉 시 반에 회의를 합니다. 회의실은 칠 층에 있습니다.', 'Uri timeun maeil achim ahop si bane hoeuireul hamnida. Hoeuisireun chil cheunge itseumnida.', 'Our team has a meeting every morning at 9:30. The meeting room is on the 7th floor.'],
  ['d7', '하준', '팀장님, 몇 시에 출근합니까?', 'Timjangnim, myeot sie chulgeunhamnikka?', 'Ms. Jeong, what time do we start work?'],
  ['d8', '정 팀장', '아홉 시까지 출근합니다. 퇴근은 여섯 시입니다.', 'Ahop sikkaji chulgeunhamnida. Toegeuneun yeoseot siimnida.', 'You come in by nine. You leave at six.'],
  ['d9', '마크', '점심시간은 언제입니까?', 'Jeomsimsiganeun eonjeimnikka?', 'When is lunchtime?'],
  ['d10', '정 팀장', '열두 시부터 한 시까지입니다. 회사 식당은 삼 층에 있습니다. 질문 있습니까?', 'Yeoldu sibuteo han sikkajiimnida. Hoesa sikdangeun sam cheunge itseumnida. Jilmun itseumnikka?', 'From twelve to one. The company cafeteria is on the 3rd floor. Any questions?'],
  ['d11', '하준', '아니요, 없습니다.', 'Aniyo, eopseumnida.', 'No, none.'],
  ['d12', '정 팀장', '좋습니다. 오늘부터 우리 팀 직원입니다. 환영합니다!', 'Josseumnida. Oneulbuteo uri tim jigwonimnida. Hwanyeonghamnida!', 'Good. From today you\'re members of our team. Welcome aboard!'],
].map(([k, s, t, p, m]) => ({ k, s, t, p, m }));
const line = (d, p = 500) => say(d.t, `${d.t} — ${d.m}`, d.k, p, true);

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 10 「처음 뵙겠습니다」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 10', title: 'Nice to Meet You (Formal)', big: '처음 뵙겠습니다', sub: 'Nice to meet you.' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('This is TOPIK level one, unit ten: Nice to meet you, in the formal style.'),
        say('처음 뵙겠습니다.', '처음 뵙겠습니다. — Nice to meet you.', 'big', 700, true),
      ],
    },
    {
      html: L.goals('Today\'s goals', [
        'Make formal statements: <span class="zh">-ㅂ니다 / 습니다 · 입니다</span>',
        'Ask formal questions: <span class="zh">-ㅂ니까 / 습니까?</span>',
        'Give your name with <span class="zh">N(이)라고 합니다</span>',
      ]),
      segs: [
        ex('Today\'s goal is to speak in the formal style, at work and in official situations.'),
        ex('First, we make formal statements.', 'g1'),
        ex('Second, we ask formal questions.', 'g2'),
        ex('Third, we give our name politely, the way people do at work.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · -ㅂ니다/습니다·N입니다', pattern: '-ㅂ니다 / 습니다 · N입니다', meaning: 'formal polite statements',
        rows: [
          { k: 'e1', t: '저는 김하준입니다.', p: 'Jeoneun Gimhajunimnida.', m: 'I am Kim Hajun.' },
          { k: 'e2', t: '저는 개발팀에서 일합니다.', p: 'Jeoneun gaebaltimeseo ilhamnida.', m: 'I work in the development team.' },
          { k: 'e3', t: '회의는 열 시에 시작합니다.', p: 'Hoeuineun yeol sie sijakhamnida.', m: 'The meeting starts at ten.' },
          { k: 'e4', t: '우리 팀에는 직원이 스무 명 있습니다.', p: 'Uri timeneun jigwoni seumu myeong itseumnida.', m: 'There are twenty employees on our team.' },
        ],
      }),
      segs: [
        ex('The formal style is used in speeches, meetings, announcements and the news, and when you first meet people at work.', 'pat'),
        ex('After a stem that ends in a vowel, add the first ending.', 'pat', null, 'Vowel stem + ㅂ니다: 가다 → 갑니다 · 일하다 → 일합니다'),
        say('갑니다. 일합니다.', '갑니다 · 일합니다', 'pat', 500, true),
        ex('After a stem that ends in a consonant, add the second ending.', 'pat', null, 'Consonant stem + 습니다: 먹다 → 먹습니다 · 있다 → 있습니다'),
        say('먹습니다. 있습니다.', '먹습니다 · 있습니다', 'pat', 500, true),
        ex('A noun takes its own form.', 'e1', null, 'Noun + 입니다: 회사원입니다'),
        say('저는 김하준입니다.', '저는 김하준입니다. — I am Kim Hajun.', 'e1', 500, true),
        ex('Listen to the pronunciation. The ending sounds like "m-nida".', 'e2', null, 'Pronunciation: 합니다 [함니다] · 먹습니다 [먹씀니다]'),
        say('저는 개발팀에서 일합니다.', '저는 개발팀에서 일합니다. — I work in the development team.', 'e2', 500, true),
        say('회의는 열 시에 시작합니다.', '회의는 열 시에 시작합니다. — The meeting starts at ten.', 'e3', 500, true),
        say('우리 팀에는 직원이 스무 명 있습니다.', '우리 팀에는 직원이 스무 명 있습니다. — There are twenty employees on our team.', 'e4', 500, true),
        ex('Stems that end in the consonant L drop it.', 'pat', null, 'ㄹ stems drop ㄹ: 살다 → 삽니다'),
        say('삽니다.', '살다 → 삽니다', 'pat', 500, true),
        ex('And in a formal speech, do not switch back and forth with the polite style you already know.', 'pat', 600, 'In a formal speech, don\'t switch back and forth with the 해요 style.'),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 2 · -ㅂ니까/습니까?', pattern: '-ㅂ니까? / 습니까? · N입니까?', meaning: 'formal polite questions',
        rows: [
          { k: 'e1', t: '질문 있습니까?', p: 'Jilmun itseumnikka?', m: 'Are there any questions?' },
          { k: 'e2', t: '회의실은 몇 층입니까?', p: 'Hoeuisireun myeot cheungimnikka?', m: 'Which floor is the meeting room on?' },
          { k: 'e3', t: 'A: 몇 시에 출근합니까? B: 아홉 시에 출근합니다.', p: 'A: Myeot sie chulgeunhamnikka? B: Ahop sie chulgeunhamnida.', m: 'A: What time do you start work? B: I start at nine.' },
          { k: 'e4', t: '점심은 어디에서 먹습니까?', p: 'Jeomsimeun eodieseo meokseumnikka?', m: 'Where do you have lunch?' },
        ],
      }),
      segs: [
        ex('Formal questions have their own ending. The rule is the same: one form after a vowel, one after a consonant.', 'pat', null, 'Vowel stem + ㅂ니까? · consonant stem + 습니까?'),
        say('갑니까? 출근합니까? 먹습니까? 있습니까?', '갑니까? · 출근합니까? · 먹습니까? · 있습니까?', 'pat', 500, true),
        say('질문 있습니까?', '질문 있습니까? — Are there any questions?', 'e1', 500, true),
        ex('A noun takes its own question form.', 'e2', null, 'Noun + 입니까?: 몇 층입니까?'),
        say('회의실은 몇 층입니까?', '회의실은 몇 층입니까? — Which floor is the meeting room on?', 'e2', 500, true),
        ex('Unlike the polite style, you cannot make a question just by raising your voice.', 'pat', null, 'Not 합니다 with a rising voice: a formal question needs its own ending, 합니까?'),
        ex('Answer in the same formal style.', 'e3', null, 'Answer in the same style: 네, 있습니다 / 아니요, 없습니다'),
        say('몇 시에 출근합니까? 아홉 시에 출근합니다.', '몇 시에 출근합니까? — 아홉 시에 출근합니다.', 'e3', 500, true),
        say('점심은 어디에서 먹습니까?', '점심은 어디에서 먹습니까? — Where do you have lunch?', 'e4', 600, true),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 3 · N(이)라고 하다', pattern: '저는 N(이)라고 합니다', meaning: 'to be called N · I\'m N (polite self-introduction)',
        rows: [
          { k: 'e1', t: '처음 뵙겠습니다. 저는 응우옌 반 남이라고 합니다.', p: 'Cheoeum boepgetseumnida. Jeoneun Eunguyen Ban Namirago hamnida.', m: 'How do you do? My name is Nguyen Van Nam.' },
          { k: 'e2', t: '안녕하십니까? 이수진이라고 합니다. 잘 부탁드립니다.', p: 'Annyeonghasimnikka? Isujinirago hamnida. Jal butakdeurimnida.', m: 'Good morning. I\'m Lee Sujin. I look forward to working with you.' },
          { k: 'e3', t: '이 사람은 마크라고 해요.', p: 'I sarameun Makeurago haeyo.', m: 'This person is called Mark.' },
          { k: 'e4', t: '이 음식은 비빔밥이라고 해요.', p: 'I eumsigeun bibimbabirago haeyo.', m: 'This dish is called bibimbap.' },
        ],
      }),
      segs: [
        ex('This is a polite way to give your name. It is common at work and in formal introductions.', 'pat'),
        ex('After a name that ends in a consonant, use the longer form. After a vowel, use the shorter one.', 'pat', null, 'Consonant: 김하준이라고 · Vowel: 마크라고'),
        say('처음 뵙겠습니다. 저는 응우옌 반 남이라고 합니다.', '처음 뵙겠습니다. 저는 응우옌 반 남이라고 합니다. — My name is Nguyen Van Nam.', 'e1', 500, true),
        say('안녕하십니까? 이수진이라고 합니다. 잘 부탁드립니다.', '안녕하십니까? 이수진이라고 합니다. 잘 부탁드립니다.', 'e2', 500, true),
        ex('The same pattern also tells what someone or something is called.', 'e3'),
        say('이 사람은 마크라고 해요.', '이 사람은 마크라고 해요. — This person is called Mark.', 'e3', 500, true),
        say('이 음식은 비빔밥이라고 해요.', '이 음식은 비빔밥이라고 해요. — This dish is called bibimbap.', 'e4', 500, true),
        ex('The noun form you learned first is also formal and correct. But this pattern sounds a little softer and more modest.', 'pat', 600, '저는 N입니다 is also correct · N(이)라고 합니다 sounds softer and more modest.'),
      ],
    },
    wordSlide('Words 1', V.slice(0, 10), 1, 'Now let\'s learn the words for this unit. Listen and repeat out loud.'),
    wordSlide('Words 2', V.slice(10), 11, 'Here are the other ten.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<u>먹ㅂ니다</u> · <u>갑습니다</u>', good: 'Consonant stem + 습니다, vowel stem + ㅂ니다 → <span class="zh">먹습니다 · 갑니다</span>' },
        { k: 'm2', bad: '<u>있ㅂ니까</u>? · <u>합습니까</u>?', good: 'Questions follow the same rule → <span class="zh">있습니까? · 합니까?</span>' },
        { k: 'm3', bad: '저는 <u>김하준라고</u> 합니다.', good: 'After a consonant, don\'t forget 이 → <span class="zh">김하준이라고 합니다.</span>' },
      ]),
      segs: [
        ex('Let\'s look at three common mistakes.'),
        ex('First, check the last letter of the stem. A consonant takes the second ending, a vowel the first.', 'm1', null, 'First: not ×먹ㅂ니다 or ×갑습니다, but 먹습니다 and 갑니다.'),
        ex('Second, the questions follow the same rule. These are common spelling mistakes.', 'm2', null, 'Second: not ×있ㅂ니까 or ×합습니까, but 있습니까 and 합니까.'),
        ex('Third, with a name that ends in a consonant, do not forget the extra vowel sound.', 'm3', 600, 'Third: not ×김하준라고, but 김하준이라고 합니다.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · Welcome', D.slice(0, 4)),
      segs: [
        ex('Now the dialogue: a new-employee orientation at an IT company in Pangyo.'),
        ex('Team leader Jeong Hyewon welcomes two new developers, Kim Hajun from Busan and Mark Santos from the Philippines.'),
        line(D[0]),
        line(D[1]),
        ex('Hajun gives his name with the polite pattern. The name ends in a consonant.', 'd2'),
        line(D[2]),
        ex('Santos ends in a vowel in Korean, so Mark uses the shorter form.', 'd3'),
        line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Work hours', D.slice(4, 8)),
      segs: [
        line(D[4]), line(D[5]),
        ex('The meeting is at nine thirty, on the seventh floor.', 'd6'),
        line(D[6]),
        ex('Hajun asks with the formal question ending.', 'd7'),
        line(D[7], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · Lunchtime', D.slice(8)),
      segs: [
        line(D[8]), line(D[9]),
        ex('A formal question, and the answer comes in the same style.', 'd10'),
        line(D[10]), line(D[11], 700),
      ],
    },
    {
      html: L.reading('Reading 1', '새 직원을 환영합니다',
        '안녕하십니까? 우리 회사에 새 직원이 세 명 있습니다.<br>김하준 씨는 개발팀에서 일합니다. 하준 씨는 부산 사람입니다. 주말에 산에 갑니다.<br>마크 산토스 씨도 개발팀 직원입니다. 마크 씨는 필리핀 사람입니다. 한국어를 아주 잘합니다.',
        'Hello, everyone. Three new employees have joined our company.<br>Kim Hajun works in the development team. He is from Busan. On weekends he goes to the mountains.<br>Mark Santos is also in the development team. He is from the Philippines, and his Korean is excellent.'),
      segs: [
        ex('Now a reading: a message in the company newsletter. Follow the text with your eyes.', 'rd'),
        say('안녕하십니까? 우리 회사에 새 직원이 세 명 있습니다. 김하준 씨는 개발팀에서 일합니다. 하준 씨는 부산 사람입니다. 주말에 산에 갑니다.', '안녕하십니까? 우리 회사에 새 직원이 세 명 있습니다. …', 'rd', 400, true),
        say('마크 산토스 씨도 개발팀 직원입니다. 마크 씨는 필리핀 사람입니다. 한국어를 아주 잘합니다.', '마크 산토스 씨도 개발팀 직원입니다. …', 'rd', 500, true),
        ex('Read the meaning below.', 'rdm', 600),
      ],
    },
    {
      html: L.reading('Reading 2', '새 직원을 환영합니다',
        '이유리 씨는 디자인팀에서 일합니다. 유리 씨의 사무실은 5층에 있습니다.<br>세 사람은 내일 사장님과 점심을 먹습니다. 여러분, 새 직원 세 명을 환영합니다!',
        'Lee Yuri works in the design team. Her office is on the 5th floor.<br>Tomorrow the three of them will have lunch with the president. Everyone, please join us in welcoming our three new colleagues!'),
      segs: [
        say('이유리 씨는 디자인팀에서 일합니다. 유리 씨의 사무실은 오층에 있습니다.', '이유리 씨는 디자인팀에서 일합니다. …', 'rd', 400, true),
        say('세 사람은 내일 사장님과 점심을 먹습니다. 여러분, 새 직원 세 명을 환영합니다!', '세 사람은 내일 사장님과 점심을 먹습니다. …', 'rd', 500, true),
        ex('Notice that every sentence ends in the formal style.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'Choose the best answer for the blank. 저는 회사에서 (　).', opts: ['일하습니다', '일함니다', '일합니다', '일해습니다'], a: 2,
      ask: [ex('Quiz time. Question one. Choose the best answer for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. The stem ends in a vowel, so it takes the first ending.', null, null, 'Answer: ③ 일합니다. 일함니다 writes the pronunciation, not the spelling.'), say('저는 회사에서 일합니다.', '저는 회사에서 일합니다. — I work at a company.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Choose the best answer for the blank. A: 질문 (　)? B: 아니요, 없습니다.', opts: ['있습니다', '있습니까', '있니까', '있읍니까'], a: 1,
      ask: [ex('Question two. Choose the best answer for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number two. A formal question ends in this form after a consonant.', null, null, 'Answer: ② 있습니까. 있습니다 is a statement, and ×있니까/×있읍니까 are wrong spellings.'), say('질문 있습니까? 아니요, 없습니다.', '질문 있습니까? — 아니요, 없습니다.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'You meet the company president for the first time. Which greeting is the most suitable?', opts: ['반가워.', '반가워요?', '반갑습니다.', '안녕!'], a: 2,
      ask: [ex('Last question. Which greeting is the most suitable?')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. With the company president at a first meeting, the formal style is best.', null, null, 'Answer: ③ 반갑습니다. 반가워 and 안녕 are casual speech, and 반가워요? is a question.'), say('반갑습니다.', '반갑습니다. — Pleased to meet you.', null, 700, true)],
    }),
    {
      html: L.summary('Summary', [
        'Formal statements <b>-ㅂ니다 / 습니다</b> · <span class="zh">갑니다, 먹습니다, 회사원입니다</span>',
        'Formal questions <b>-ㅂ니까 / 습니까?</b> · <span class="zh">있습니까? 몇 층입니까?</span>',
        'Your name: <b>N(이)라고 합니다</b> · <span class="zh">김하준이라고, 마크라고</span>',
        'Use it in meetings, speeches and first meetings at work',
      ], 'Next time · Unit 11 <b>「주말에 뭐 했어요?」</b>'),
      segs: [
        ex('Let\'s review what we learned today.'),
        ex('Formal statements: one ending after a vowel, another after a consonant.', 's1'),
        ex('Formal questions have their own ending. Do not just raise your voice.', 's2'),
        ex('To give your name politely, use this pattern. Check the last letter of the name.', 's3'),
        ex('Use the formal style in meetings, speeches and when you first meet people at work.', 's4'),
        ex('Next time is unit eleven: What did you do on the weekend?', 'nx'),
        ex('Please also try the exercises for unit ten in the book.', 'nx'),
        ex('Great work today. See you next time.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
