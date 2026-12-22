# Polyglot TOEIC level test brief

Repository: /home/user/polyglot. You write TOEIC-style level tests for Korean learners as JSON files
lt/en/<LEVEL>/e<N>.json. Do NOT run git. Only create/edit your assigned files. Helper scripts go in your
own new folder under /tmp/claude-0/s/058808953152/scratchpad/.

Read first:
- /tmp/claude-0/s/058808953152/scratchpad/toeic-brief.md (textbook brief: levels, English level, Part
  formats, explain rules, the notes at its end — all apply here too).
- Format model: lt/zh/HSK2/e1.json (structure). Also look at one finished TOEIC book test for style:
  books/en/<LEVEL>/t1.json if it exists, else books/en/A1/t1.json.
- lt/build.cjs (validator).

File format: {"n":N,"sections":[LC,RC]}
- LC: {"id":"lc","name":"Listening (LC)","group":"listen","exercises":[20 questions]}
  Every LC question has "script" (list of {"s":speaker,"t":English line}) and, for Part 3/4, "k" = Korean
  translation of the script. Order: Part 1 ×3, Part 2 ×7, Part 3 ×6, Part 4 ×4.
  - Part 1: q = "Part 1 · 사진 설명을 읽고, 들리는 문장 중 사진을 가장 잘 묘사한 것을 고르세요.\n사진: …(Korean)",
    script = four lines "(A) …" … "(D) …" (s = "M" or "W"), options ["(A)","(B)","(C)","(D)"].
  - Part 2: q = "Part 2 · 질문이나 말을 듣고 가장 알맞은 응답을 고르세요.", script = one spoken line,
    options = four written English responses (no letter prefixes).
  - Part 3: each question has its OWN short conversation (3–6 lines, 2–3 speakers) in "script"; q = Korean
    instruction + English question, e.g. "Part 3 · 대화를 듣고 질문에 답하세요.\nWhat will the woman do next?"
  - Part 4: each question has its own short talk (announcement, voicemail, tour, ad…, 3–5 lines, one
    speaker); q = "Part 4 · 담화를 듣고 질문에 답하세요.\n<English question>".
  Speakers: use "M"/"W" or names consistently; the English question must match the speakers' genders.
- RC: {"id":"rc","name":"Reading (RC)","group":"read","passages":[…],"exercises":[20 questions]}
  passages: [{"text":English,"k":Korean translation}]. Order: Part 5 ×10 (single-sentence blank, "-------"),
  Part 6 ×4 (one passage with 4 blanks marked "(1) -------" … "(4) -------"; each question says
  "Part 6 · 지문의 빈칸 (n)에 들어갈 가장 알맞은 말을 고르세요." and has "passage":0),
  Part 7 ×6 (two or three further passages — e.g. email, notice, ad, chat — 2–3 questions each, with
  "passage": index).
- Every question: "q", 4 distinct "options", "answer" 0–3, Korean "explain" (why the key is right and why
  the most tempting distractor is wrong; quote option text, never letters except Part 1).
  Answers spread evenly over 0–3 in each section (no position more than 7× in a section of 20).

Difficulty per LEVEL (match the book of the same level; reading lengths per toeic-brief):
A1 = TOEIC 300 (basic everyday/office English, short sentences), A2 = 450, B1 = 600, B2 = 750,
C1 = 900 (real-exam difficulty: subtle Part 5 traps, inference/NOT questions, two-passage questions).
The test should tell whether a learner has reached that score band: mix about 30% easier, 50% on-level,
20% harder items.

Different rounds of the same level must not repeat sentences, situations or names; don't copy textbook
exercises. Invented names/companies only; nothing political, religious or adult.

Verify: `node lt/build.cjs --check` (run from /home/user/polyglot) → 0 errors. Re-read every question:
exactly one defensible answer; every fact in a script/passage agrees with its questions and explains.
Report in at most 5 lines.

IMPORTANT: if you shuffle options to spread answer positions, recompute "answer" so it still points at the option the explain argues for. Check every item at the end (keyed option text == the option the explain calls correct). A proofreader found 40 wrong keys in one test caused by this.

Lessons from rounds 1–3 (rounds 4 and 5 must avoid all of these):
- Set answer = options.indexOf(correctText) after placing options; then print keyed option + explain for every item and READ them.
- Most proofreading work was replacing situations already used in another round, level or textbook. Before writing, list the
  situations of lt/en/*/e*.json and avoid them. Worn-out ones: printer/copier out of paper, museum or factory tour, dentist/clinic
  voicemail, gym membership, library hours, coworking space, flight/ferry/train delay, elevator inspection, bridge closure,
  job interview email, shoe/coat sale, cooking class, bakery opening, venue rental rates, broken projector, catering headcount.
- Phone calls open with the answering side's greeting. No person name twice in a round. No real company names.
- Part 5 distractors: reject any that a native speaker would accept (also British usage).
- Run: node /tmp/claude-0/s/058808953152/scratchpad/lt5x5/check.cjs lt/en/<LEVEL>/e4.json  (repeats, spread, key hints).
