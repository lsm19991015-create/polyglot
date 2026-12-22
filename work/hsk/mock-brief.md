# Textbook mock tests (모의고사 3–5) — writing brief

Repo /home/user/polyglot. Do NOT run git, no real build (only --check). Create only your files books/<lang>/<LEVEL>/tN.json.
Goal: every textbook gets 5 mock tests; tests 1–2 exist. The new tests must have EXACTLY the structure of t1.json of the same book: same keys, section names,
number of exercises per section, order and mix of question types, number and length of passages, minutes, instruction wording, language of
explain/k ("title":"모의고사 3", "no":"t3"; title_en likewise where t1 has it). Read first: books/SPEC.md, all of t1.json, t2.json of your book, and the book's
syllabus.json (test points must come from all five parts of the book; spread them: t3, t4, t5 test different points).
English books also: /tmp/claude-0/s/058808953152/scratchpad/toeic-brief.md.

Quality rules (each was broken before)
1. KEYS: place the options, then answer = options.indexOf(correct). At the end print keyed option + explain for every item and READ them all.
2. Exactly one defensible answer: test every distractor as a native speaker would (particles, near-synonyms, orderings). Ordering items: only one natural order,
   and the shown order must not be the answer.
3. Facts agree between passage/script, question, options, explain and k.
4. No sentence, passage or situation repeated from t1–t2, the book's units and reviews, or lt/<lang>/ (grep distinctive phrases), nor inside your three tests.
   Nothing copied from real exam papers or published books.
5. Level: grammar and vocabulary of that book; nothing above it unless guessable. Difficulty like t1/t2.
6. explain: 1–3 sentences, quotes the clue exactly, says why the key is right and why the tempting option is wrong, never cites option numbers or letters.
7. Answers spread evenly over 0–3 in each section, no visible cycle; option length does not give the key away.
8. Natural modern language; natural translations; invented people and companies; nothing political, religious or adult; only facts you are sure of.
9. Passage questions carry "passage": index; every passage is used.
Work test by test (write, build JSON, check, then the next). Helper scripts only in your own folder under
/tmp/claude-0/s/058808953152/scratchpad/hsk/ (named in your task).
Verify: `node books/build.cjs <lang>/<LEVEL> --check` → no ERROR/warn for your files. Then re-solve each test once as a test-taker.
Report in ≤6 lines, saying plainly what you did not check.

Korean (TOPIK) books: explain and k are ENGLISH, "title_en" present; Japanese/Chinese/Korean explanations are made later from yours, so do not add them.
Match the book's grade strictly: grammar first taught in a higher TOPIK book must not appear in blanks, scripts or options.
