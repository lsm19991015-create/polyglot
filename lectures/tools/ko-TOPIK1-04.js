// Polyglot Korean TOPIK 1 Unit 4 「편의점이 어디에 있어요?」 lecture script (books/ko/TOPIK1/u04.json)
const L = require('./lib');
const { ex, say } = L.voice('en', 'ko');

const V = [
  ['편의점', 'pyeonuijeom', 'convenience store'], ['서점', 'seojeom', 'bookstore'], ['화장실', 'hwajangsil', 'restroom, toilet'],
  ['엘리베이터', 'ellibeiteo', 'elevator'], ['계단', 'gyedan', 'stairs'], ['카페', 'kape', 'café'], ['식당', 'sikdang', 'restaurant, cafeteria'],
  ['도서관', 'doseogwan', 'library'], ['교실', 'gyosil', 'classroom'], ['사무실', 'samusil', 'office'],
  ['학교', 'hakgyo', 'school'], ['대학교', 'daehakgyo', 'university'], ['매점', 'maejeom', 'snack shop, kiosk (at a school or facility)'],
  ['은행', 'eunhaeng', 'bank'], ['건물', 'geonmul', 'building'], ['주차장', 'juchajang', 'parking lot'], ['정문', 'jeongmun', 'main gate, main entrance'],
  ['여기', 'yeogi', 'here'], ['거기', 'geogi', 'there (near you)'], ['저기', 'jeogi', 'over there'],
];
const wordSlide = (head, list, off, intro) => ({
  html: L.words(head, list.map(([w, r, m], i) => ({ k: 'w' + (i + off), w, r, m }))),
  segs: [ex(intro), ...list.map(([w, r, m], i) => say(w, `${w} ${r} — ${m}`, 'w' + (i + off), 350, true))],
});

const D = [
  ['d1', '아지즈', '저, 실례합니다. 한국어 교과서가 어디에 있어요?', 'Jeo, sillyehamnida. Hangugeo gyogwaseoga eodie isseoyo?', 'Excuse me. Where are the Korean textbooks?'],
  ['d2', '직원', '외국어 책은 저기 계단 옆에 있어요.', 'Oegugeo chaegeun jeogi gyedan yeope isseoyo.', 'Foreign-language books are over there, next to the stairs.'],
  ['d3', '아지즈', '아, 저기요? 화장실도 여기에 있어요?', 'A, jeogiyo? Hwajangsildo yeogie isseoyo?', 'Oh, over there? Is there a restroom here too?'],
  ['d4', '직원', '네, 있어요. 화장실은 엘리베이터 뒤에 있어요.', 'Ne, isseoyo. Hwajangsireun ellibeiteo dwie isseoyo.', 'Yes, there is. The restroom is behind the elevator.'],
  ['d5', '아지즈', '서점 안에 카페가 있어요?', 'Seojeom ane kapega isseoyo?', 'Is there a café in the bookstore?'],
  ['d6', '직원', '아니요, 서점 안에는 카페가 없어요. 카페는 건물 밖에 있어요.', 'Aniyo, seojeom aneneun kapega eopseoyo. Kapeneun geonmul bakke isseoyo.', 'No, there\'s no café inside the bookstore. The café is outside the building.'],
  ['d7', '아지즈', '건물 밖이요?', 'Geonmul bakkiyo?', 'Outside the building?'],
  ['d8', '직원', '네, 정문 앞에 은행이 있어요. 카페는 은행 옆에 있어요.', 'Ne, jeongmun ape eunhaengi isseoyo. Kapeneun eunhaeng yeope isseoyo.', 'Yes. There\'s a bank in front of the main entrance. The café is next to the bank.'],
  ['d9', '아지즈', '편의점은요? 편의점도 밖에 있어요?', 'Pyeonuijeomeunyo? Pyeonuijeomdo bakke isseoyo?', 'And the convenience store? Is it outside too?'],
  ['d10', '직원', '아니요, 편의점은 아래층에 있어요.', 'Aniyo, pyeonuijeomeun araecheunge isseoyo.', 'No, the convenience store is downstairs.'],
  ['d11', '아지즈', '아래층이요? 감사합니다!', 'Araecheungiyo? Gamsahamnida!', 'Downstairs? Thank you!'],
  ['d12', '직원', '네, 안녕히 가세요.', 'Ne, annyeonghi gaseyo.', 'You\'re welcome. Goodbye.'],
].map(([k, s, t, p, m]) => ({ k, s, t, p, m }));
const line = (d, p = 500) => say(d.t, `${d.t} — ${d.m}`, d.k, p, true);

module.exports = {
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 4 「편의점이 어디에 있어요?」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 4', title: 'Where\'s the Convenience Store?', big: '편의점이 어디에 있어요?', sub: 'Where is the convenience store?' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('This is TOPIK level one, unit four: Where\'s the convenience store?'),
        say('편의점이 어디에 있어요?', '편의점이 어디에 있어요? — Where is the convenience store?', 'big', 700, true),
      ],
    },
    {
      html: L.goals('Today\'s goals', [
        'Mark the subject with <span class="zh">이/가</span>',
        'Say where things are with <span class="zh">에 있어요 / 없어요</span>',
        'Use position words: <span class="zh">위·아래·앞·뒤·옆·안·밖</span>',
      ]),
      segs: [
        ex('Today\'s goal is to ask and say where places and things are.'),
        ex('First, we learn the subject particle.', 'g1'),
        ex('Second, we say that something is there, or is not there.', 'g2'),
        ex('Third, we learn words like on, under, in front of and behind.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · N이/가', pattern: 'N이 / N가', meaning: 'subject particle',
        rows: [
          { k: 'e1', t: '화장실이 어디에 있어요?', p: 'Hwajangsiri eodie isseoyo?', m: 'Where is the restroom?' },
          { k: 'e2', t: '여기가 우리 학교예요.', p: 'Yeogiga uri hakgyoyeyo.', m: 'This is our school.' },
          { k: 'e3', t: '제가 박지은이에요. 한국어 선생님이에요.', p: 'Jega Bakjieunieyo. Hangugeo seonsaengnimieyo.', m: 'I\'m Park Jieun. I\'m the Korean teacher.' },
          { k: 'e4', t: '식당이 정문 앞에 있어요.', p: 'Sikdangi jeongmun ape isseoyo.', m: 'There\'s a restaurant in front of the main gate.' },
        ],
      }),
      segs: [
        ex('This particle marks the subject of a sentence. It comes right after the noun.', 'pat'),
        ex('After a consonant, use the first form. After a vowel, use the second form.', 'pat', null, 'After a consonant: 이 (화장실이). After a vowel: 가 (카페가).'),
        ex('Restroom ends in a consonant, so it takes the first form.', 'e1'),
        say('화장실이 어디에 있어요?', '화장실이 어디에 있어요? — Where is the restroom?', 'e1', 500, true),
        ex('Here ends in a vowel, so it takes the second form.', 'e2'),
        say('여기가 우리 학교예요.', '여기가 우리 학교예요. — This is our school.', 'e2', 500, true),
        ex('Be careful with the word for I. With this particle, it changes its shape.', 'e3', null, 'With 가: 저 → 제가, 나 → 내가'),
        say('제가 박지은이에요. 한국어 선생님이에요.', '제가 박지은이에요. — I\'m Park Jieun.', 'e3', 500, true),
        ex('We use it for new information, with question words, and very often with the verb for "to be there".', 'e4'),
        say('식당이 정문 앞에 있어요.', '식당이 정문 앞에 있어요. — There\'s a restaurant in front of the main gate.', 'e4', 500, true),
        ex('Compare the topic particle from unit one. Once a thing is the known topic, Koreans switch to it.', 'pat', null, 'Known topic → 은/는: 편의점은 정문 옆에 있어요.'),
        ex('A useful rule: ask with the subject particle, and answer about the same thing with the topic particle.', 'pat', 600, 'Ask with 이/가, answer about the same thing with 은/는.'),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 2 · N에 있다·없다', pattern: 'N에 있어요 / 없어요', meaning: 'N is / isn\'t (located) at … · there is / isn\'t … · have / not have',
        rows: [
          { k: 'e1', t: '편의점은 정문 옆에 있어요.', p: 'Pyeonuijeomeun jeongmun yeope isseoyo.', m: 'The convenience store is next to the main gate.' },
          { k: 'e2', t: '학교에 도서관이 있어요.', p: 'Hakgyoe doseogwani isseoyo.', m: 'There\'s a library at the school.' },
          { k: 'e3', t: '이 건물에는 엘리베이터가 없어요.', p: 'I geonmureneun ellibeiteoga eopseoyo.', m: 'There\'s no elevator in this building.' },
          { k: 'e4', t: 'A: 지우개 있어요? B: 네, 있어요.', p: 'A: Jiugae isseoyo? B: Ne, isseoyo.', m: 'A: Do you have an eraser? B: Yes, I do.' },
        ],
      }),
      segs: [
        ex('Put this small particle after a place. It means at, or in.', 'pat', null, 'Place + 에 = at / in'),
        ex('Then add one of two verbs: it is there, or it is not there.', 'pat', null, '있어요 = is there, exists · 없어요 = is not there'),
        say('있어요. 없어요.', '있어요 — is there · 없어요 — is not there', 'pat', 500, true),
        say('편의점은 정문 옆에 있어요.', '편의점은 정문 옆에 있어요. — The convenience store is next to the main gate.', 'e1', 500, true),
        say('학교에 도서관이 있어요.', '학교에 도서관이 있어요. — There\'s a library at the school.', 'e2', 500, true),
        say('이 건물에는 엘리베이터가 없어요.', '이 건물에는 엘리베이터가 없어요. — There\'s no elevator in this building.', 'e3', 500, true),
        ex('The question has the same form. Just say it with a rising tone.', 'pat', null, 'Question: same form, rising tone · 카페가 있어요?'),
        ex('Without a place, it means "I have" or "I don\'t have".', 'e4'),
        say('지우개 있어요? 네, 있어요.', '지우개 있어요? 네, 있어요. — Do you have an eraser? Yes, I do.', 'e4', 500, true),
        ex('Also, keep two things apart. One sentence says what something is. The other says where it is.', 'pat', null, '저는 학생이에요 (what it is) · 학생이 교실에 있어요 (where it is)'),
        say('저는 학생이에요. 학생이 교실에 있어요.', '저는 학생이에요. / 학생이 교실에 있어요.', 'pat', 600, true),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 3 · Position words', pattern: '위·아래·앞·뒤·옆·안·밖', meaning: 'on, under, in front of, behind, next to, inside, outside',
        rows: [
          { k: 'e1', t: '가방은 의자 위에 있어요.', p: 'Gabangeun uija wie isseoyo.', m: 'The bag is on the chair.' },
          { k: 'e2', t: '고양이가 책상 아래에 있어요.', p: 'Goyangiga chaeksang araee isseoyo.', m: 'There\'s a cat under the desk.' },
          { k: 'e3', t: '카페는 서점 안에 있어요.', p: 'Kapeneun seojeom ane isseoyo.', m: 'The café is inside the bookstore.' },
          { k: 'e4', t: '주차장은 건물 뒤에 있어요.', p: 'Juchajangeun geonmul dwie isseoyo.', m: 'The parking lot is behind the building.' },
        ],
      }),
      segs: [
        ex('Here are seven position words. Listen.', 'pat'),
        say('위, 아래, 앞, 뒤, 옆, 안, 밖', '위 on · 아래 under · 앞 in front · 뒤 behind · 옆 next to · 안 inside · 밖 outside', 'pat', 600, true),
        ex('These words are nouns. They come after the thing they relate to, and then the particle for "at".', 'pat', null, 'Thing + position + 에: 책상 위에 (on the desk)'),
        ex('So the order is the opposite of English. Literally, you say "chair on".', 'e1', null, 'Order is the opposite of English: 의자 위에 = "chair on" → on the chair'),
        say('가방은 의자 위에 있어요.', '가방은 의자 위에 있어요. — The bag is on the chair.', 'e1', 500, true),
        say('고양이가 책상 아래에 있어요.', '고양이가 책상 아래에 있어요. — There\'s a cat under the desk.', 'e2', 500, true),
        ex('The word for under has a common spoken twin.', 'e2', null, '아래 = 밑 (spoken)'),
        say('카페는 서점 안에 있어요.', '카페는 서점 안에 있어요. — The café is inside the bookstore.', 'e3', 500, true),
        say('주차장은 건물 뒤에 있어요.', '주차장은 건물 뒤에 있어요. — The parking lot is behind the building.', 'e4', 500, true),
        ex('You can also use the words alone.', 'pat'),
        say('밖에 있어요.', '밖에 있어요. — It\'s outside.', 'pat', 600, true),
      ],
    },
    wordSlide('Words 1', V.slice(0, 10), 1, 'Now let\'s learn the words for this unit. Listen and repeat out loud.'),
    wordSlide('Words 2', V.slice(10), 11, 'Here are the other ten.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<u>저가</u> 박지은이에요.', good: 'With 가, 저 becomes 제 → <span class="zh">제가 박지은이에요.</span>' },
        { k: 'm2', bad: '도서관<u>에서</u> 있어요.', good: '있다 and 없다 always take 에 → <span class="zh">도서관에 있어요.</span>' },
        { k: 'm3', bad: '<u>위 책상</u>에 있어요.', good: 'Thing first, then the position word → <span class="zh">책상 위에 있어요.</span>' },
      ]),
      segs: [
        ex('Let\'s look at three common mistakes.'),
        ex('First, the word for I does not stay the same with the subject particle. It changes.', 'm1', null, 'First: ×저가 is wrong. With 가, 저 becomes 제가.'),
        ex('Second, the verbs for "there is" and "there isn\'t" always take the particle for "at".', 'm2', null, 'Second: not ×도서관에서 있어요, but 도서관에 있어요.'),
        ex('Third, the word order. Say the thing first, then the position word.', 'm3', 600, 'Third: not ×위 책상에, but 책상 위에.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · At the bookstore', D.slice(0, 4)),
      segs: [
        ex('Now let\'s listen to the dialogue. Aziz is from Uzbekistan and works in Seoul.'),
        ex('He is at the information desk of a big bookstore in Gwanghwamun. He asks a staff member for directions.'),
        line(D[0]),
        ex('He asks "where" with the subject particle, just like our rule.', 'd1'),
        line(D[1]),
        ex('The answer uses the topic particle and a position word: next to the stairs.', 'd2'),
        line(D[2]), line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · A café?', D.slice(4, 8)),
      segs: [
        line(D[4]), line(D[5]),
        ex('Inside the bookstore there is no café. The café is outside the building.', 'd6'),
        line(D[6]), line(D[7], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · Downstairs', D.slice(8)),
      segs: [
        line(D[8]), line(D[9]),
        ex('The convenience store is downstairs.', 'd10'),
        line(D[10]), line(D[11], 700),
      ],
    },
    {
      html: L.reading('Reading 1', '한강쇼핑몰 안내',
        '1층: 편의점, 카페, 은행이 있어요. 편의점은 정문 옆에 있어요. 카페는 편의점 뒤에 있어요.<br>2층: 서점하고 식당이 있어요. 식당은 서점 앞에 있어요. 서점 안에는 카페가 없어요.',
        '1st floor: There\'s a convenience store, a café and a bank. The convenience store is next to the main entrance. The café is behind the convenience store.<br>2nd floor: There\'s a bookstore and a restaurant. The restaurant is in front of the bookstore. There\'s no café inside the bookstore.'),
      segs: [
        ex('Now a reading: a floor guide for a shopping mall. Follow the text with your eyes.', 'rd'),
        say('일층: 편의점, 카페, 은행이 있어요. 편의점은 정문 옆에 있어요. 카페는 편의점 뒤에 있어요.', '1층: 편의점, 카페, 은행이 있어요. …', 'rd', 400, true),
        say('이층: 서점하고 식당이 있어요. 식당은 서점 앞에 있어요. 서점 안에는 카페가 없어요.', '2층: 서점하고 식당이 있어요. …', 'rd', 500, true),
        ex('That was the first and second floors. Read the meaning below.', 'rdm', 600),
      ],
    },
    {
      html: L.reading('Reading 2', '한강쇼핑몰 안내',
        '3층: 영화관이 있어요. 영화관 밖에 아이스크림 가게가 있어요.<br>화장실은 엘리베이터 옆에 있어요. 주차장은 건물 뒤에 있어요. 건물 안에는 주차장이 없어요.',
        '3rd floor: There\'s a movie theater. Outside the theater there\'s an ice-cream shop.<br>The restrooms are next to the elevators. The parking lot is behind the building. There\'s no parking inside the building.'),
      segs: [
        say('삼층: 영화관이 있어요. 영화관 밖에 아이스크림 가게가 있어요.', '3층: 영화관이 있어요. …', 'rd', 400, true),
        say('화장실은 엘리베이터 옆에 있어요. 주차장은 건물 뒤에 있어요. 건물 안에는 주차장이 없어요.', '화장실은 엘리베이터 옆에 있어요. …', 'rd', 500, true),
        ex('Notice how each sentence says a thing, a position word, and then "is there" or "is not there".', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'Choose the best word for the blank. 화장실(　) 어디에 있어요?', opts: ['이', '가', '를', '의'], a: 0,
      ask: [ex('Quiz time. Question one. Choose the best word for the blank.'), say('화장실 … 어디에 있어요?', '화장실(　) 어디에 있어요?', null, 400, true)],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number one. Restroom ends in a consonant, so the subject particle is the first form.', null, null, 'Answer: ① 이. 화장실 ends in the consonant ㄹ, so it takes 이.'), say('화장실이 어디에 있어요?', '화장실이 어디에 있어요? — Where is the restroom?', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Someone asks which person is Maria. You are Maria. (　) 마리아예요.', opts: ['저가', '제는', '제가', '저의'], a: 2,
      ask: [ex('Question two. Someone asks which person is Maria. You are Maria. Choose the best answer.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. With the subject particle, the word for I changes its shape.', null, null, 'Answer: ③ 제가. ×저가 and ×제는 do not exist, and 저의 means "my".'), say('제가 마리아예요.', '제가 마리아예요. — I\'m Maria.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'Choose the correct sentence.', small: true,
      opts: ['고양이가 아래 의자에 있어요.', '고양이가 의자 아래 있어요에.', '고양이가 의자 아래에서 있어요.', '고양이가 의자 아래에 있어요.'], a: 3,
      ask: [ex('Last question. Choose the correct sentence.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number four. The position word comes after the noun, and before the particle for "at".', null, null, 'Answer: ④. The position word comes after the noun and before 에: 의자 아래에.'), say('고양이가 의자 아래에 있어요.', '고양이가 의자 아래에 있어요. — The cat is under the chair.', null, 700, true)],
    }),
    {
      html: L.summary('Summary', [
        'Subject particle <b>이 / 가</b> · <span class="zh">화장실이, 카페가, 제가</span>',
        'Location <b>N에 있어요 / 없어요</b> · <span class="zh">편의점은 정문 옆에 있어요.</span>',
        'Thing + position + 에 · <span class="zh">책상 위에, 건물 뒤에, 가방 안에</span>',
        'Ask with <b>이/가</b>, answer with <b>은/는</b>',
      ], 'Next time · Unit 5 <b>「전화번호가 몇 번이에요?」</b>'),
      segs: [
        ex('Let\'s review what we learned today.'),
        ex('The subject particle has two forms: one after a consonant, one after a vowel.', 's1'),
        ex('To say where something is, use the particle for "at", then "is there" or "is not there".', 's2'),
        ex('Position words come after the thing, and then the particle for "at".', 's3'),
        ex('And a useful rule: ask with the subject particle, answer with the topic particle.', 's4'),
        ex('Next time is unit five: What\'s your phone number?', 'nx'),
        ex('Please also try the exercises for unit four in the book.', 'nx'),
        ex('Great work today. See you next time.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
