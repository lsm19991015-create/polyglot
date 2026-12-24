# 교재 대화 음성 만들기 (작업 중)

- 한국어·일본어·영어: Supertonic 3 (모델 OpenRAIL-M, 코드 MIT) · 중국어: Kokoro 82M v1.1-zh (Apache 2.0) · 확인: SenseVoice
- 모두 sherpa-onnx(pip)로 실행하며, 모델은 sherpa-onnx GitHub 릴리스의 `tts-models`, `asr-models`에서 받습니다.

1. `node voice/make/lines.js lines.jsonl` — 대화 문장과 목소리(화자 이름의 성별, 한 과 안에서 겹치지 않게)
2. `python3 gen.py <번호> <전체>` — 문장마다 최대 세 번 만들어 받아쓰게 한 뒤 가장 정확한 것을 남깁니다 (`clips/`)
3. 남은 일: grade.js로 80% 이상 맞은 문장만 과마다 mp3 하나로 묶고 `voice/<언어>-<레벨>.json`을 만들기,
   `PolyglotVoiceBooks`에 책 이름 넣기(voice.js), 재생 시험, 사용 방법에 AI 음성이라고 적기
