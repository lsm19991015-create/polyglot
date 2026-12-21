// Polyglot Korean TOPIK 1 Unit 7 「토요일 아침에 뭐 해요?」 lecture script (books/ko/TOPIK1/u07.json)
const L = require('./lib');
const B = require('../../books/ko/TOPIK1/u07.json');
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
  meta: { lang: 'ko', ui: 'en', crumb: 'Korean · TOPIK 1 · Unit 7 「토요일 아침에 뭐 해요?」' },
  slides: [
    {
      html: L.title({ kicker: 'Korean · TOPIK 1 · Unit 7', title: 'What Do You Do on Saturday Mornings?', big: '토요일&nbsp;아침에&nbsp;뭐&nbsp;해요?', sub: 'What do you do on Saturday mornings?' }),
      segs: [
        ex('Hello, and welcome back to Polyglot Korean.'),
        ex('This is TOPIK level one, unit seven: What do you do on Saturday mornings?'),
        say('토요일 아침에 뭐 해요?', '토요일 아침에 뭐 해요? — What do you do on Saturday mornings?', 'big', 700, true),
      ],
    },
    {
      html: L.goals('Today\'s goals', [
        'Use the polite present tense <span class="zh">-아요/어요</span>',
        'Mark the object with <span class="zh">을/를</span>',
        'Say where you do things with <span class="zh">에서</span>',
      ]),
      segs: [
        ex('Today\'s goal is to talk about everyday actions.'),
        ex('First, we learn the polite present tense of verbs.', 'g1'),
        ex('Second, we learn the object particle.', 'g2'),
        ex('Third, we say where an action happens.', 'g3', 600),
      ],
    },
    {
      html: L.pattern({
        head: 'Grammar 1 · -아요/어요', pattern: '-아요 / -어요', meaning: 'polite present tense (해요체)',
        rows: [
          { k: 'e1', t: '앉다 → 앉아요', m: 'Last vowel ㅏ or ㅗ → -아요' },
          { k: 'e2', t: '먹다 → 먹어요', m: 'Any other vowel → -어요' },
          { k: 'e3', t: '공부하다 → 공부해요', m: '하다 always → 해요' },
          { k: 'e4', t: '가요 · 봐요 · 배워요 · 마셔요 · 기다려요', m: 'Stem ends in a vowel → the vowels merge' },
        ],
      }),
      segs: [
        ex('Today we learn the polite present tense. Take the dictionary form, and drop the last syllable.', 'pat', null, 'Dictionary form − 다 = stem: 먹다 → 먹'),
        ex('Then look at the last vowel of the stem. If it is "ah" or "oh", add the first ending.', 'e1', null, 'Last vowel ㅏ or ㅗ → -아요'),
        say('앉다, 앉아요', '앉다 → 앉아요', 'e1', 500, true),
        ex('With any other vowel, add the second ending.', 'e2', null, 'Any other vowel → -어요'),
        say('먹다, 먹어요', '먹다 → 먹어요', 'e2', 500, true),
        ex('Verbs that end in the "do" verb always take this form.', 'e3', null, '하다 always → 해요'),
        say('공부하다, 공부해요', '공부하다 → 공부해요', 'e3', 500, true),
        ex('When the stem ends in a vowel, the two vowels merge.', 'e4', null, '가 + 아요 → 가요 · 보 + 아요 → 봐요 · 배우 + 어요 → 배워요'),
        say('가요, 봐요, 배워요, 마셔요, 기다려요', '가요 · 봐요 · 배워요 · 마셔요 · 기다려요', 'e4', 500, true),
        ex('The same form is used for statements, for questions with a rising tone, and for actions now or every day.', 'pat', 600, 'One form: statements, questions (rising tone), actions now or regularly'),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 1 · Examples', pattern: '-아요 / -어요', meaning: 'polite present tense', rows: G[0] }),
      segs: [
        ex('To rest: the vowel is not "ah" or "oh", so it takes the second ending.', 'e1', null, '쉬다 → 쉬어요'),
        say('저는 집에서 쉬어요.', '저는 집에서 쉬어요. — I rest at home.', 'e1', 500, true),
        ex('To drink: the vowels merge.', 'e2', null, '마시 + 어요 → 마셔요'),
        say('민수 씨는 아침에 커피를 마셔요.', '민수 씨는 아침에 커피를 마셔요. — Minsu drinks coffee in the morning.', 'e2', 500, true),
        ex('To work ends in the "do" verb.', 'e3', null, '일하다 → 일해요'),
        say('언니는 은행에서 일해요.', '언니는 은행에서 일해요. — My older sister works at a bank.', 'e3', 500, true),
        ex('A question and its answer use the same form.', 'e4'),
        say('지금 뭐 해요? 한국어를 공부해요.', '지금 뭐 해요? — 한국어를 공부해요.', 'e4', 600, true),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 2 · N을/를', pattern: 'N을 / N를', meaning: 'object particle', rows: G[1] }),
      segs: [
        ex('This particle marks the object: the thing that receives the action.', 'pat', null, '을/를 marks the object: 빵을 먹어요 (I eat bread).'),
        ex('After a consonant, use the first form. After a vowel, use the second form.', 'pat', null, 'After a consonant: 을 (책을, 물을) · After a vowel: 를 (커피를, 한국어를)'),
        say('저는 아침에 빵을 먹어요.', '저는 아침에 빵을 먹어요. — I eat bread in the morning.', 'e1', 500, true),
        say('친구를 만나요.', '친구를 만나요. — I\'m meeting a friend.', 'e2', 500, true),
        ex('Korean puts the object before the verb. The order is subject, object, verb.', 'e3', null, 'Subject + object + verb: 동생이 책을 읽어요.'),
        say('동생이 책을 읽어요.', '동생이 책을 읽어요. — My younger brother is reading a book.', 'e3', 500, true),
        say('투야 씨는 한국어를 배워요.', '투야 씨는 한국어를 배워요. — Tuya is learning Korean.', 'e4', 500, true),
        ex('In casual speech, this particle is often dropped. But keep it in writing.', 'pat', 600, 'Casual speech: 빵 먹어요 · In writing: 빵을 먹어요'),
      ],
    },
    {
      html: L.pattern({ head: 'Grammar 3 · N에서', pattern: 'N에서', meaning: 'at, in (the place where an action happens)', rows: G[2] }),
      segs: [
        ex('Attach this to a place to show where an action happens. It is the same after a consonant or a vowel.', 'pat', null, 'Place + 에서: 카페에서 공부해요 (I study at a café).'),
        say('카페에서 친구를 만나요.', '카페에서 친구를 만나요. — I meet my friend at a café.', 'e1', 500, true),
        say('도서관에서 책을 읽어요.', '도서관에서 책을 읽어요. — I read books in the library.', 'e2', 500, true),
        say('형은 은행에서 일해요.', '형은 은행에서 일해요. — My older brother works at a bank.', 'e3', 500, true),
        ex('Compare the particle from unit four. That one goes with "is there" and "is not there". This one goes with actions.', 'pat', null, '에 + 있다/없다 (Unit 4) · 에서 + actions: 먹다, 일하다, 공부하다'),
        ex('To ask where someone does something, add it to the word for "where".', 'e4', null, 'Where …? → 어디에서 …?'),
        say('어디에서 운동해요? 학교에서 운동해요.', '어디에서 운동해요? — 학교에서 운동해요.', 'e4', 600, true),
      ],
    },
    wordSlide('Words 1', V.slice(0, 10), 1, 'Now let\'s learn the words for this unit. Listen and repeat out loud.'),
    wordSlide('Words 2', V.slice(10), 11, 'Here are the other ten.'),
    {
      html: L.mistakes('Common mistakes', [
        { k: 'm1', bad: '<u>먹아요</u> · <u>가아요</u> · <u>하요</u>', good: '먹 takes -어요, 가 + 아요 merges, 하다 → 해요 → <span class="zh">먹어요 · 가요 · 해요</span>' },
        { k: 'm2', bad: '<u>커피가</u> 마셔요.', good: 'The thing you drink is the object → <span class="zh">커피를 마셔요.</span>' },
        { k: 'm3', bad: '도서관<u>에</u> 책을 읽어요.', good: 'The place of an action takes 에서 → <span class="zh">도서관에서 책을 읽어요.</span>' },
      ]),
      segs: [
        ex('Let\'s look at three common mistakes.'),
        ex('First, the endings. Check the last vowel, let the vowels merge, and remember the "do" verb.', 'm1', null, 'First: not ×먹아요, ×가아요, ×하요, but 먹어요, 가요, 해요.'),
        ex('Second, do not use the subject particle for the object. The subject does the action. The object receives it.', 'm2', null, 'Second: not ×커피가 마셔요, but 커피를 마셔요.'),
        ex('Third, an action takes the place particle from today, not the one from unit four.', 'm3', 600, 'Third: not ×도서관에 책을 읽어요, but 도서관에서 책을 읽어요.'),
      ],
    },
    {
      html: L.dialog('Dialogue 1 · Breakfast', D.slice(0, 4)),
      segs: [
        ex('Now let\'s listen to the dialogue. It is Saturday morning, in the kitchen of a share house in Mapo, Seoul.'),
        ex('The housemates are Choi Junho and Chloe from Canada.'),
        line(D[0]), line(D[1]),
        ex('First he uses the object particle. In the question, he drops it, as people do in casual speech.', 'd2', null, '빵을 먹어요 → 빵 먹어요? (casual speech)'),
        line(D[2]), line(D[3], 700),
      ],
    },
    {
      html: L.dialog('Dialogue 2 · Learning languages', D.slice(4, 8)),
      segs: [
        line(D[4]),
        ex('Working out is an action, so the park takes the place particle for actions.', 'd5', null, '공원에서 운동해요'),
        line(D[5]), line(D[6]), line(D[7]),
        ex('He asks "where" with the same particle.', 'd8', 700, '어디에서 …?'),
      ],
    },
    {
      html: L.dialog('Dialogue 3 · Studying hard', D.slice(8)),
      segs: [
        line(D[8]), line(D[9]), line(D[10]),
        ex('In the afternoon she takes it easy, and meets a friend in Hongdae.', 'd11', 700),
      ],
    },
    {
      html: L.reading('Reading 1', B.reading.title, RT.slice(0, 3).join('<br>'), RK.slice(0, 3).join('<br>')),
      segs: [
        ex('Now a reading: Saturday in our share house. Follow the text with your eyes.', 'rd'),
        say(RT[0], RT[0].split('. ')[0] + '. …', 'rd', 400, true),
        say(RT[1], RT[1].split('. ')[0] + '. …', 'rd', 400, true),
        say(RT[2], RT[2].split('. ')[0] + '. …', 'rd', 500, true),
        ex('Read the meaning below.', 'rdm', 600),
      ],
    },
    {
      html: L.reading('Reading 2', B.reading.title, RT.slice(3).join('<br>'), RK.slice(3).join('<br>')),
      segs: [
        say(RT[3], RT[3].split('. ')[0] + '. …', 'rd', 400, true),
        say(RT[4], RT[4].split('. ')[0] + '. …', 'rd', 500, true),
        ex('Notice each place of an action, and each object with its particle.', 'rdm', 600),
      ],
    },
    L.quiz({
      head: 'Quiz 1 / 3', q: 'Choose the best answer for the blank. 저는 아침에 커피를 (　).', opts: B.exercises[0].options, a: 2,
      ask: [ex('Quiz time. Question one. Choose the best answer for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number three. The stem of "to drink" ends in "ee", so the vowels merge.', null, null, 'Answer: ③ 마셔요. The stem 마시 ends in ㅣ, and ㅣ + 어요 merges into 마셔요.'), say('저는 아침에 커피를 마셔요.', '저는 아침에 커피를 마셔요. — I drink coffee in the morning.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 2 / 3', q: 'Choose the best word for the blank. 친구가 책(　) 읽어요.', opts: B.exercises[1].options, a: 1,
      ask: [ex('Question two. Choose the best word for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number two. The book is the object, and it ends in a consonant.', null, null, 'Answer: ② 을. 책 is the object and ends in a consonant. 를 follows vowels.'), say('친구가 책을 읽어요.', '친구가 책을 읽어요. — My friend is reading a book.', null, 700, true)],
    }),
    L.quiz({
      head: 'Quiz 3 / 3', q: 'Choose the best word for the blank. 저는 카페(　) 친구를 만나요.', opts: B.exercises[2].options, a: 3,
      ask: [ex('Last question. Choose the best word for the blank.')],
      pause: ex('Pause and think.', null, 3500),
      ans: [ex('The answer is number four. Meeting is an action, so the place takes the particle for actions.', null, null, 'Answer: ④ 에서. 만나다 is an action. 에 goes with 있다/없다.'), say('저는 카페에서 친구를 만나요.', '저는 카페에서 친구를 만나요. — I meet my friend at a café.', null, 700, true)],
    }),
    {
      html: L.summary('Summary', [
        'Polite present <b>-아요 / -어요 / 해요</b> · <span class="zh">앉아요, 먹어요, 공부해요</span>',
        'The vowels merge · <span class="zh">가요, 봐요, 배워요, 마셔요, 기다려요</span>',
        'Object <b>을 / 를</b> · <span class="zh">빵을 먹어요. 커피를 마셔요.</span>',
        'Place of an action <b>에서</b> · <span class="zh">카페에서 친구를 만나요.</span>',
      ], 'Next time · Unit 8 <b>「몇 시에 문을 열어요?」</b>'),
      segs: [
        ex('Let\'s review what we learned today.'),
        ex('The polite present tense depends on the last vowel of the stem. And the "do" verb always takes the same form.', 's1'),
        ex('When the stem ends in a vowel, the vowels merge.', 's2'),
        ex('The object particle has two forms: one after a consonant, one after a vowel.', 's3'),
        ex('And the place where an action happens takes its own particle.', 's4'),
        ex('Next time is unit eight: What time do you open?', 'nx'),
        ex('Please also try the exercises for unit seven in the book.', 'nx'),
        ex('Great work today. See you next time.'),
        say('안녕히 계세요!', '안녕히 계세요! — Goodbye!', null, 1500, true),
      ],
    },
  ],
};
