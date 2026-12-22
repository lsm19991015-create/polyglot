# HSK 4·5·6급 textbooks — writing brief (units)

Repo /home/user/polyglot. Do NOT run git, no real build (only --check). Create only your files books/zh/<L>/uNN.json.
Helper scripts only in your own folder under /tmp/claude-0/s/058808953152/scratchpad/hsk/ (named in your task). No stray files in the repo.

Read first: books/SPEC.md; books/zh/HSK3/u25.json (exact JSON shape and tone); books/zh/<L>/syllabus.json (your units: title, goal, every grammar
point in order as one `grammar` item, scene, readingTopic); /tmp/claude-0/s/058808953152/scratchpad/hsk/vocab-<L>.json (the 20 words of your units:
use exactly these; if a word truly does not fit, replace it and check it is nowhere else in the vocab-*.json files, and report it).

Languages: `t`, `text`, options = simplified Chinese; `p` = pinyin with tone marks, spaced by words, capital at sentence start and for names, sandhi of
不/一 written as in HSK3 (búcuò, yíxià); `k`, meaning, explain, goal, scene, title = Korean. Reading title: Chinese. Punctuation in Chinese text: full-width.

Per unit
- grammar: each point with Korean `meaning`, `explain` of 4–7 sentences (form, use, nuance, difference from the near-synonym or earlier form, typical mistake of
  Korean speakers with the wrong form marked ×), 4 examples in different situations. HSK6 病句 points: show the faulty sentence only inside `explain` or marked
  "（病句）", with the corrected form.
- vocab: 20 words {w, r, k}; `k` short Korean meaning(s) as used here. HSK5–6: add part of speech or usual partner when it helps, e.g. "(동) 베풀다 (恩惠)".
  Every word appears at least once in dialogue, reading, examples or exercises; at least 14 of them in dialogue + reading.
- dialogue: 8–12 lines, 2–3 people, natural spoken Mandarin for the scene, using the unit grammar. HSK5–6 lines are longer and carry opinions and reasons.
  New names per unit (no single name again and again); gender-neutral Korean where gender is open.
- reading: per readingTopic. Length in characters: HSK4 260–380 · HSK5 380–520 · HSK6 500–700. Good written style, a real point, not a list of grammar examples.
  `p` for the whole text, `k` full natural Korean. Use \n between paragraphs in text, p and k alike.
- exercises: exactly 10, HSK question types, first line of `q` = Korean instruction, then the item:
  HSK4/HSK5: 2 listening (`"type":"listening-script"`, `script` [{"s":"男"|"女"|"","t"}], Chinese question in `q`, `k` = Korean translation of the script with
  남:/여:), 2 选词填空 (vocab, blank （　　）), 2 grammar, 1 order (HSK4: 语序 with ①②③④ or sentence ordering; the shown order must not be the answer),
  1 usage (the word or pattern used correctly/wrongly), 2 reading.
  HSK6: 2 listening (short talk or interview, 100–180 characters), 1 病句 (q "다음 중 틀린 문장(病句)을 고르세요."), 2 选词填空 with several blanks
  (options like "掌握　规律　从而"), 1 clause that fits the gap of a short text, 1 usage or near-synonym, 2 reading, 1 summary (缩写: best summary of the reading).
- explain (Korean, 2–3 sentences): quote the Chinese clue, why the key is right, why the most tempting wrong one is wrong. Never refer to options by number/letter.

Quality rules (each was broken before)
1. KEYS: place options, then answer = options.indexOf(correct). Print keyed option + explain for every item and READ them.
2. Exactly one defensible answer; test every distractor as a native speaker. Order items: no second natural order.
3. Facts (names, numbers, days, places) agree between dialogue, reading, scripts, explain and k.
4. Pinyin: right tones, right reading of 多音字 (得 de/dé/děi, 着, 了, 为 wèi/wéi, 重, 长, 还, 行, 调, 处, 相, 差 …), neutral tones (dōngxi, péngyou), 
   er-hua written -r. Pinyin has to match the characters one by one.
5. Answers over 0–3 with none more than 4 times per unit.
6. No sentence or situation repeated in your units or taken from other books/zh or lt/zh files (grep distinctive phrases). No copying of published material.
   Classical stories in your own words; only facts you are sure of; nothing political, religious or adult; invented people and companies.
7. Level: words above the level only if guessable or glossed by context. Modern standard Mandarin, right measure words, right 了/过/着.
8. Natural Korean, 합니다체 in explanations.
Work unit by unit: write one unit's data, build it to JSON, check, go on (a stop midway must leave finished units).
Verify: `node books/build.cjs zh/<L> --check` → no ERROR/warn for your files, and
`node /tmp/claude-0/s/058808953152/scratchpad/hsk/check.cjs <your files>`. Then re-solve all exercises once. Report in ≤7 lines, saying plainly what you did not check.
