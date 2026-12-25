# 교재 대화 음성 만들기

- 한국어·일본어·영어: Supertonic 3 (모델 OpenRAIL-M, 코드 MIT) · 중국어: Kokoro 82M v1.1-zh (Apache 2.0) · 확인: SenseVoice
- 모두 sherpa-onnx(pip)로 실행하며, 모델은 sherpa-onnx GitHub 릴리스의 `tts-models`, `asr-models`에서 받습니다.

1. `node voice/make/lines.js lines.jsonl` — 대화 문장과 목소리(화자 이름의 성별, 한 과 안에서 겹치지 않게)
2. `python3 gen.py <번호> <전체>` — 문장마다 최대 세 번 만들어 받아쓰게 한 뒤 가장 정확한 것을 남깁니다 (`clips/`)
3. `node voice/make/check.js <폴더> [눈으로 확인한 번호]` — grade.js로 80% 이상 맞은 문장을 고릅니다. 틀린 문장은 `gen.py <번호> <전체> again`으로 다시 만듭니다.
4. `python3 pack.py <사이트 폴더>` — 과마다 mp3 하나와 `voice/<언어>-<레벨>.json`. 새 책은 voice.js의 `SPOKEN`에 이름을 넣습니다. 고르지 못한 문장은 기기 음성이 읽습니다.
