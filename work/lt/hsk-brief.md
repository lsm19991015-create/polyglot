# HSK 4급 / HSK 5급 level tests — writing brief

Repository: /home/user/polyglot. Do NOT run git. Only create the files you are assigned:
lt/zh/<HSK4|HSK5>/e<N>.json. Helper scripts go only in your own folder under the scratchpad (given in your task).
Audience: Korean learners of Chinese. Test text is simplified Chinese; explanations and translations are Korean.

Read first: lt/zh/HSK3/e1.json (exact JSON shape, tone of `explain` and `k`) and lt/build.cjs (validator).
Study the shape of a real HSK (6-level system, the one the site uses) but write everything new: never copy
real exam items or textbook sentences.

File: {"n":N,"sections":[listen, read, write]}, 1-space indent, no "minutes" key.
Sections: {"id":"listen","name":"듣기","group":"listen","exercises":[…]},
{"id":"read","name":"독해","group":"read","passages":[{"text","k"}],"exercises":[…]},
{"id":"write","name":"쓰기","group":"write","exercises":[…]}.
Each exercise: "q", 4 distinct "options", "answer" (0–3), "explain" (Korean); listening adds "script"
[{"s":"男"|"女"|"","t":"…"}] and "k" (Korean translation of the script); passage questions add "passage" (index).
Each passage is used by at least one question, and its questions are consecutive.

## HSK4 — 100 questions (45 / 40 / 15), HSK 1–4 vocabulary (~1,200 words)
- listen 45: (1) 10 × q "들은 내용과 맞는 문장을 고르세요." — a 2–3 sentence statement, options are full Chinese sentences;
  (2) 15 × two-line dialogue + Chinese question; (3) 14 × four/five-line dialogue + question;
  (4) 6 × short monologue (60–110 characters), 3 monologues with 2 questions each (repeat the same script in both).
- read 40: (1) 10 fill the blank "______" (5 single sentences, 5 A/B dialogues), word options;
  (2) 10 sentence ordering: q = "다음 문장을 순서에 맞게 배열한 것을 고르세요.\nA …\nB …\nC …" with options like "B-A-C"
  (exactly one coherent order; no other option may also read naturally);
  (3) 20 comprehension on passages of 60–160 characters: 14 passages with 1 question, 3 passages with 2 questions.
- write 15: (1) 10 word ordering: q "다음 단어들을 올바른 어순으로 배열한 문장을 고르세요: a / b / c …" (only ONE of the options may be
  grammatical — word order that a native speaker would also accept is not a distractor);
  (2) 5 × q "제시된 단어를 바르게 사용한 문장을 고르세요: <word>" — one correct sentence, three with clear misuse.

## HSK5 — 100 questions (45 / 45 / 10), HSK 1–5 vocabulary (~2,500 words), clearly harder than HSK4
- listen 45: (1) 20 × two-line dialogue + question (tone, inference, relationship, place, attitude);
  (2) 10 × four/six-line dialogue + question; (3) 15 on monologues/stories of 130–220 characters:
  5 monologues × 3 questions (repeat the same script).
- read 45: (1) 15 cloze: 4 passages (150–250 characters) with numbered blanks "（1）______"; q = "빈칸 (1)에 들어갈 가장 알맞은 것을
  고르세요."; mostly words, at least 3 whole clauses; (2) 10 × passage of 80–140 characters, q "다음 글의 내용과 일치하는 것을 고르세요.";
  (3) 20 on 5 passages of 300–450 characters, 4 questions each (detail, inference, word meaning in context,
  main idea/title).
- write 10: (1) 8 word ordering as above, longer sentences (把/被, complements, 对…来说, 使, 以…为 …);
  (2) 2 × q "다음 단어들을 모두 사용하여 가장 자연스럽게 쓴 글을 고르세요: w1 / w2 / w3 / w4 / w5" — options are 2–3 sentence mini-texts
  (40–80 characters); wrong ones have a clear grammar, collocation or logic error.

## Quality rules (each one was broken before and cost a full proofreading round)
1. ANSWER KEYS. Store the correct option's text, place it, then set answer = options.indexOf(correct). After writing the file,
   print every item as: number | keyed option | explain — and READ them all. Off-by-one keys happened 100+ times before.
2. Exactly one defensible answer. A distractor a native speaker would accept is an error. Test each distractor.
3. Facts (names, times, prices, sums, weekdays) must agree between script/passage, options, explain and `k`.
4. Answers spread evenly over 0–3 in every section (no position over 35%), no visible pattern.
5. explain (Korean, 1–3 sentences): quote the Chinese clue, say why the key is right and why the tempting distractors are wrong.
   Quote real text exactly. Never refer to options by number or letter.
6. No repeated situation, sentence or passage inside your file, and none taken from the other HSK tests
   (grep lt/zh and books/zh for distinctive phrases). Your task gives you a topic pool for your round: stay in it.
7. Level: words above the level only when the text explains them. Natural modern Mandarin; correct measure words and 了/过/着.
8. `k` is a natural Korean translation, with 남:/여: for dialogues as in HSK3.
9. Invented people; no real companies; nothing political, religious or adult. State only general knowledge you are sure of.
10. Option length must not give the answer away.

Verify: `node lt/build.cjs --check` (from the repo root) → no error lines for your file (other agents may be mid-write).
Then re-read the whole file once as a test-taker, solving each item without looking at the key.
Report in at most 6 lines: counts per part, answer spread, anything uncertain.
