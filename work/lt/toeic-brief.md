# Polyglot TOEIC textbook writing brief (shared by all writers)

Repository: /home/user/polyglot. You write JSON files for an English (TOEIC) textbook for Korean learners.
Do NOT run git. Only create/edit the files you are assigned. Keep helper scripts in your own new,
uniquely named folder under /tmp/claude-0/s/058808953152/scratchpad/.

Read first:
- books/SPEC.md — whole file, especially the last section "English books = TOEIC books" (mandatory).
- The level's syllabus books/en/<LEVEL>/syllabus.json — follow your units exactly (unit `title` = syllabus
  title, `title_en`, `goal`, every listed grammar point as one `grammar` item, `scene` for dialogue.scene,
  readingTopic for the reading).
- Format model: books/ko/TOPIK3/u01.json (structure only; there the languages are reversed). For ENGLISH books:
  studied text (examples `t`, dialogue `t`, reading `text`, vocab `w`, options) is English; `k`, `goal`,
  `meaning`, `explain`, `dialogue.scene`, exercise instruction lines and reading `title` are KOREAN.
  `p` = "" and vocab `r` = "". vocab `k` = Korean with part of speech, e.g. "(동) 배송하다", "(명) 송장".
  Also add "title_en" (English) to each unit file.

Levels (folder → target score): A1=TOEIC 300, A2=450, B1=600, B2=750, C1=900.
Reading length (words): A1 80–120 · A2 120–180 · B1 180–260 · B2 250–350 · C1 330–450.

Unit content:
- grammar: the syllabus items (2–3), each with Korean `meaning`, Korean `explain` of 4–7 sentences
  (form, use, TOEIC point — what Part 5 traps look like, common Korean-learner mistakes; mark wrong forms ×),
  4 English `examples` in TOEIC-like business/daily contexts with natural Korean `k`.
- vocab: exactly 20 TOEIC words/phrases for the vocabTheme, used in the dialogue/reading/exercises, no duplicates.
- dialogue: 8–12 lines, 2–3 speakers (English names/titles, varied backgrounds), natural spoken English for the
  scene, using the unit grammar; `scene` in Korean naming every speaker.
- reading: a TOEIC Part 7 style text (email/notice/ad/article/chat…) per readingTopic; Korean `title`
  (e.g. "이메일: 배송 지연 안내"), full natural Korean `k`.
- exercises: exactly 10 with TOEIC part types (see SPEC): at least 2 listening (`type":"listening-script"`,
  with `script` and, for Part 3/4, `k` = Korean translation of the script), at least 4 Part 5/6, at least 2
  Part 7 on the unit reading (`type":"reading"`). First line of `q` = Korean instruction with the part,
  e.g. "Part 5 · 빈칸에 들어갈 가장 알맞은 말을 고르세요.\nThe package will be delivered ------- Friday."
  Use "-------" for blanks. Part 1: q = "Part 1 · 사진 설명을 읽고, 들리는 문장 중 사진을 가장 잘 묘사한 것을 고르세요.\n사진: …(Korean)",
  script = four statements "(A) …" … "(D) …", options ["(A)","(B)","(C)","(D)"].
  Part 2: script = one spoken question/statement; options = four written English responses.
- explain (Korean): why the answer is right AND why the most tempting wrong option is wrong; quote the
  keyed option text. Exactly one defensible answer. Answers spread over 0–3 (no position more than 4×).

Quality: correct, natural, level-appropriate English (no grammar beyond the level in the 300/450 books except
fixed phrases); natural Korean translations; no copying from real TOEIC papers or textbooks; invented
company/person names; nothing political, religious or adult; gender-neutral Korean/English where gender
is not stated.

Verify before finishing: `node books/build.cjs en/<LEVEL> --check` → 0 errors and no warnings for your files.
Re-read every English sentence and every exercise (answer index points at the right option; no second
defensible option). Report in at most 6 lines.

Note: the site numbers options 1–4. Only Part 1 options are the letters "(A)"–"(D)". In explains of all
other parts, refer to options by quoting their text, never by letter or number.
Part 2–7 options must NOT start with "(A)"/"(B)"… prefixes — just the response text.
In if-/when-clauses about the future use the present tense (×If you will be late). Don't mark acceptable
English with × in grammar notes.
IMPORTANT (most frequent error so far): every fact shared by the dialogue, the reading and the listening
scripts (numbers, prices, dates, days, names, places, room names, sizes, durations) must be identical.
Write the reading first, then derive the dialogue and scripts from it, and check them against each other.

IMPORTANT: if you shuffle options to spread answer positions, recompute "answer" so it still points at the option the explain argues for. Check every item at the end (keyed option text == the option the explain calls correct). A proofreader found 40 wrong keys in one test caused by this.
