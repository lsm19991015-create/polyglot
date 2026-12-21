// Polyglot Korean TOPIK 1 Unit 9 「생일이 언제예요?」 lecture script (books/ko/TOPIK1/u09.json)
// Dates in the spoken Korean (say s) are written in Hangul so the voice reads them as the book means:
// Sino-Korean months and days (6월 = 유월, 10월 = 시월) and native-number hours (9시 = 아홉 시); captions keep the textbook's digits.
const L = require('./lib');
const { ex, say } = L.voice('en', 'ko');

const V = [
  ['월요일', 'woryoil', 'Monday'], ['화요일', 'hwayoil', 'Tuesday'], ['수요일', 'suyoil', 'Wednesday'], ['목요일', 'mogyoil', 'Thursday'],
  ['금요일', 'geumyoil', 'Friday'], ['토요일', 'toyoil', 'Saturday'], ['일요일', 'iryoil', 'Sunday'], ['요일', 'yoil', 'day of the week'],
  ['날짜', 'naljja', 'date'], ['생일', 'saengil', 'birthday'], ['달력', 'dallyeok', 'calendar'], ['파티', 'pati', 'party'],
  ['시험', 'siheom', 'exam, test'], ['방학', 'banghak', 'school vacation'], ['크리스마스', 'keuriseumaseu', 'Christmas'],
  ['어린이날', 'eorininal', 'Children\'s Day (May 5)'], ['한글날', 'hangeullal', 'Hangeul Day (October 9)'], ['가다', 'gada', 'to go'],
  ['오다', 'oda', 'to come'], ['축하하다', 'chukhahada', 'to congratulate'],
];
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

// [k, speaker, text, romanization, English] — the book already writes the dialogue's dates in Hangul.
const D = [
  ['d1', '닛차', '마르코 씨, 생일이 언제예요? 우리 반 생일 달력이에요.', 'Mareuko ssi, saengiri eonjeyeyo? Uri ban saengil dallyeogieyo.', 'Marco, when\'s your birthday? It\'s for our class birthday calendar.'],
  ['d2', '마르코', '제 생일은 오월 이십 일이에요.', 'Je saengireun owol isip irieyo.', 'My birthday is May 20th.'],
  ['d3', '닛차', '오월 이십 일이요? 올해는 무슨 요일이에요?', 'Owol isip iriyo? Olhaeneun museun yoirieyo?', 'May 20th? What day of the week is it this year?'],
  ['d4', '수지', '수요일이에요. 수요일에는 수업이 있어요.', 'Suyoirieyo. Suyoireneun sueobi isseoyo.', 'It\'s a Wednesday. We have class on Wednesdays.'],
  ['d5', '마르코', '그래요? 수지 씨 생일은 언제예요?', 'Geuraeyo? Suji ssi saengireun eonjeyeyo?', 'Oh yeah? When\'s your birthday, Suzy?'],
  ['d6', '수지', '저는 시월 구 일이에요. 한글날이에요!', 'Jeoneun siwol gu irieyo. Hangeullarieyo!', 'Mine\'s October 9th. It\'s Hangeul Day!'],
  ['d7', '마르코', '와, 생일이 한글날이에요? 닛차 씨는요?', 'Wa, saengiri hangeullarieyo? Nitcha ssineunyo?', 'Wow, your birthday is on Hangeul Day? What about you, Nitcha?'],
  ['d8', '닛차', '제 생일은 사월 십삼 일이에요. 그날 태국에 가요. 가족이 방콕에 있어요.', 'Je saengireun sawol sipsam irieyo. Geunal Taeguge gayo. Gajogi Bangkoge isseoyo.', 'Mine is April 13th. I\'m going to Thailand that day. My family is in Bangkok.'],
  ['d9', '수지', '와, 생일에 가족을 만나요?', 'Wa, saengire gajogeul mannayo?', 'Oh, you\'ll see your family on your birthday?'],
  ['d10', '닛차', '네, 그 주는 방학이에요.', 'Ne, geu juneun banghagieyo.', 'Yes, that week is a school break.'],
  ['d11', '마르코', '우리 반 생일 파티는 언제예요?', 'Uri ban saengil patineun eonjeyeyo?', 'When is our class birthday party?'],
  ['d12', '수지', '매달 마지막 금요일이에요. 교실에서 파티를 해요.', 'Maedal majimak geumyoirieyo. Gyosireseo patireul haeyo.', 'On the last Friday of every month. We have the party in the classroom.'],
].map(([k, s, t, p, m]) => ({ k, s, t, p, m }));
const line = (d, p = 500) => say(d.t, `${d.t} — ${d.m}`, d.k, p, true);

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 9 「생일이 언제예요?」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 9', title: 'When\'s Your Birthday?', big: '생일이 언제예요?', sub: 'When is your birthday?' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('This is TOPIK level one, unit nine: When\'s your birthday?'),
        say('생일이 언제예요?', '생일이 언제예요? — When is your birthday?', 'big', 700, true),
      ],
    },
    {
      html: L.goals('Today\'s goals', [
        'Say dates and days: <span class="zh">N월 N일 · N요일</span>',
        'Ask with <span class="zh">누구 · 언제 · 어디 · 뭐</span>',
        'Say where you go with <span class="zh">N에 가요 / 와요</span>',
      ]),
      segs: [
        ex('Today\'s goal is to talk about dates and days of the week, and to ask basic questions.'),
        ex('First, we learn months, days and the days of the week.', 'g1'),
        ex('Second, we ask who, when, where and what.', 'g2'),
        ex('Third, we say where we go, and who comes.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · Dates and days', pattern: 'N월 N일 · N요일', meaning: 'dates (month, day) and days of the week',
        rows: [
          { k: 'e1', t: '제 생일은 6월 15일이에요.', p: 'Je saengireun yuwol sibo irieyo.', m: 'My birthday is June 15th.' },
          { k: 'e2', t: 'A: 오늘이 몇 월 며칠이에요? B: 10월 9일이에요. 한글날이에요.', p: 'A: Oneuri myeot wol myeochirieyo? B: Siwol gu irieyo. Hangeullarieyo.', m: 'A: What\'s the date today? B: It\'s October 9th. It\'s Hangeul Day.' },
          { k: 'e3', t: 'A: 오늘이 무슨 요일이에요? B: 수요일이에요.', p: 'A: Oneuri museun yoirieyo? B: Suyoirieyo.', m: 'A: What day is it today? B: It\'s Wednesday.' },
          { k: 'e4', t: '시험은 12월 3일 목요일이에요.', p: 'Siheomeun sibiwol sam il mogyoirieyo.', m: 'The exam is on Thursday, December 3rd.' },
        ],
      }),
      segs: [
        ex('Months and days use the Sino-Korean numbers from unit five. Listen to the twelve months.', 'pat', null, 'Sino-Korean number + 월 (month): 일월, 이월 … 십이월'),
        say('일월, 이월, 삼월, 사월, 오월, 유월, 칠월, 팔월, 구월, 시월, 십일월, 십이월', '일월 · 이월 · 삼월 · 사월 · 오월 · 유월 · 칠월 · 팔월 · 구월 · 시월 · 십일월 · 십이월', 'pat', 600, true),
        ex('Two months change their sound and spelling: June and October.', 'pat', null, '6월 = 유월 (not ×육월) · 10월 = 시월 (not ×십월)'),
        ex('For the day of the month, add the word for day after the number.', 'e1', null, 'Number + 일 (day): 일 일, 이 일 … 삼십일 일'),
        say('제 생일은 유월 십오 일이에요.', '제 생일은 6월 15일이에요. — My birthday is June 15th.', 'e1', 500, true),
        ex('To ask the date, ask what month and what day. Watch the spelling of "what day".', 'e2', null, '몇 월 며칠이에요? — spelled 며칠, never ×몇 일'),
        say('오늘이 몇 월 며칠이에요? 시월 구 일이에요. 한글날이에요.', '오늘이 몇 월 며칠이에요? — 10월 9일이에요. 한글날이에요.', 'e2', 500, true),
        ex('To ask the day of the week, use this question.', 'e3', null, '무슨 요일이에요? — What day of the week is it?'),
        say('오늘이 무슨 요일이에요? 수요일이에요.', '오늘이 무슨 요일이에요? — 수요일이에요.', 'e3', 500, true),
        ex('Korean puts the bigger unit first: the month, then the day, then the day of the week.', 'e4', null, 'Bigger unit first: 10월 9일 금요일 (시월 구 일 금요일)'),
        say('시험은 십이월 삼 일 목요일이에요.', '시험은 12월 3일 목요일이에요. — The exam is on Thursday, December 3rd.', 'e4', 600, true),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 2 · 누구·언제·어디·뭐', pattern: '누구 · 언제 · 어디 · 뭐', meaning: 'who, when, where, what',
        rows: [
          { k: 'e1', t: 'A: 생일이 언제예요? B: 3월 2일이에요.', p: 'A: Saengiri eonjeyeyo? B: Samwol i irieyo.', m: 'A: When is your birthday? B: It\'s March 2nd.' },
          { k: 'e2', t: 'A: 이 사람은 누구예요? B: 제 친구예요.', p: 'A: I sarameun nuguyeyo? B: Je chinguyeyo.', m: 'A: Who is this? B: It\'s my friend.' },
          { k: 'e3', t: 'A: 누가 파티에 와요? B: 반 친구들이 와요.', p: 'A: Nuga patie wayo? B: Ban chingudeuri wayo.', m: 'A: Who\'s coming to the party? B: My classmates are.' },
          { k: 'e4', t: 'A: 일요일에 뭐 해요? B: 집에서 쉬어요.', p: 'A: Iryoire mwo haeyo? B: Jibeseo swieoyo.', m: 'A: What are you doing on Sunday? B: I\'m resting at home.' },
        ],
      }),
      segs: [
        ex('Here are four question words: who, when, where and what.', 'pat'),
        say('누구, 언제, 어디, 뭐', '누구 who · 언제 when · 어디 where · 뭐 what', 'pat', 500, true),
        ex('In Korean, the question word stays where the answer goes. The word order does not change.', 'e1', null, '생일이 언제예요? → 생일이 3월 2일이에요.'),
        say('생일이 언제예요? 삼월 이 일이에요.', '생일이 언제예요? — 3월 2일이에요.', 'e1', 500, true),
        say('이 사람은 누구예요? 제 친구예요.', '이 사람은 누구예요? — 제 친구예요.', 'e2', 500, true),
        ex('With the subject particle, the word for who becomes shorter.', 'e3', null, '누구 + 가 → 누가 (not ×누구가)'),
        say('누가 파티에 와요? 반 친구들이 와요.', '누가 파티에 와요? — 반 친구들이 와요.', 'e3', 500, true),
        ex('The word for what is the spoken form of a longer word. With particles, it gets shorter too.', 'e4', null, '뭐 = spoken 무엇 · 무엇이 → 뭐가 · 무엇을 → 뭘'),
        say('일요일에 뭐 해요? 집에서 쉬어요.', '일요일에 뭐 해요? — 집에서 쉬어요.', 'e4', 500, true),
        ex('The word for when does not take the particle for "at". The word for where takes it, like any place.', 'pat', 600, '언제 (not ×언제에) · 어디에 가요? 어디에서 일해요?'),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 3 · N에 가다/오다', pattern: 'N에 가요 / 와요', meaning: 'to go / come to N',
        rows: [
          { k: 'e1', t: '저는 매일 학교에 가요.', p: 'Jeoneun maeil hakgyoe gayo.', m: 'I go to school every day.' },
          { k: 'e2', t: 'A: 어디에 가요? B: 도서관에 가요.', p: 'A: Eodie gayo? B: Doseogwane gayo.', m: 'A: Where are you going? B: To the library.' },
          { k: 'e3', t: '내일 친구가 우리 집에 와요.', p: 'Naeil chinguga uri jibe wayo.', m: 'A friend is coming to my place tomorrow.' },
          { k: 'e4', t: '크리스마스에 고향에 가요.', p: 'Keuriseumaseue gohyange gayo.', m: 'I\'m going home for Christmas.' },
        ],
      }),
      segs: [
        ex('With verbs of movement, like go and come, the particle for "at" marks the destination.', 'pat', null, 'Destination + 에 + 가다 (go) / 오다 (come)'),
        ex('In the polite present, go and come look like this.', 'pat', null, '가다 → 가요 · 오다 → 와요'),
        say('가요. 와요.', '가요 — go · 와요 — come', 'pat', 500, true),
        say('저는 매일 학교에 가요.', '저는 매일 학교에 가요. — I go to school every day.', 'e1', 500, true),
        ex('To ask where someone is going, use the word for where with the same particle.', 'e2', null, '어디에 가요? (often shortened to 어디 가요?)'),
        say('어디에 가요? 도서관에 가요.', '어디에 가요? — 도서관에 가요.', 'e2', 500, true),
        say('내일 친구가 우리 집에 와요.', '내일 친구가 우리 집에 와요. — A friend is coming to my place tomorrow.', 'e3', 500, true),
        say('크리스마스에 고향에 가요.', '크리스마스에 고향에 가요. — I\'m going home for Christmas.', 'e4', 500, true),
        ex('Do not use the particle from unit seven here. That one marks where an action happens.', 'pat', null, '에서 = where an action happens (Unit 7) · 에 = destination'),
        say('도서관에 가요. 도서관에서 공부해요.', '도서관에 가요 (go to the library) · 도서관에서 공부해요 (study at the library)', 'pat', 600, true),
      ],
    },
    wordSlide('Words 1', V.slice(0, 10), 1, 'Now let\'s learn the words for this unit. Listen and repeat out loud.'),
    wordSlide('Words 2', V.slice(10), 11, 'Here are the other ten.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<u>육월</u> · <u>십월</u>', good: '6월 and 10월 change their sound and spelling → <span class="zh">유월 · 시월</span>' },
        { k: 'm2', bad: '몇 월 <u>몇 일</u>이에요?', good: '"What day of the month" is spelled 며칠 → <span class="zh">몇 월 며칠이에요?</span>' },
        { k: 'm3', bad: '도서관<u>에서</u> 가요.', good: 'With 가다 and 오다, the destination takes 에 → <span class="zh">도서관에 가요.</span>' },
      ]),
      segs: [
        ex('Let\'s look at three common mistakes.'),
        ex('First, June and October. Do not read them just as the numbers are written.', 'm1', null, 'First: not ×육월 or ×십월, but 유월 and 시월.'),
        ex('Second, the spelling of "what day of the month". This is a very common spelling mistake.', 'm2', null, 'Second: not ×몇 일, but 며칠: 몇 월 며칠이에요?'),
        ex('Third, with go and come, use the particle for "at", not the particle for actions.', 'm3', 600, 'Third: not ×도서관에서 가요, but 도서관에 가요.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · The birthday calendar', D.slice(0, 4)),
      segs: [
        ex('Now the dialogue, at a Korean language school in Busan.'),
        ex('Nitcha from Thailand, Marco from Italy and Suzy, a Korean American, fill in the class birthday calendar.'),
        line(D[0]),
        ex('Nitcha asks with the question word for when.', 'd1'),
        line(D[1]),
        line(D[2]),
        line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Hangeul Day', D.slice(4, 8)),
      segs: [
        line(D[4]), line(D[5]),
        ex('October, with its special sound. And October ninth is Hangeul Day.', 'd6'),
        line(D[6]), line(D[7]),
        ex('Nitcha goes to Thailand on that day. The particle for "at" marks the destination.', 'd8'),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · The class party', D.slice(8)),
      segs: [
        line(D[8]), line(D[9]), line(D[10]),
        line(D[11], 700),
      ],
    },
    {
      html: L.reading('Reading 1', '한국어 2반 일주일 일정',
        '월요일(10월 5일): 수업은 오전 9시부터 오후 1시까지예요.<br>화요일(10월 6일): 오후 2시에 박물관에 가요.<br>수요일(10월 7일): 오전에 단어 시험이 있어요.',
        'Monday (Oct. 5): Class is from 9 a.m. to 1 p.m.<br>Tuesday (Oct. 6): We go to a museum at 2 p.m.<br>Wednesday (Oct. 7): There\'s a vocabulary test in the morning.'),
      segs: [
        ex('Now a reading: a one-week schedule for a Korean class. Follow the text with your eyes.', 'rd'),
        ex('Remember: dates use Sino-Korean numbers, but hours use native numbers, as in unit eight.', 'rd', null, 'Dates: 10월 5일 = 시월 오 일 · Hours: 9시 = 아홉 시, 1시 = 한 시'),
        say('월요일, 시월 오 일. 수업은 오전 아홉 시부터 오후 한 시까지예요.', '월요일(10월 5일): 수업은 오전 9시부터 오후 1시까지예요.', 'rd', 400, true),
        say('화요일, 시월 육 일. 오후 두 시에 박물관에 가요. 수요일, 시월 칠 일. 오전에 단어 시험이 있어요.', '화요일(10월 6일): … 수요일(10월 7일): …', 'rd', 500, true),
        ex('Read the meaning below.', 'rdm', 600),
      ],
    },
    {
      html: L.reading('Reading 2', '한국어 2반 일주일 일정',
        '목요일(10월 8일): 오후 3시에 교실에서 생일 파티를 해요. 시월 생일은 수지 씨와 오마르 씨예요.<br>금요일(10월 9일): 한글날이에요. 학교도 쉬어요.<br>토요일과 일요일에는 수업이 없어요.',
        'Thursday (Oct. 8): We have a birthday party in the classroom at 3 p.m. This month\'s birthdays are Suzy and Omar.<br>Friday (Oct. 9): It\'s Hangeul Day. The school is closed too.<br>There are no classes on Saturday and Sunday.'),
      segs: [
        say('목요일, 시월 팔 일. 오후 세 시에 교실에서 생일 파티를 해요. 시월 생일은 수지 씨와 오마르 씨예요.', '목요일(10월 8일): 오후 3시에 교실에서 생일 파티를 해요. …', 'rd', 400, true),
        say('금요일, 시월 구 일. 한글날이에요. 학교도 쉬어요. 토요일과 일요일에는 수업이 없어요.', '금요일(10월 9일): 한글날이에요. …', 'rd', 500, true),
        ex('Read the meaning below.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'How do you read 6월?', opts: ['육월', '유월', '여섯월', '륙월'], a: 1,
      ask: [ex('Quiz time. Question one. How do you read this month?')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number two. June drops the final sound of six.', null, null, 'Answer: ② 유월, without the final ㄱ of 육. Native numbers like 여섯 are never used for months.'), say('유월', '유월 — 6월 (June)', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Choose the best word for the blank. A: 생일 파티가 (　)예요? B: 금요일 저녁이에요.', opts: ['누구', '어디', '언제', '몇'], a: 2,
      ask: [ex('Question two. Choose the best word for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. The answer is a time, so the question word is when.', null, null, 'Answer: ③ 언제. 몇 needs a counter, and 누구/어디 ask about people and places.'), say('생일 파티가 언제예요? 금요일 저녁이에요.', '생일 파티가 언제예요? — 금요일 저녁이에요.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'Choose the best answer for the blank. 12월 25일은 (　)', small: true,
      opts: ['한글날이에요.', '어린이날이에요.', '설날이에요.', '크리스마스예요.'], a: 3,
      ask: [ex('Last question. Choose the best answer for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number four. December twenty-fifth is Christmas.', null, null, 'Answer: ④. Hangeul Day is 10월 9일, Children\'s Day 5월 5일, and 설날 is in January or February.'), say('십이월 이십오 일은 크리스마스예요.', '12월 25일은 크리스마스예요. — December 25th is Christmas.', null, 700, true)],
    }),
    {
      html: L.summary('Summary', [
        'Dates <b>N월 N일 N요일</b> · <span class="zh">6월 = 유월, 10월 = 시월</span>',
        'Ask <span class="zh"><b>몇 월 며칠이에요?</b></span> · <span class="zh"><b>무슨 요일이에요?</b></span>',
        'Question words <b>누구 · 언제 · 어디 · 뭐</b> · <span class="zh">누가, 뭐가, 뭘</span>',
        'Destination <b>N에 가요 / 와요</b> · <span class="zh">학교에 가요, 우리 집에 와요</span>',
      ], 'Next time · Unit 10 <b>「처음 뵙겠습니다」</b>'),
      segs: [
        ex('Let\'s review what we learned today.'),
        ex('Months and days use Sino-Korean numbers. June and October change their sound.', 's1'),
        ex('Ask the date, and ask the day of the week.', 's2'),
        ex('Question words stay where the answer goes.', 's3'),
        ex('With go and come, the particle for "at" marks the destination.', 's4'),
        ex('Next time is unit ten: Nice to meet you, in the formal style.', 'nx'),
        ex('Please also try the exercises for unit nine in the book.', 'nx'),
        ex('Great work today. See you next time.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
