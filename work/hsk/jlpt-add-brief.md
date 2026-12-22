# JLPT level tests: fill up to the real exam size
Repo /home/user/polyglot. Do NOT run git, no real build (only `node lt/build.cjs --check`). Helper scripts only in your own folder under
/tmp/claude-0/s/058808953152/scratchpad/hsk/ (named in your task). Read first: /tmp/claude-0/s/058808953152/scratchpad/lt5x5/proof-brief.md and all five rounds of your
level lt/ja/<LEVEL>/e1–e5.json (dump compactly).
APPEND ONLY: new items go at the END of the section's `exercises`, new passages at the end of its `passages`. Never change, move or delete an existing item or passage:
learners' answers are saved by section and position. Same JSON fields, question wording and explain style (Korean 합니다체) as the items already there. minutes unchanged.
Add per round:
- N1 (+14): 문자·어휘 3 (읽기 1, 文脈 1, 言い換え 1) · 문법 1 · 독해 4 (four new short texts of 180–230 characters, one question each) · 청해 6 (概要理解 2 on a short talk,
  即時応答 2, 統合理解 2: longer conversation comparing 3–4 choices)
- N2 (+21): 문자·어휘 8 (쓰기 1, 語形成 2: prefix/suffix/compound gap, 言い換え 2, 使い方 3) · 문법 3 (one new cloze text of 200–300 characters with three numbered gaps, as a passage of
  the section) · 독해 3 (three new short texts of 180–230 characters, one question each) · 청해 7 (概要理解 2, 即時応答 3, 統合理解 2)
- N3 (+13): 문자·어휘 5 (읽기 2, 쓰기 1, 文脈 2) · 문법 2 (one new cloze text of 150–220 characters with two numbered gaps, as a passage) · 독해 2 (two new short texts of 120–180
  characters, one question each) · 청해 4 (課題理解 1, ポイント理解 1, 発話表現 1, 即時応答 1)
- N4 (+5): 문법 1 · 청해 4 (課題理解 1, ポイント理解 1, 発話表現 1, 即時応答 1). N4 texts keep the word spacing of the existing items.
Quality: exactly one defensible answer (try each distractor as a native speaker); the point fits the level; no word, grammar point, situation or sentence already used in any of
the five rounds, in books/ja/<LEVEL> tests t1–t5, or in your other rounds (grep); invented people and places; facts agree between script, options, explain, k; explains quote the clue,
say why the tempting option is wrong, never cite option numbers. Listening: `script` lines {s,t}, `k` Korean translation with 남:/여:. In 即時応答 the other three replies must
really fail. Answers of the added items spread 0–3, key not always the longest option.
Place options first, then answer = options.indexOf(correct). Print keyed option + explain of every new item and READ them. Before you start save a copy of the original files in your
folder and at the end prove with a script that every old item and passage is unchanged and in the same position.
Report in ≤7 lines: counts per round, check result, what you did not check.
