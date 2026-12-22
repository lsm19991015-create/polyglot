# Polyglot TOPIK gloss translation brief

Repository: /home/user/polyglot. Do NOT run git. Only write the files you are assigned.

The Korean (TOPIK) textbooks are written with English explanations. You translate those English
fields into Japanese (ja) or Simplified Chinese (zh) for Japanese/Chinese learners of Korean.

Source: books/ko/<LEVEL>/gloss/src/<id>.json — a flat JSON map {"field.path": "English text"}.
Output: books/ko/<LEVEL>/gloss/<ja|zh>/<id>.json — the SAME keys (all of them, no extra keys),
values translated. 1-space indent JSON, UTF-8, valid.

Style models (finished, look at two before starting):
books/ko/TOPIK2/gloss/src/u05.json with books/ko/TOPIK2/gloss/ja/u05.json and .../zh/u05.json.

Rules:
- Every Korean run (Hangul words, patterns like -(으)ㄴ/는데, example phrases, ×wrong forms) must be
  copied EXACTLY unchanged into the translation. Never translate or romanize Korean.
- Translate only the English. Natural, clear Japanese (です・ます体) / Simplified Chinese, the way a good
  textbook for that audience reads. Keep grammar terminology standard
  (ja: 連体形, 語幹, パッチム(받침) …; zh: 词干, 收音(받침), 定语形 …).
- `k` fields are translations of Korean sentences: translate the meaning naturally from the English,
  but stay faithful to the Korean if present nearby.
- Exercise `q`: translate the English instruction line; keep the newline and the Korean item exactly.
- "(Unit 12)" → ja "(第12課)", zh "(第12课)".
- Do not shorten or add content. Keep ×, →, quotes, numbering.

Check after each file:  node books/gloss.cjs check ko/<LEVEL> <ja|zh>
Your files must show no E or W lines (other files may be missing; fine). Fix any warning about
"Korean changed or missing" or "looks untranslated".

Report in at most 3 lines: files done, check result.
