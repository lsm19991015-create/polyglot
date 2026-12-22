# HSK 4·5·6급 textbooks — reviews (r1–r5) and mock tests (t1–t5)
Repo /home/user/polyglot. Do NOT run git, no real build (only --check). Create only your files in books/zh/<L>/. Helper scripts only in your own folder under
/tmp/claude-0/s/058808953152/scratchpad/hsk/ (named in your task).
Read first: books/SPEC.md (review unit, mock test), books/zh/HSK3/r2.json and t3.json (shape and tone), books/zh/<L>/syllabus.json, all units your file covers
(dump them compactly), write-brief.md and its Quality rules in the same scratchpad folder (they all apply).

Review rN ("no":"rN","title":"1~10과 복습" …,"covers":[a,b]): `summary` = every grammar point of the ten units in order {pattern, meaning} copied from the unit files;
20 exercises: 3 listening-script, 6 grammar (each a different unit), 5 vocab (words of those units), 2 order, 2 usage/病句, 2 reading on one NEW short text placed in `q` (80–160 characters).
Every unit is covered by at least one item. New sentences: nothing copied from the units.

Mock test tN ("minutes": HSK4 60, HSK5 70, HSK6 80; exactly 45 exercises; section names in Korean): {"name":"듣기"} 12 listening-script items (HSK4: 6 two-line dialogues, 3 longer
dialogues, 3 on one monologue with the script repeated; HSK5–6: 4 short, 4 on one interview, 4 on one talk), {"name":"어휘·문법"} 15 (HSK4: 10 选词填空/grammar, 3 order, 2 usage;
HSK5: 9 + 3 + 3; HSK6: 6 multi-blank 选词填空, 6 病句 "다음 중 틀린 문장(病句)을 고르세요.", 3 usage), {"name":"독해"} 18 with 5–6 passages {text, p, k}: `p` "" (no pinyin in tests),
passage length HSK4 100–200, HSK5 200–350, HSK6 300–500 characters; HSK6 includes one cloze passage with 4 missing clauses.
Test points spread over all five parts of the book; the five tests of a book differ in points, situations and passages, and repeat nothing from lt/zh, books/zh or each other.
Listening items: `script` [{"s":"男"|"女"|"","t"}], Chinese question in `q` after a Korean instruction line, `k` = Korean translation of the script.
Keys: place options, then answer = options.indexOf(correct); print keyed option + explain of every item and READ them. Even spread per section, no cycle. Explains in Korean, quote the clue,
say why the tempting option is wrong, no option numbers.
Verify: `node books/build.cjs zh/<L> --check` → no ERROR/warn for your files; `node /tmp/claude-0/s/058808953152/scratchpad/hsk/check.cjs <files>`. Re-solve once.
Report in ≤6 lines, saying plainly what you did not check.
