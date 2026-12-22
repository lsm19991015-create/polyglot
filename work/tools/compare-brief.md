# Grammar dictionary: "헷갈리는 문형 비교" (confusing patterns side by side)
Repo /home/user/polyglot. Do NOT run git, no real build. Create only books/compare/<lang>.json. Helper scripts only in your own folder under
/tmp/claude-0/s/058808953152/scratchpad/tools/ (named in your task).
Source: the grammar points of the textbooks books/<lang>/<level>/uNN.json (dump pattern, meaning, level, unit with a script first).
Write 24 groups per language: sets of 2–4 patterns that learners really mix up, spread over all levels (easy → hard), each pattern taught in our books.
Shape:
{"groups":[{"id":"は-が","title":"は와 が","level":"N5",
  "items":[{"pattern":"<text as in the book>","ref":"N5/3","use":"when to use it, 1–2 sentences","t":"example sentence","k":"translation"}],
  "point":"2–4 sentences: the deciding difference and how to choose quickly",
  "quiz":[{"q":"sentence with （　　）","options":["…","…"],"answer":0,"explain":"1–2 sentences"},{…}]}]}
- "ref" = level folder/unit number where the point is taught (must exist and really teach it); "level" = the highest level among the items.
- quiz: 2 per group, options = 2–4 of the group's own forms; exactly ONE is acceptable to a native speaker (check hard: many pairs are interchangeable —
  build a context that rules the others out). Place options first, answer = index of the right one; spread positions.
- ja / en / zh: title, use, k, point, explain in Korean (합니다체); t, q, options in the studied language.
- ko (learners are foreigners): title Korean; use, k, point, explain each as {"en":"…","ja":"…","zh":"…","ko":"…"} (k without "ko"); t, q, options Korean.
- New example sentences (not copied from the books), natural, within the level. No doubtful rules: if usage varies among natives, say so. Nothing political, religious, adult.
Check by script: refs exist, 24 groups, answer indexes, unique ids. Then re-solve every quiz once. Report in ≤5 lines, saying plainly what you did not check.
