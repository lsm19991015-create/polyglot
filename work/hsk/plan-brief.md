# HSK 4·5·6급 textbooks — planning brief (syllabus + vocabulary plan)

Repo /home/user/polyglot. Do NOT run git. Read books/SPEC.md, books/zh/HSK3/syllabus.json (shape, tone, `part` names) and skim the grammar
and vocab of books/zh/HSK1–HSK3 (dump them with a script).

Produce for each level L in HSK4, HSK5, HSK6:
1. books/zh/<L>/syllabus.json — same shape as HSK3: title "HSK 4급 종합 교재" etc., intro (Korean, ~200자, say what the book covers), 50 units
   {no, part, title, goal, grammar[], vocabTheme, scene, readingTopic}. 5 parts of 10 units ("1부 · …"). Korean titles/goals.
   - grammar: HSK4 2–3 points per unit, HSK5 and HSK6 3 points per unit. Real test points of that level, easy → hard, related points together.
     HSK4: complements in depth, 把/被/使/让, 连…也, 即使…也, 尽管, 不但…而且, 既然, 于是, 甚至, 究竟/到底, 却/倒, 随着, 对于/关于/至于-type prepositions,
     是…的, 双重否定, near-synonym pairs (以为/认为, 经常/往往, 刚/刚才 …) …
     HSK5: written-style connectives (以便, 以免, 从而, 何况, 假如, 除非, 与其…不如, 宁可…也不), 以…为…, 由/凭/趁/按照/根据, 所-patterns, separable verbs,
     quasi-prefix/suffix (性/化/率), rhetorical questions, near-synonym discrimination, word collocations …
     HSK6: formal/written grammar (之所以…是因为, 固然, 况且, 鉴于, 以致/以至于, 尚且…何况, 倘若, 乃至, 无非, 岂, 何尝, 未免, 不外乎, 为…所…, 则, 乃, 勿),
     病句 types (成分残缺, 搭配不当, 语序不当, 重复多余, 前后矛盾, 句式杂糅) spread through the book as grammar points, 成语/惯用语/俗语 groups, 语体 (口语/书面), 缩写 skills …
     These lists are hints, not limits. No grammar point may appear twice in the three books, and none may just repeat an HSK1–3 point
     (a deeper use of an old form is fine when the pattern text says what is new).
   - goal names what the learner can do; scene is a concrete place+situation; readingTopic is a concrete text (type + content).
     All 150 scenes and 150 reading topics differ from each other and from HSK1–3 and from the situations in lt/zh/HSK4, lt/zh/HSK5.
     Reading topics: HSK4 daily life and work, HSK5 also culture, science, psychology, business, HSK6 also essays, history, classical stories,
     popular science, social topics. Nothing political, religious or adult.
2. /tmp/claude-0/s/058808953152/scratchpad/hsk/vocab-<L>.json — {"1":["词",…20],…,"50":[…]}: the 20 words each unit teaches, fitting its vocabTheme,
   scene and reading topic. Words of that HSK level (HSK4: the level-4 list first; then useful level-4 theme words). No word repeated across the three
   books or with the vocab of books/zh/HSK1–3 (check by script; a word taught in HSK1–3 is not allowed). Mix parts of speech:
   at least 6 verbs/adjectives and 2 adverbs/connectives/abstract nouns per unit, not only things. HSK6: include 4–6 成语/fixed expressions per unit
   from unit 11 on.
Work level by level (write HSK4 fully, then HSK5, then HSK6) so that writers can start on HSK4 early.
Finish with a script check: 50 units each, 20 words each, 0 repeated words, 0 repeated grammar strings, 0 repeated scenes/readingTopics.
Keep helper scripts in /tmp/claude-0/s/058808953152/scratchpad/hsk/plan/. Report in ≤8 lines.
