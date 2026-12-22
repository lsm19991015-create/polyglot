# Proofreading HSK textbook units
Repo /home/user/polyglot. Do NOT run git, no real build. Edit only the unit files you are given, in place, keeping the JSON format; never rerun the writer's generator
scripts; no stray files in the repo. Writer's rules: /tmp/claude-0/s/058808953152/scratchpad/hsk/write-brief.md. Dump the units compactly with a script and read EVERYTHING.
Check and fix:
1. Exercises: solve before looking at the key. key = your answer = what the explain argues for; exactly one defensible answer (try every distractor as a native speaker;
   order items: no second natural order, shown order ≠ answer; wrong/right-use items: the wrong ones really wrong); no repeated point within a unit.
2. Pinyin, syllable by syllable (examples, dialogue, reading, vocab): tones, 多音字 (得 de/dé/děi, 着, 了, 为 wèi/wéi, 重, 长, 还, 行, 调, 处, 相, 差, 教, 干, 种, 数, 量, 应, 尽 …),
   neutral tones, 不/一 sandhi written as in books/zh/HSK3, word spacing, capitals. A wrong tone is a real error.
3. Chinese: correct, natural, at the level; measure words, 了/过/着, collocations, written vs spoken register. Grammar explains must be true: wrong or over-strict rules,
   and correct sentences marked × are serious errors. Examples must really show the pattern.
4. Korean: accurate, natural 합니다체 explanations; translations complete and faithful; vocab meanings fit the use here and the part of speech.
5. Facts agree between dialogue, reading, scripts, questions, explain and k. Explains quote exactly, never cite option numbers/letters.
6. Real-world facts are right or softened. Reading is a good text with a point. No situation, sentence or name reused across your units; no overlap with books/zh/HSK1–3 or lt/zh (grep).
7. Reading length in range; at least 14 of the 20 words appear in dialogue + reading; answers spread 0–3 without a visible cycle; key not always the longest option.
Finish: `node books/build.cjs zh/<L> --check` and `node /tmp/claude-0/s/058808953152/scratchpad/hsk/check.cjs <your files>`; print keyed option + explain of all items and read once more.
Report in ≤9 lines: wrong keys (count), pinyin errors fixed (count), grammar-explanation errors fixed (count), most important other fixes, anything unresolved or not read.
