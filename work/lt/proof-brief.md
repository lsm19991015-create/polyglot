# Level test proofreading brief (new rounds)
Repo /home/user/polyglot. Do NOT run git. Edit only the files you are given, in place, keeping their JSON format.
Rules the writer followed: English → /tmp/claude-0/s/058808953152/scratchpad/toeic-lt-brief.md;
Chinese → /tmp/claude-0/s/058808953152/scratchpad/lt5x5/hsk-brief.md. Read the right one first.

Read EVERY question as a test-taker: solve it before looking at the key. Then check and fix:
1. `answer` points at the option you chose and the explain argues for.
2. Exactly one defensible answer. For every distractor ask "would a native speaker accept this?" — if yes, replace it.
   Chinese word ordering / sentence ordering: no other option may also be natural. "Correct use" items: wrong ones must be really wrong.
3. Facts and arithmetic agree between script/passage, question, options, explain and Korean translation.
4. Natural language at the test's level; natural Korean in explain, k and photo descriptions.
5. Explain quotes real text exactly, gives the real reason, never cites option numbers.
6. No situation or sentence repeated within the file, in the other rounds or levels of the language, or in books/<lang>.
   Replace repeats with new content (new script/passage, question, options, explain, k).
7. Speaker genders fit the question; English phone calls open with the answering side's greeting; no name reused in a round;
   no real companies.
8. Answers spread over all four positions, no visible cycle.
Run `node lt/build.cjs --check` and `node /tmp/claude-0/s/058808953152/scratchpad/lt5x5/check.cjs <files>` at the end.
Finally print keyed option + explain for every item and read the list once more.
Report in English, short: fixes per file, wrong keys found (count), most important problems, anything unresolved,
and say plainly if any item was not read.
