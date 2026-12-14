# 폴리글롯 (POLYGLOT)

일본어 JLPT N5~N1부터 한국어·영어·중국어까지 장면으로 읽고 듣고 말하며 익히는 외국어 학습실입니다.

**사이트 주소:** https://lsm19991015-create.github.io/polyglot/

## 구성

- **첫 화면:** 로그인 후 일본어·한국어·영어·중국어 중 학습할 언어를 고릅니다.
- **언어별 학습실:** 언어마다 레벨 코스, 장면 레슨, 대화 재생, 긴 지문, 단어장이 한곳에 모여 있습니다. 일본어는 JLPT 커리큘럼(N5~N1), 일상 회화, 실무 일본어를 함께 담았습니다.
- **나의 학습:** 복습 노트, 언어별 진도를 보여 주는 학습 기록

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
| Firebase JS SDK (`vendor/`) | Apache License 2.0 |
| 글꼴 | 고운돋움, Zen Maru Gothic (SIL OFL 1.1, `licenses/`) |

- 영어 단어의 A1~C1 등급은 빈도로 나눈 추정치이며 공식 CEFR 분류가 아닙니다.
- 중국어 단어의 한국어 뜻은 CC-CEDICT를 기계 번역한 자료라 일부 어색할 수 있습니다.
- 각 단어장의 자세한 출처는 `studio-*-sources.html`에 있습니다.
