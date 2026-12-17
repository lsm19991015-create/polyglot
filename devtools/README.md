# 개발 도구 (테스트·번역 브리프)

사이트 배포 브랜치(main)와 분리된 `claude/dev-tools` 브랜치입니다. 사이트에는 포함되지 않습니다. 에뮬레이터용 테스트 계정만 들어 있고 실제 비밀번호는 없습니다.

## 테스트 환경 만들기 (새 세션에서)
1. 작업 폴더 밖에 도구 설치: `mkdir fb && cd fb && npm init -y && npm i firebase-tools@13 firebase@10`
2. 에뮬레이터 실행 (`emulator/` 폴더에서): `../fb/node_modules/.bin/firebase emulators:start --only auth,firestore --project polyglot-9747f`
3. 사이트 폴더를 http 서버로 제공: `python3 -m http.server 8794 --directory <사이트를 담은 상위 폴더>`
4. `tests/` 의 스크립트 실행: `B=http://localhost:8794/<폴더명>/?emulator=1 node tests/autotest.js`
   - 기본 점검: autotest, unittest, i18ntest, realbookk2c, pt2(인쇄)
   - `login.js` 는 에뮬레이터 초기화 + 관리자(admin@test.local) 로그인 도우미 (playwright 필요, 미리 설치되어 있음)
5. 스크린샷 폴더는 스크립트가 쓰는 `pv/` 를 미리 만들어 두세요.

## 번역 브리프
`gloss-brief.md`: 한국어 교재 일본어·중국어 해설 번역 에이전트 지시문.
