// Polyglot Korean TOPIK 1 Unit 5 「전화번호가 몇 번이에요?」 lecture script (books/ko/TOPIK1/u05.json)
// Numbers in the spoken Korean (say s) are written in Hangul so the voice reads them the Sino-Korean way, digit by digit for phone numbers;
// captions keep the textbook's digits.
const L = require('./lib');
const { ex, say } = L.voice('en', 'ko');

const V = [
  ['전화번호', 'jeonhwabeonho', 'phone number'], ['휴대폰', 'hyudaepon', 'mobile phone'], ['전화', 'jeonhwa', 'telephone, phone call'],
  ['번호', 'beonho', 'number'], ['문자', 'munja', 'text message'], ['주소', 'juso', 'address'], ['집', 'jip', 'house, home'],
  ['방', 'bang', 'room'], ['기숙사', 'gisuksa', 'dormitory'], ['관리실', 'gwallisil', 'management office'],
  ['숫자', 'sutja', 'number, digit'], ['공', 'gong', 'zero (in phone numbers)'], ['명함', 'myeongham', 'business card'],
  ['모임', 'moim', 'meeting, gathering'], ['한국어', 'hangugeo', 'Korean (language)'], ['영어', 'yeongeo', 'English (language)'],
  ['외국인', 'oegugin', 'foreigner'], ['이메일', 'imeil', 'email'], ['메모', 'memo', 'memo, note'], ['아파트', 'apateu', 'apartment (building)'],
];
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

// [k, speaker, text, romanization, English, spoken form (Hangul numbers) if different]
const D = [
  ['d1', '도윤', '엠마 씨, 전화번호가 몇 번이에요?', 'Emma ssi, jeonhwabeonhoga myeot beonieyo?', 'Emma, what\'s your phone number?'],
  ['d2', '엠마', '제 휴대폰 번호요? 010-4827-3561이에요.', 'Je hyudaepon beonhoyo? Gongilgong-saparichil-samoyugirieyo.', 'My mobile number? It\'s 010-4827-3561.', '제 휴대폰 번호요? 공일공, 사팔이칠, 삼오육일이에요.'],
  ['d3', '도윤', '공일공, 사팔이칠, 삼오육일이에요?', 'Gongilgong, saparichil, samoyugirieyo?', 'Zero-one-zero, four-eight-two-seven, three-five-six-one?'],
  ['d4', '엠마', '네, 맞아요.', 'Ne, majayo.', 'Yes, that\'s right.'],
  ['d5', '라훌', '도윤 씨, 저는 지금 휴대폰이 없어요. 휴대폰이 집에 있어요.', 'Doyun ssi, jeoneun jigeum hyudaeponi eopseoyo. Hyudaeponi jibe isseoyo.', 'Doyun, I don\'t have my phone with me. It\'s at home.'],
  ['d6', '도윤', '아, 그래요? 이메일 주소 있어요?', 'A, geuraeyo? Imeil juso isseoyo?', 'Oh, really? Do you have an email address?'],
  ['d7', '라훌', '네, 있어요. 여기 제 명함이에요.', 'Ne, isseoyo. Yeogi je myeonghamieyo.', 'Yes, I do. Here\'s my business card.'],
  ['d8', '도윤', '고마워요. 라훌 씨 사무실은 몇 층이에요?', 'Gomawoyo. Rahul ssi samusireun myeot cheungieyo?', 'Thanks. Which floor is your office on, Rahul?'],
  ['d9', '라훌', '9층이에요. 905호예요.', 'Gucheungieyo. Gubaego-hoyeyo.', 'The 9th floor. Room 905.', '구층이에요. 구백오호예요.'],
  ['d10', '도윤', '어? 제 사무실도 그 건물에 있어요! 6층이에요.', 'Eo? Je samusildo geu geonmure isseoyo! Yukcheungieyo.', 'Huh? My office is in that building too! On the 6th floor.', '어? 제 사무실도 그 건물에 있어요! 육층이에요.'],
  ['d11', '엠마', '와, 정말요?', 'Wa, jeongmaryo?', 'Wow, really?'],
].map(([k, s, t, p, m, sp]) => ({ k, s, t, p, m, sp }));
const line = (d, p = 500) => say(d.sp || d.t, `${d.t} — ${d.m}`, d.k, p, true);

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 5 「전화번호가 몇 번이에요?」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 5', title: 'What\'s Your Phone Number?', big: '전화번호가 몇 번이에요?', sub: 'What\'s your phone number?' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('This is TOPIK level one, unit five: What\'s your phone number?'),
        say('전화번호가 몇 번이에요?', '전화번호가 몇 번이에요? — What\'s your phone number?', 'big', 700, true),
      ],
    },
    {
      html: L.goals('Today\'s goals', [
        'Count with Sino-Korean numbers <span class="zh">일·이·삼 …</span>',
        'Say phone numbers, floors and room numbers',
        'Ask for a number with <span class="zh">몇 번 · 몇 층 · 몇 호</span>',
      ]),
      segs: [
        ex('Today\'s goal is to say phone numbers, floors and room numbers with Sino-Korean numbers.'),
        ex('First, we learn the Sino-Korean numbers.', 'g1'),
        ex('Second, we use them for phone numbers, floors and rooms.', 'g2'),
        ex('Third, we ask: what number, which floor, which room?', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · Sino-Korean numbers', pattern: '일·이·삼·사·오·육·칠·팔·구·십', meaning: '1 – 10',
        rows: [
          { k: 'e1', t: '십일 11 · 이십 20 · 이십오 25', m: '10 + 1 · 2 × 10 · 2 × 10 + 5' },
          { k: 'e2', t: '백 100 · 삼백사 304', m: '100 · 3 × 100 + 4' },
          { k: 'e3', t: '십육 [심뉵] 16', m: 'Watch the pronunciation of 16' },
        ],
        note: 'Used for phone numbers, floors, room numbers, money, dates and minutes',
      }),
      segs: [
        ex('Korean has two sets of numbers. Today we learn the Sino-Korean set.', 'pat'),
        ex('Listen to one to ten.', 'pat'),
        say('일, 이, 삼, 사, 오, 육, 칠, 팔, 구, 십', '일 1 · 이 2 · 삼 3 · 사 4 · 오 5 · 육 6 · 칠 7 · 팔 8 · 구 9 · 십 10', 'pat', 600, true),
        ex('Bigger numbers are built from these. Eleven is ten and one. Twenty is two tens.', 'e1'),
        say('십일, 이십, 이십오', '십일 11 · 이십 20 · 이십오 25', 'e1', 500, true),
        ex('One hundred has its own word. Three hundred and four is three, hundred, four.', 'e2'),
        say('백, 삼백사', '백 100 · 삼백사 304', 'e2', 500, true),
        ex('Watch the pronunciation of sixteen. It sounds different from the spelling.', 'e3'),
        say('십육', '십육 [심뉵] — 16', 'e3', 500, true),
        ex('We use this set for phone numbers, floors, room numbers, money, dates and minutes.', 'note', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · Examples', pattern: '일·이·삼 …', meaning: 'Sino-Korean numbers',
        rows: [
          { k: 'e1', t: '제 전화번호는 010-1234-5678이에요.', p: 'Je jeonhwabeonhoneun gongilgong-irisamsa-oyukchilparieyo.', m: 'My phone number is 010-1234-5678.' },
          { k: 'e2', t: '사무실은 5층이에요.', p: 'Samusireun ocheungieyo.', m: 'The office is on the 5th floor.' },
          { k: 'e3', t: '기숙사 방은 12호예요.', p: 'Gisuksa bangeun sibihoyeyo.', m: 'My dorm room is number 12.' },
          { k: 'e4', t: '우리 집은 304호예요.', p: 'Uri jibeun sambaeksa-hoyeyo.', m: 'Our apartment is number 304.' },
        ],
      }),
      segs: [
        ex('In phone numbers, zero has a special name, and each digit is read separately.', 'e1', null, 'Phone numbers: 0 = 공, read each digit separately.'),
        ex('The hyphen can be read too, as a short sound.', 'e1', null, 'The hyphen can be read as 에: 010-1234 → 공일공(에) 일이삼사'),
        say('제 전화번호는 공일공, 일이삼사, 오육칠팔이에요.', '제 전화번호는 010-1234-5678이에요. — My phone number is 010-1234-5678.', 'e1', 500, true),
        ex('Floors use a number and the counter for floor.', 'e2', null, 'Floor: number + 층'),
        say('사무실은 오층이에요.', '사무실은 5층이에요. — The office is on the 5th floor.', 'e2', 500, true),
        ex('Room numbers use a number and the counter for room.', 'e3', null, 'Room number: number + 호'),
        say('기숙사 방은 십이호예요.', '기숙사 방은 12호예요. — My dorm room is number 12.', 'e3', 500, true),
        say('우리 집은 삼백사호예요.', '우리 집은 304호예요. — Our apartment is number 304.', 'e4', 500, true),
        ex('Do not use the native Korean numbers here. We learn those in unit six.', 'pat', 600, 'Not native numbers (하나, 둘 — Unit 6): ×스물다섯 층 for the 25th floor.'),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 2 · 몇 + 번·층·호', pattern: '몇 번 · 몇 층 · 몇 호', meaning: 'what number? which floor? which room?',
        rows: [
          { k: 'e1', t: 'A: 전화번호가 몇 번이에요? B: 010-2345-6789예요.', p: 'A: Jeonhwabeonhoga myeot beonieyo? B: Gongilgong-isamsao-yukchilpalguyeyo.', m: 'A: What\'s your phone number? B: It\'s 010-2345-6789.' },
          { k: 'e2', t: 'A: 화장실이 몇 층에 있어요? B: 3층에 있어요.', p: 'A: Hwajangsiri myeot cheunge isseoyo? B: Samcheunge isseoyo.', m: 'A: Which floor is the restroom on? B: It\'s on the 3rd floor.' },
          { k: 'e3', t: 'A: 방이 몇 호예요? B: 207호예요.', p: 'A: Bangi myeot hoyeyo? B: Ibaekchil-hoyeyo.', m: 'A: What\'s your room number? B: It\'s 207.' },
          { k: 'e4', t: 'A: 마리아 씨는 몇 번이에요? B: 23번이에요.', p: 'A: Maria ssineun myeot beonieyo? B: Isipsam-beonieyo.', m: 'A: What number are you, Maria? B: I\'m number 23.' },
        ],
      }),
      segs: [
        ex('This question word asks for a number. It is always followed by a counter.', 'pat', null, '몇 asks for a number, and is always followed by a counter.'),
        say('몇 번, 몇 층, 몇 호', '몇 번 what number · 몇 층 which floor · 몇 호 which room', 'pat', 500, true),
        ex('Answer with a Sino-Korean number and the same counter.', 'pat'),
        say('전화번호가 몇 번이에요? 공일공, 이삼사오, 육칠팔구예요.', '전화번호가 몇 번이에요? — 010-2345-6789예요.', 'e1', 500, true),
        say('화장실이 몇 층에 있어요? 삼층에 있어요.', '화장실이 몇 층에 있어요? — 3층에 있어요.', 'e2', 500, true),
        say('방이 몇 호예요? 이백칠호예요.', '방이 몇 호예요? — 207호예요.', 'e3', 500, true),
        say('마리아 씨는 몇 번이에요? 이십삼번이에요.', '마리아 씨는 몇 번이에요? — 23번이에요.', 'e4', 500, true),
        ex('In writing, put a space after the question word. But a number in digits is written together with its counter.', 'pat', 600, 'Spacing: 몇 층 (with a space) · 5층 (digits, no space)'),
      ],
    },
    wordSlide('Words 1', V.slice(0, 10), 1, 'Now let\'s learn the words for this unit. Listen and repeat out loud.'),
    wordSlide('Words 2', V.slice(10), 11, 'Here are the other ten.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<u>스물다섯</u> 층', good: 'Floors use Sino-Korean numbers → <span class="zh">이십오 층 (25층)</span>' },
        { k: 'm2', bad: '<u>뭐</u> 층? <u>어디</u> 호?', good: 'If the answer is a number, ask with 몇 → <span class="zh">몇 층? 몇 호?</span>' },
        { k: 'm3', bad: '<u>몇층</u> · <u>5 층</u>', good: '몇 + counter takes a space; digits + counter do not → <span class="zh">몇 층 · 5층</span>' },
      ]),
      segs: [
        ex('Let\'s look at three common mistakes.'),
        ex('First, do not use the native Korean numbers for floors. The twenty-fifth floor uses the Sino-Korean number.', 'm1', null, 'First: not ×스물다섯 층, but 이십오 층.'),
        ex('Second, when the answer is a number, do not ask with "what" or "where". Use the number question word.', 'm2', null, 'Second: not ×뭐 층 or ×어디 호, but 몇 층, 몇 호.'),
        ex('Third, spacing. Put a space after the number question word, but write digits together with the counter.', 'm3', 600, 'Third: write 몇 층 with a space, but 5층 together.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · Swapping numbers', D.slice(0, 4)),
      segs: [
        ex('Now let\'s listen to the dialogue. It is a language-exchange meetup at a café in Hongdae, Seoul.'),
        ex('Lee Doyun, Emma from Australia and Rahul from India swap contact details.'),
        line(D[0]),
        ex('He asks for her phone number with the number question word and the counter for number.', 'd1'),
        line(D[1]), line(D[2]),
        ex('He checks the number by reading it back, digit by digit.', 'd3'),
        line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · A business card', D.slice(4, 8)),
      segs: [
        line(D[4]),
        ex('Rahul does not have his phone with him. It is at home.', 'd5'),
        line(D[5]), line(D[6]), line(D[7]),
        ex('Now he asks which floor, with the counter for floor.', 'd8'),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · The same building', D.slice(8)),
      segs: [
        line(D[8]),
        ex('Ninth floor, room nine hundred and five.', 'd9'),
        line(D[9]), line(D[10], 700),
      ],
    },
    {
      html: L.reading('Reading 1', '새봄 기숙사 안내',
        '기숙사 관리실은 1층 101호예요. 관리실 전화번호는 042-123-4567이에요.<br>2층하고 3층은 여학생 방이에요. 4층하고 5층은 남학생 방이에요.',
        'The dormitory management office is in room 101 on the 1st floor. Its phone number is 042-123-4567.<br>The 2nd and 3rd floors are for female students. The 4th and 5th floors are for male students.'),
      segs: [
        ex('Now a reading: a notice for a dormitory. Follow the text with your eyes.', 'rd'),
        say('기숙사 관리실은 일층 백일호예요. 관리실 전화번호는 공사이, 일이삼, 사오육칠이에요.', '기숙사 관리실은 1층 101호예요. …', 'rd', 400, true),
        say('이층하고 삼층은 여학생 방이에요. 사층하고 오층은 남학생 방이에요.', '2층하고 3층은 여학생 방이에요. …', 'rd', 500, true),
        ex('Read the meaning below.', 'rdm', 600),
      ],
    },
    {
      html: L.reading('Reading 2', '새봄 기숙사 안내',
        '방 번호는 층 숫자하고 방 숫자예요. 305호는 3층 5번 방이에요.<br>휴게실은 3층 310호예요. 휴게실에 텔레비전하고 정수기가 있어요.<br>세탁실은 1층에 있어요. 관리실 옆에 있어요.',
        'A room number is the floor number plus the room\'s own number. Room 305 is room 5 on the 3rd floor.<br>The lounge is room 310 on the 3rd floor. It has a TV and a water purifier.<br>The laundry room is on the 1st floor, next to the management office.'),
      segs: [
        say('방 번호는 층 숫자하고 방 숫자예요. 삼백오호는 삼층 오번 방이에요.', '방 번호는 층 숫자하고 방 숫자예요. …', 'rd', 400, true),
        say('휴게실은 삼층 삼백십호예요. 휴게실에 텔레비전하고 정수기가 있어요.', '휴게실은 3층 310호예요. …', 'rd', 400, true),
        say('세탁실은 일층에 있어요. 관리실 옆에 있어요.', '세탁실은 1층에 있어요. …', 'rd', 500, true),
        ex('So a room number tells you the floor, too.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'How do you read the number? 사무실은 25층이에요.', opts: ['스물다섯 층', '이오 층', '이십오 층', '이십다섯 층'], a: 2,
      ask: [ex('Quiz time. Question one. How do you read the number?')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. Floors use Sino-Korean numbers.', null, null, 'Answer: ③ 이십오 층. Floors use Sino-Korean numbers.'), say('사무실은 이십오층이에요.', '사무실은 25층이에요. — The office is on the 25th floor.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Choose the best word for the blank. A: 방이 (　) 호예요? B: 307호예요.', opts: ['몇', '뭐', '어디', '누구'], a: 0,
      ask: [ex('Question two. Choose the best word for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number one. The answer is a number, so the question uses the number question word.', null, null, 'Answer: ① 몇. 뭐, 어디 and 누구 cannot be followed by a counter like 호.'), say('방이 몇 호예요? 삼백칠호예요.', '방이 몇 호예요? — 307호예요.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'How do you read this phone number? 010-3958-2746', small: true,
      opts: ['공일공-삼구오팔-이칠사칠', '공일공-삼구오팔-이칠육사', '공십-삼구오팔-이칠사육', '공일공-삼구오팔-이칠사육'], a: 3,
      ask: [ex('Last question. How do you read this phone number?')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number four. Read digit by digit, with Sino-Korean numbers, and zero is its special name.', null, null, 'Answer: ④. Digit by digit, Sino-Korean numbers, 0 = 공.'), say('공일공, 삼구오팔, 이칠사육', '공일공-삼구오팔-이칠사육 — 010-3958-2746', null, 700, true)],
    }),
    {
      html: L.summary('Summary', [
        'Sino-Korean numbers <b>일 이 삼 사 오 육 칠 팔 구 십</b> · <span class="zh">이십오 25, 삼백사 304</span>',
        'Phone numbers: digit by digit, 0 = <b>공</b> · <span class="zh">공일공</span>',
        'Floor <b>층</b> · room <b>호</b> · number <b>번</b> · <span class="zh">5층, 304호, 23번</span>',
        'Ask with <b>몇 + counter</b> · <span class="zh">몇 번? 몇 층? 몇 호?</span>',
      ], 'Next time · Unit 6 <b>「사과 세 개 주세요」</b>'),
      segs: [
        ex('Let\'s review what we learned today.'),
        ex('The Sino-Korean numbers go from one to ten, and bigger numbers are built from them.', 's1'),
        ex('In phone numbers, read each digit separately. Zero has its special name.', 's2'),
        ex('Use the counters for floor, room and number.', 's3'),
        ex('To ask for a number, use the number question word and a counter.', 's4'),
        ex('Next time is unit six: Three apples, please.', 'nx'),
        ex('Please also try the exercises for unit five in the book.', 'nx'),
        ex('Great work today. See you next time.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
