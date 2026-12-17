# Translating the Korean textbook explanations into Japanese and Chinese

The site's Korean (TOPIK) textbooks explain Korean in English. Learners can now pick Japanese or Chinese
explanations instead. Your job: translate the English explanation text of some files into **Japanese (ja)**
and **Simplified Chinese (zh)**.

Repository: `/home/user/polyglot-books` (work only inside it; do not commit, push or edit other files).

## Files

- Source (read only): `books/ko/<LEVEL>/gloss/src/<id>.json`, a flat JSON object
  `{ "<field path>": "<English text>" , ... }`.
- Write: `books/ko/<LEVEL>/gloss/ja/<id>.json` and `books/ko/<LEVEL>/gloss/zh/<id>.json`,
  the **same keys, in the same order**, with the translated text as values. No extra keys, none missing.
  Create the `ja` and `zh` folders if needed. UTF-8, valid JSON (`JSON.stringify(obj,null,1)` style is fine).
- Do one source file at a time: read it, write its ja file and its zh file, then move on.
  Write each file as soon as it is done, so finished work is kept if you are stopped.
- After all your files, run `node books/gloss.cjs check ko/<LEVEL> ja` and `... zh` and fix every
  `E` line and every `W` line that concerns your files (other files may still be missing: ignore those).

## What the fields are

`title_en` unit title · `goal` unit goal · `grammar.N.meaning` short meaning of a pattern ·
`grammar.N.explain` grammar explanation · `*.k` translation of a Korean sentence or word ·
`dialogue.scene` situation · `exercises.N.q` question prompt (often English instruction + a Korean line) ·
`exercises.N.explain` answer explanation · `options.N` an answer option written in English (meanings) ·
`sections.N.name` test section name · `summary.N.meaning` review table · `intro` book introduction.

## Rules

1. **Never change Korean.** Every Hangul run (words, sentences, particles like 은/는, -아요/어요, (으)면,
   ×저은 error examples, 받침 etc.) must appear in your translation exactly as in the source, character for
   character. The checker warns when a Korean run is missing or changed. Keep line breaks (`\n`) where the source has them.
2. Keep symbols and notation as they are: `N`, `V`, `A`, `A/V`, `N1`, `×`, `…`, `~`, `→`, `( )`, numbers,
   romanization (e.g. Jeoneun), unit numbers ("Unit 4" → 第4課 / 第4课).
3. Translate the meaning, naturally, for a learner. Don't add or drop information.
   Where the English explains something by comparing with English grammar ("like English 'the'"), keep the
   point but phrase it naturally; you may compare with Japanese/Chinese if that is clearer and short.
4. Answer options (`options.N`) must stay distinguishable from each other after translation.
5. `*.k` (sentence translations): a natural translation of the Korean sentence into ja/zh — translate from
   the Korean meaning, using the English as a guide. Keep names (마리아 → マリア / 玛丽亚 is fine in k;
   the Korean sentence itself is not in these fields).

### Japanese style
- です・ます調 for explanations, goals, questions; sentence translations (`k`) in natural polite Japanese
  matching the Korean register (해요체 → です・ます, 반말 → casual, 합쇼체 → formal polite).
- Terms: 받침 → パッチム (write it as 「パッチム(받침)」 only where the source shows 받침 in Korean — the Korean
  run must stay), particle → 助詞, ending → 語尾, honorific → 尊敬語/敬語, polite style → 丁寧形,
  topic particle → 主題の助詞, subject particle → 主格助詞, object particle → 目的格助詞, verb → 動詞,
  adjective → 形容詞, noun → 名詞, tense → 時制, past → 過去, future → 未来, conjugation → 活用.
- Section names: Vocabulary and Grammar → 語彙・文法, Reading → 読解, Listening → 聴解.

### Chinese style
- Simplified Chinese, clear textbook register.
- Terms: 받침 → 收音, particle → 助词, ending → 词尾, honorific → 敬语, polite style → 敬语体/尊敬形,
  topic particle → 主题助词, subject particle → 主格助词, object particle → 宾格助词, verb → 动词,
  adjective → 形容词, noun → 名词, tense → 时态, past → 过去时, future → 将来时, conjugation → 变形.
- Section names: Vocabulary and Grammar → 词汇·语法, Reading → 阅读, Listening → 听力.
- Use Chinese punctuation （，。：；“”） in Chinese text, but keep the Korean runs untouched.

## Report

When done, reply in a few lines: which files you wrote (ja and zh), and the final check results for your files.

## Checker tips (learned from the first batch)
- The checker matches each Korean run *including* an adjacent ")" and the spacing around it, e.g. "가다 (to go)" is
  matched as "가다". Keep ASCII parentheses `( )` and the original spaces directly around Hangul; don't turn
  them into full-width （） when Hangul is inside or next to them.
- Odd markup in the source such as `{3|삼}` must be copied as is.
