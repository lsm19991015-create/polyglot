# 폴리글롯 (POLYGLOT)

일본어 JLPT N5~N1부터 한국어·영어·중국어까지 장면으로 읽고 듣고 말하며 익히는 외국어 학습실입니다.

**사이트 주소:** https://lsm19991015-create.github.io/polyglot/

## 구성

- **메뉴:** 왼쪽 위에서 학습할 언어를 고르면 오늘, 교재, 코스, 연습, 레벨 테스트, 복습, 기록이 그 언어로 바뀝니다. 휴대폰에서는 아래쪽 탭과 ‘전체’ 메뉴를 씁니다. (`hub.js`, `learn.js`, `app.js`, `ux.css`)
- **오늘:** 이어서 공부할 단원, 오늘 복습할 카드와 단어, 연속 학습일을 한 화면에 보여 줍니다.
- **집중 화면:** 단원·레슨·시험을 열면 메뉴가 사라집니다. 교재 한 과는 강의 → 문법 → 단어 → 대화 → 읽기 → 문제를 한 단계씩 공부합니다.
- **복습 노트:** 저장한 단어와 레슨에서 틀린 문제가 1·3·7·14·30일 간격으로 다시 나옵니다. ‘시험 기록’에는 교재 모의고사와 레벨 테스트의 점수, 정답과 해설, 시험별 오답 복습이 모입니다.
- **앱:** `#download`에서 Windows·Mac 프로그램과 안드로이드 앱을 받을 수 있습니다. 안드로이드 앱은 `downloads/`에 있고, Windows·Mac 파일은 GitHub Releases에 같은 이름으로 올리면 버튼이 나타납니다.
- **연습 도구:** 교재 문장으로 하는 받아쓰기와 말하기 연습(브라우저 음성 인식), 교재 단어 시험, 급수별 문법 사전과 문형 비교가 연습 메뉴에 있습니다(`tools.js`). 문법 사전 목록은 `node books/grammar.cjs`로 만듭니다.
- **한자 익히기:** 일본어(JLPT 급수별)와 중국어(HSK 급수별) 교재에 나오는 한자의 훈음, 읽기, 획순, 단어를 보고 화면에 따라 씁니다(`kanji.js`). 자료는 교재와 `kanji/hun.txt`(훈음)로 `node kanji/build.cjs <node_modules>`가 만듭니다.
- **발음 구별·관용구와 속담·이어지는 이야기:** `drill.js`와 `plus.js`가 보여 주고 자료는 `drill/`과 `plus/story-*.json`에 있습니다. 이 자료나 `kanji/`를 바꾸면 `node plus/build.cjs`로 숙제에 쓰는 목록(`plus-index.js`)을 다시 만듭니다.
- **시험 보충 단어:** 교재에 없는 토익·HSK 3.0 단어를 연습 → 단어 시험에서 급수별로 외웁니다(`plus/words-*.json`).
- **실제 상황·헷갈리는 표현:** `more.js`가 보여 주고 자료는 `plus/<종류>-<언어>.json`에 있습니다(실전 자료 `real`, 메시지 `msg`, 선택형 대화 `branch`, 직무 `job`, 자주 틀리는 말 `trap`, 비슷한 단어 `near`, 소리·단위 말 `onom`, 요약 노트 `note`). 파일을 넣고 `node plus/build.cjs`를 실행하면 화면에 나타납니다.
- **단어장의 토익 단어:** 교재와 보충 단어를 목표 점수별로 모은 `studio-en-toeic.js`입니다. 교재 단어가 바뀌면 `node books/toeic.cjs`로 다시 만듭니다.
- **HSK 3.0 레벨 테스트:** 2026년 12월 정기시험부터 쓰는 새 형식의 1~6급 시험이 급수마다 2회 있습니다(`lt/zh/H1`~`H6`). 문항 수와 시간은 汉考国际가 공개한 시험 구조를 따르고, 문제는 직접 만들었습니다. 합격 기준 60%는 연습용입니다.
- **오답 해설:** 틀린 문제에는 내가 고른 답이 왜 틀렸는지 나옵니다(`why.js`). 보기별 이유는 `why/src`에 쓰고 `node why/build.cjs`로 만듭니다. 없으면 기존 해설에서 고른 보기를 설명한 부분을 보여 줍니다.
- **오답 복습:** 교재, 모의고사, 레벨 테스트에서 틀린 문제가 복습 카드로 저장됩니다(`wrong.js`). 예전 시험의 틀린 문제는 관리자가 회원 관리 → 레벨 → 틀린 문제 넣기에서 번호로 넣을 수 있습니다(`given.js`).
- **숙제:** 관리자와 교사가 단원, 시험, 연습을 숙제로 내고 학생별 완료 여부와 점수를 봅니다(`homework.js`). 숙제는 회원 문서(`members/{uid}.homework`)에 저장됩니다.
- **화면 모드:** 기기의 라이트·다크 설정을 따르고, 설정에서 바꿀 수 있습니다(`theme.js`). `dark.css`는 만들어지는 파일이므로 CSS 색을 바꾼 뒤 `node theme/build.cjs`를 실행합니다.
- **화면 꾸미기:** `#display`에서 언어마다 테마(그 나라 분위기의 색과 SVG 장식), 글꼴, 글자 크기, 줄·글자 간격을 따로 고릅니다. 기본은 테마가 없는 원래 모습입니다(`look.js`, `look.css`).
- **화면 언어:** 메뉴·버튼·안내문을 한국어, 영어, 일본어, 중국어로 바꿀 수 있습니다. 로그인 화면 오른쪽 위나 학습 설정에서 고릅니다. 처음에는 브라우저 언어를 따르며, 레슨 본문은 한국어로 유지됩니다. 번역은 `i18n-dict.js`에 있고, `node files.cjs`가 언어별 파일로 나눕니다. 네 언어가 아닌 브라우저에서는 영어로 시작합니다.
- **자동 번역 리모컨:** 화면 오른쪽 아래 ‘번역’ 버튼으로 해설·문제·단어 뜻까지 자동 번역을 켜고 끕니다. 브라우저에 내장된 기기 내 번역(PC용 최신 Chrome의 Translator API)을 쓰며, 처음 한 번 번역 모델을 내려받습니다. 학습 중인 언어의 문장은 번역하지 않습니다. 이 기능이 없는 Safari, Firefox, 휴대폰 브라우저에서는 Google 웹사이트 번역기(`translate.google.com/translate_a/element.js`)로 자동 전환되며, 이때 해설 문장이 Google로 전송됩니다. 학습 문장과 학습자 이름·이메일에는 `translate="no"`를 달아 번역기로 보내지 않습니다. 코드는 `autotr.js`에 있습니다.

## 계정과 학습 기록

- 이메일·비밀번호 또는 Google 계정으로 **가입 신청**하고, 관리자가 **회원 관리**에서 승인하면 이용할 수 있습니다.
- 진도, 저장한 단어, 퀴즈 결과는 계정에 저장되어 어느 기기에서 로그인해도 이어집니다.
- 관리자는 회원 관리에서 회원별 언어 진도와 최근 학습일을 보고, 이용을 정지하거나 다시 허용할 수 있습니다.
- 계정과 기록은 Firebase(Authentication, Cloud Firestore)에 저장됩니다. 접근 규칙은 Firebase 콘솔의 Firestore 규칙에서 관리합니다.
- `firebase-config.js`의 값은 웹 앱에 공개되는 식별 정보이며 비밀 키가 아닙니다.

## 배포

`main` 브랜치의 파일이 GitHub Pages로 그대로 공개됩니다. 빌드 과정은 없습니다.

## 자료 출처와 라이선스

| 자료 | 출처 · 라이선스 |
|---|---|
| 한국어 단어 | 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR) |
| 영어 단어 | wordfreq (CC BY-SA 4.0), CMUdict (BSD). 한국어 뜻은 직접 작성 (CC BY-SA 4.0) |
| 중국어 단어 | hanjadict (CC BY-SA 4.0, CC-CEDICT 기반), complete-hsk-vocabulary (MIT) |
| HSK 3.0 시험 보충 단어 목록 | hsk30 (MIT), @leonsilicon/hsk3.1 (MIT). 뜻과 예문은 직접 작성 |
| HSK 3.0 시험 구조 | 汉考国际, 新版HSK（1-6级）考试结构与样题示例 (문항 수·시간만 참고) |
| Firebase JS SDK (`vendor/`) | Apache License 2.0 |
| 학습 로드맵·교재 표지 그림 (`scenes-levels.js`) | 코드로 직접 그린 SVG 일러스트 |
| 한자 획순 (`kanji/*-*.json`) | 중국어: hanzi-writer-data(Make Me a Hanzi, Arphic Public License). 일본어: hanzi-writer-data-jp(Make Me a Hanzi·animCJK, Arphic Public License·LGPL). `licenses/hanzi-*` |
| 일본어 한자 읽기와 급수 | KANJIDIC2 © Electronic Dictionary Research and Development Group (CC BY-SA 4.0), kanji-data (MIT) |
| 중국어 한자 병음 | pinyin-pro (MIT). 한국어 훈음은 직접 정리 |
| 장면·상황 그림 (`studio-scenes.js`, `scenes-more.js`, `scenes-heroes.js`) | 직접 그린 SVG (코드와 같은 조건) |
| 글꼴 | Pretendard, Pretendard JP, Noto Sans SC (SIL OFL 1.1, `assets/fonts/`, `licenses/`). 고를 수 있는 글꼴: Noto Serif KR·JP·SC, Klee One, LXGW WenKai, Source Serif 4, Atkinson Hyperlegible, Gowun Dodum (SIL OFL 1.1, `assets/fonts/<글꼴>/LICENSE.txt`) |

- 영어 단어의 A1~C1 등급은 빈도로 나눈 추정치이며 공식 CEFR 분류가 아닙니다.
- 중국어 단어의 한국어 뜻은 CC-CEDICT를 기계 번역한 자료라 일부 어색할 수 있습니다.
- 각 단어장의 자세한 출처는 `studio-*-sources.html`에 있습니다.
