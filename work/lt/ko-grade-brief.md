# 한국어 급별 시험 (one-grade Korean tests) — writing brief

Repo /home/user/polyglot. Do NOT run git. Create only the files assigned to you: lt/ko/L<grade>/e<N>.json (L1 = 1급 … L6 = 6급).
Helper scripts only in your own scratchpad folder (given in the task).
These are practice tests with questions of ONE grade only (the real TOPIK mixes grades). Learners are foreigners; everything a
learner reads or hears in the test is Korean; explanations exist in four languages.

Read first: lt/ko/I/e1.json (grades 1–2) or lt/ko/II/e1.json (grades 3–6) for exact JSON shape and tone; lt/build.cjs (validator);
books/ko/TOPIK<grade>/syllabus.json for the grammar and vocabulary range of the grade (test points = that grade's grammar;
easier grammar is fine around it; nothing above it unless guessable).

File: {"n":N,"sections":[
 {"id":"listen","name":"듣기","group":"listen","exercises":[20]},
 {"id":"read","name":"읽기","group":"read","passages":[{"text","k"}],"exercises":[20]}]}   1-space indent, no "minutes".
Exercise: "q" (Korean instruction in TOPIK style, plus the item), "options" (4 different, Korean), "answer" 0–3,
"explain" (English), "explain_ja", "explain_zh", "explain_ko", and for listening "script":[{"s":"남자"|"여자"|"","t"}] + "k" (English
translation of the script). Passage questions: "passage": index, consecutive; passage "k" = English translation. Use exactly the same
speaker labels and blank style "(　　)" as the model file.

Question mix
- L1, L2: listening — 이어지는 말 5, 장소 3, 화제 3, 들은 내용과 같은 것 7, 중심 생각/이유 2;
  reading — 화제 3, 빈칸(조사·어미·어휘) 8, 안내문·메시지에서 맞지 않는 것 2, 내용과 같은 것 3, 순서 배열 1,
  지문 세트 1개(빈칸 + 내용) … up to 20 (3 more from sets).
- L3, L4: listening — 이어지는 말/행동 5, 내용과 같은 것 6, 중심 생각 3, 두 문제 세트 3개(6);
  reading — 문법 빈칸 4, 비슷한 의미의 표현(【 】) 3, 무엇에 대한 글/내용 일치(광고·안내·기사) 4, 순서 배열 2, 지문 세트 7.
- L5, L6: listening — 중심 생각·의도·태도 5, 내용 일치 5, 강연·대담·뉴스 세트 5개(10);
  reading — 문법·어휘 빈칸 3, 비슷한 의미 2, 신문 기사 제목 2, 지문 속 빈칸(내용 추론) 4, 문장이 들어갈 곳 2, 지문 세트 7
  (주제, 목적, 태도, 심정, 내용 일치). L6 texts: abstract/academic/social topics, longer and denser than L5.
Script/passage length: L1 1–3 short lines / 30–80자 · L2 2–4 lines / 60–120자 · L3 4–6 lines / 120–200자 ·
L4 150–280자 · L5 250–400자 · L6 350–550자 (passages; talks slightly shorter).
A set's script is repeated in each of its questions.

Quality rules (each was broken before)
1. KEYS: place options, then answer = options.indexOf(correct). Print keyed option + explain_ko for every item and READ them all.
2. Exactly one defensible answer; a native speaker must reject every distractor. Similar-meaning and ordering items need extra care.
3. Facts agree between script/passage, options and all four explains. Four explains say the same thing.
4. Explains: 1–3 sentences, quote the Korean clue exactly (「…」 as in the model), why the key is right, why the tempting one is wrong,
   never "번호". explain_ko in plain 합니다체 Korean — not a definition that just repeats the word.
5. Answers evenly spread (5/5/5/5 per section), no visible cycle.
6. Vary situations INSIDE the file (at most two items per topic) and never reuse situations/sentences of lt/ko/* or books/ko/*
   (grep distinctive phrases). Stay in the topic pool given in your task.
7. Natural contemporary Korean, correct spacing and spelling; polite level fits the situation; invented people and companies;
   nothing political, religious or adult; only facts you are sure of.
8. Option lengths must not give the key away.

Verify: `node lt/build.cjs --check` and
`node /tmp/claude-0/s/058808953152/scratchpad/lt5x5/check.cjs lt/ko/L<g>/e<N>.json` (its "key?" lines are only hints).
Then re-solve the file once as a test-taker. Report in ≤6 lines: counts, spread, anything uncertain, and say plainly what you did not check.

Added after round 1–2
9. 순서 배열 items: never print the parts in the correct order; the shown (가)(나)(다)(라) order must not equal the answer.
10. Rounds already written or being written (stay out of these situations; open the finished files of your grade and read them):
 L1 r1 자기소개·쇼핑·음식·날씨·하루 / r2 가족·교통·주말·전화·학교 / r3 생일·집과 방·위치·취미·계절 / r4 공항·은행과 우체국·운동·약속·물건 / r5 시장·학교 행사·여행·직업·고향
 L2 r1 병원·옷 교환·여행 준비·취미·약속 변경 / r2 이사·택배·선물·운동·길 안내 / r3 식당 예약·영화와 콘서트·아르바이트·기숙사·날씨와 계획 / r4 미용실·분실물·요리 배우기·기차 여행·건강 습관 / r5 은행·동아리·집들이·반려동물·한국 생활
 L3 r1 직장·집안일·공연·건강·동네 / r2 수리·동호회·요리·여행 경험·인간관계 / r3 면접·절약·자취 생활·계절 행사·스포츠 / r4 언어 학습·명절·중고 거래·식물 키우기·교통 이용 / r5 도서관·지역 시장·사진·환경 습관·신입 생활
 L4 r1 소비·환경·직업·축제·수면 / r2 온라인·교육·전통 음식·봉사·교통 / r3 식습관·주거·방송·생활 과학·직장 문화 / r4 여가·지역 가게·건강 검진·디자인·날씨 재해 대비 / r5 독서·창업·반려동물·박물관·언어 예절
 L5 r1 경영·심리·생태계·공공 디자인·독서 / r2 노동·식량·건축·언어 변화·고령화 / r3 도시 교통·기후·마케팅·역사 유적·뇌과학 / r4 평생 교육·의료 기술·영화 산업·농촌·통계 읽기 / r5 여행 산업·재활용 기술·음악·생활 법률·동물 행동
 L6 r1 연구 윤리·문화재·행동 경제학·저작권·기억 / r2 도시 재생·AI·미술 비평·법과 관습·해양 / r3 번역·의학 연구·과학 철학·기업 조직·기상 관측 / r4 언어 습득·천문·건축사·노동 사회학·식품 과학 / r5 문학 비평·생물 다양성·정보 사회·심리 실험·전통 공예
11. Work in steps: write one round's data file, build, self-check, then the next. Do not leave stray files in the repo.
