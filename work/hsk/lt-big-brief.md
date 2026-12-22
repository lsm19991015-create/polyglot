# Full-size level tests: HSK 6급 and TOEIC 실전 (200 questions) — writing brief
Repo /home/user/polyglot. Do NOT run git, no real build. Create only your files. Rules for quality, keys, explains, checks:
- HSK6 → /tmp/claude-0/s/058808953152/scratchpad/lt5x5/hsk-brief.md (its "Quality rules"); model file lt/zh/HSK5/e1.json. 
- TOEIC → /tmp/claude-0/s/058808953152/scratchpad/toeic-lt-brief.md; model file lt/en/B2/e4.json (question wording, script labels, explain, k).
These rules hold fully: options.indexOf keys, one defensible answer, facts agree, no repeated situations (inside the round, other rounds and levels, books/), explains
quote the exact clue in Korean and never cite option numbers/letters (except TOEIC Part 1 "(A)" style as in the model), even answer spread without cycles,
gap-fill/order items without a second right answer; the shown order of an ordering item never equals the answer.

## HSK6 — lt/zh/HSK6/e<N>.json, 110 questions: listen 50, read 50, write 10. HSK 1–6 vocabulary (~5,000), clearly harder than HSK5.
- listen 50: (1) 15 × short text 60–110 characters (joke, fact, advice, story), q "들은 내용과 일치하는 것을 고르세요.", four Chinese statements, one agrees;
  (2) 15 = 3 interviews (350–450 characters, host 女/男 + guest 男/女, several turns) × 5 questions; (3) 20 = 6 talks/stories (200–320 characters):
  4 with 3 questions, 2 with 4 questions. A set's script is repeated in each of its questions.
- read 50: (1) 10 × 病句: q "다음 중 틀린 문장(病句)을 고르세요.", options = four sentences of 20–50 characters, exactly one faulty (vary: 搭配不当, 成分残缺, 语序不当, 重复多余,
  句式杂糅, 前后矛盾); the other three must be flawless; explain names the fault and gives the corrected form;
  (2) 10 × cloze with 3–5 blanks in a text of 60–130 characters: q "빈칸에 들어갈 말을 순서대로 바르게 묶은 것을 고르세요.\n<text with ______>", options like "掌握　规律　从而　精确";
  each option set must fail in at least one blank for a clear reason;
  (3) 10 = 2 passages (380–500 characters) with five numbered gaps "（1）______" each: q "빈칸 (1)에 들어갈 가장 알맞은 문장을 고르세요.", options = clauses;
  (4) 20 = 5 passages of 450–650 characters × 4 questions (detail, inference, word meaning, title/main idea).
- write 10: (1) 5 × best 缩写: passage (300–450 characters, one per question, 5 passages) and q "다음 글을 가장 잘 요약한 것을 고르세요.", options = summaries of 60–110 characters; wrong ones
  distort a fact, add an opinion or miss the main event; (2) 5 × q "제시된 표현을 바르게 사용한 문장을 고르세요: <成语/书面语>" (one right, three clear misuses).
Classical stories in your own words; popular science facts you are sure of.

## TOEIC full test — lt/en/F/e<N>.json, 200 questions as the real test
Sections: {"id":"listen","name":"Listening (LC)","group":"listen"} 100 = Part 1 6 · Part 2 25 · Part 3 39 (13 conversations × 3; at least 2 with three speakers; the last 3 sets
with a short graphic described in the question text) · Part 4 30 (10 talks × 3; last 2 sets with a graphic);
{"id":"read","name":"Reading (RC)","group":"read","passages":[…]} 100 = Part 5 30 · Part 6 16 (4 texts × 4, one sentence-insertion each) · Part 7 54 (29 on 10 single
passages of 2–4 questions, 25 on 5 double/triple sets × 5: put the two or three texts of a set in ONE passage string, separated by a blank line and "———").
Part 2 has 4 options as in the model. Difficulty mix like a real test: about 25% easy (300–450), 40% medium (600), 25% hard (750), 10% very hard (900), spread, each part easy → hard.
Work part by part and save the JSON after each part. Halves may be written by two agents: then write lt/en/F/part-e<N>-listen.json / part-e<N>-read.json
({"section":{…}}) in YOUR HELPER FOLDER, not in the repo.
