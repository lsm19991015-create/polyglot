# Polyglot textbooks: content spec

Each exam level (JLPT N5–N1, TOPIK 1–6급, CEFR A1–C1, HSK 1–6) has one textbook. Folders: `books/ja/N5`…`N1`, `books/ko/TOPIK1`…`TOPIK6`, `books/en/A1`…`C1`, `books/zh/HSK1`…`HSK6`. Each has:
50 study units, a review unit after every 10 units (5 reviews) and 5 mock tests.

Files: `books/<lang>/<level>/syllabus.json`, `books/<lang>/<level>/u01.json` … `u50.json`,
`r1.json` … `r5.json` (reviews), `t1.json` … `t5.json` (mock tests).
`node books/build.cjs` checks every file and writes `book-<lang>-<level>.js` for the site.

All files are UTF-8 JSON. No comments, no trailing commas.

## Languages of each field

| Book | Studied text (`t`) | Translation (`k`) | Explanations, titles, questions' wording |
|---|---|---|---|
| ja (JLPT) | Japanese | Korean | Korean |
| en (CEFR) | English | Korean | Korean |
| zh (HSK) | Simplified Chinese | Korean | Korean |
| ko (TOPIK) | Korean | English | English (titles: Korean with English in `title_en`) |

`p` is pronunciation: pinyin with tone marks for zh (e.g. `nǐ hǎo`), Revised Romanization for ko
at 1–2급 only, empty string otherwise. For ja, kanji readings are added by the site automatically,
so write normal Japanese with the kanji a learner of that level is expected to read; at N5/N4 put
words above the level's kanji in kana.

## Study unit `uNN.json`

```json
{
  "no": 1,
  "title": "인사와 자기소개",
  "goal": "처음 만난 사람에게 이름·국적·직업을 말할 수 있다.",
  "grammar": [
    {
      "pattern": "N1は N2です",
      "meaning": "N1은/는 N2입니다",
      "explain": "2~5문장의 설명: 형태(접속), 쓰임, 뉘앙스, 한국어 화자가 자주 하는 실수.",
      "examples": [
        {"t": "わたしは キムです。", "p": "", "k": "저는 김입니다."}
      ]
    }
  ],
  "vocab": [
    {"w": "学生", "r": "がくせい", "k": "학생"}
  ],
  "dialogue": {
    "scene": "회사 첫 출근 날, 로비에서",
    "lines": [
      {"s": "田中", "t": "はじめまして。田中です。", "p": "", "k": "처음 뵙겠습니다. 다나카입니다."}
    ]
  },
  "reading": {
    "title": "わたしの いちにち",
    "text": "…",
    "p": "",
    "k": "한국어 번역 전체"
  },
  "exercises": [
    {
      "type": "grammar",
      "q": "わたし（　　）がくせいです。",
      "options": ["は", "を", "に", "で"],
      "answer": 0,
      "explain": "주제를 나타낼 때는 は를 씁니다."
    }
  ]
}
```

Amounts per study unit:
- `grammar`: 2–3 items (N2/N1, 5–6급, B2/C1, HSK5–6: 3–4). Each with 4 `examples`.
- `vocab`: exactly 20 items. `r` = reading (ja: kana; zh: pinyin; ko: romanization at 1–2급 else "";
  en: IPA-free, leave ""). For en, `w` may be a phrase; add part of speech in `k` like "(동) 도착하다".
- `dialogue.lines`: 8–12 lines, two or three speakers, natural for the scene, using the unit's grammar.
- `reading.text` length (characters for ja/zh/ko, words for en):
  JLPT N5 150–250 · N4 250–400 · N3 400–600 · N2 600–800 · N1 700–1000 chars;
  TOPIK 1급 150–250 · 2급 250–400 · 3급 400–550 · 4급 550–700 · 5급 650–850 · 6급 750–1000 chars;
  CEFR A1 80–120 · A2 120–180 · B1 180–260 · B2 250–350 · C1 330–450 · C2 350–450 words;
  HSK1 60–100 · HSK2 100–160 · HSK3 160–260 · HSK4 260–380 · HSK5 380–520 · HSK6 500–700 chars.
- `exercises`: exactly 10, four options each, `answer` = index 0–3 of the right option, `explain`
  says why it is right (and why a tempting wrong option is wrong). Spread the right answer over
  positions 0–3. Mix the exam's own question types, e.g.
  ja: 漢字読み, 表記, 文脈規定, 言い換え類義, 文法形式の判断, 文の組み立て (★ — put the four pieces in
  `q` and ask which goes in the ★ slot), 内容理解 (about `reading`).
  ko: 빈칸 채우기, 알맞은 어휘, 의미가 비슷한 것, 문법, 내용 일치, 중심 생각.
  en: vocabulary in context, grammar, collocation, error spotting, reading comprehension.
  zh: 选词填空, 语序, 词语搭配, 阅读理解, 判断对错 (as 4 options).
  At least 2 questions about `reading` (`"type": "reading"`).
  `type` is one of: vocab, kanji, grammar, order, reading, listening-script, usage.

## Review unit `rN.json` (after units 10, 20, 30, 40, 50)

```json
{"no": "r1", "title": "1~10과 복습", "covers": [1, 10],
 "summary": [{"pattern": "…", "meaning": "…"}],
 "exercises": [ …20 items, same shape as above… ]}
```
`summary` lists every grammar pattern of the ten units.

## Mock test `tN.json`

```json
{"no": "t1", "title": "모의고사 1", "minutes": 60,
 "sections": [
   {"name": "문자·어휘", "exercises": [ … ]},
   {"name": "문법", "exercises": [ … ]},
   {"name": "독해", "passages": [{"text": "…", "p": "", "k": "…"}], "exercises": [ … ]}
 ]}
```
35–45 questions in total, following the real exam's sections and question types for that level.
Reading questions may refer to a passage with `"passage": 0` (index into `passages`).

## Quality rules

- Correct language first. Every sentence must be natural and correct for a native speaker; grammar
  and vocabulary must match the level (no N1 grammar in N5, no HSK5 words in HSK2 beyond names).
- Translations (`k`) are natural, not word-for-word.
- Use original content. Do not copy sentences, passages or questions from published textbooks,
  past exam papers or websites.
- Names and settings: varied (company, school, travel, family, city life), people of many
  backgrounds; no stereotypes; nothing political, religious or adult.
- Keep each unit self-contained: its exercises test its own grammar and vocabulary.

## English books = TOEIC books (books/en/A1 … C2)

The English textbooks prepare for the TOEIC Listening & Reading test. The folders keep the CEFR codes
because the level lock, the CEFR courses and the scene lessons use them; the site shows each book by its
target score: A1 → TOEIC 300, A2 → 450, B1 → 600, B2 → 750, C1 → 900.

- Settings: workplace and everyday business life (offices, meetings, hiring, travel for work, shopping,
  restaurants, banks, deliveries, events, manufacturing, real estate, health care…), as on the real test.
  Everything original; company and person names invented; varied, international names.
- Studied text (`t`, `text`, dialogue, options) is English; `k`, explanations, titles and question wording
  are Korean (title: Korean, `title_en`: English). `p` and vocab `r` are "".
- Grammar progression by book: 300 basic sentence patterns, tenses, parts of speech; 450 the core grammar of
  Part 5; 600 all Part 5/6 grammar (relative clauses, participles, conjunctions vs prepositions…);
  750 advanced grammar and collocations; 900 the hardest Part 5/6 points, paraphrase and inference.
- Exercises use TOEIC part types. Put the part in the Korean instruction line, e.g.
  "Part 5 · 빈칸에 알맞은 말을 고르세요." Types:
  - Part 1 (`listening-script`): `q` = Korean description of the photo ("사진: 두 사람이 …"),
    `script` = four spoken statements [{"t":"(A) …"},…], options "(A)" "(B)" "(C)" "(D)".
  - Part 2 (`listening-script`): `script` = the spoken question or statement; options = four written
    responses (only one natural reply).
  - Part 3/4 (`listening-script`): `script` = a conversation [{"s":"Man","t":"…"},{"s":"Woman","t":"…"}] or a
    talk [{"s":"Speaker","t":"…"}]; `q` = the written question; `k` = Korean translation of the script.
  - Part 5 (`grammar` / `vocab`): one sentence with a blank `-------`.
  - Part 6: a short text with numbered blanks as a passage, questions refer to it.
  - Part 7 (`reading`): questions about `reading` or a passage (emails, notices, ads, articles, chats).
- Study units: 10 exercises = at least 2 listening (Part 1–4, often built on the unit's dialogue theme),
  at least 4 Part 5/6, at least 2 Part 7 on the unit's reading.
- Reviews: 20–25 items mixing all parts. Mock tests: "Listening" (Part 1–4, about 40%) and "Reading"
  (Part 5–7) sections, 40–45 questions, minutes 60 (300/450) or 75 (600–900).
