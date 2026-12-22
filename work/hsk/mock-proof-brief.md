# Proofreading textbook mock tests (t3–t5)
Repo /home/user/polyglot. Do NOT run git, no real build. Edit only the files you are given, in place, keeping format; never rerun a writer's generator script; no stray files in the repo.
The writer's rules: /tmp/claude-0/s/058808953152/scratchpad/hsk/mock-brief.md (English also toeic-brief.md in the scratchpad root). Model: t1.json and t2.json of the same book.
Read EVERY question as a test-taker and solve it before looking at the key. Then check and fix:
1. key = your answer = what the explain argues for; 2. exactly one defensible answer (try each distractor; ordering items: no second natural order, shown order ≠ answer;
"wrong/right use" items: the wrong ones must be really wrong); 3. facts and arithmetic agree between passage/script, question, options, explain, k;
4. natural language at the book's level, nothing above it (syllabus of this and the next book), points from all parts of the book, no point tested twice in a test;
5. explain quotes exactly, gives the real reason, never cites option numbers/letters (TOEIC Part 1 letters excepted); translations natural and complete;
6. no situation, sentence or passage repeated within the test, among t1–t5, in the book's units/reviews or in lt/<lang> (grep distinctive phrases; replace real repeats);
7. passage questions carry a valid `passage` index and every passage is used; same structure and counts per section as t1; 8. answers spread over 0–3 without a visible cycle,
key not the longest option in most items; 9. distractors plausible, not absurd or plain reversals.
At the end: `node books/build.cjs <lang>/<LEVEL> --check` → no ERROR/warn for your files; print keyed option + explain of every item and read the list once more.
Report in ≤9 lines: wrong keys found (count), main fixes per file, anything unresolved, and any item not read.
