# 교재 대화 음성 만들기

Qwen3-TTS 0.6B CustomVoice(Apache 2.0, https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice)로 만들고, SenseVoice(sherpa-onnx)로 다시 들어 확인합니다.
준비: `pip install qwen-tts sherpa-onnx soundfile`, 모델은 `m/`에, SenseVoice는 `../tts/`에 풉니다.

1. `node voice/make/lines.js <폴더>/lines.jsonl` — 모든 대화 문장과 목소리(voices.js: 등장인물 이름의 성별). 바뀌지 않은 문장은 번호(id)가 같아 다시 만들지 않습니다.
2. `python3 gen.py <분> 16` — 정한 시간만큼 만듭니다. 이어서 하려면 다시 실행합니다. 모두 만들면 잘못 들린 문장을 네 번까지 다시 만듭니다.
3. `node voice/make/check.js <폴더> [확인한 id,…]` — grade.js로 80% 이상 맞은 문장을 고릅니다.
4. `python3 pack.py <사이트 폴더> [책 …]` — 과마다 mp3 하나와 `voice/<언어>-<레벨>.json`. 새 책은 voice.js의 `SPOKEN`에 이름을 넣습니다. 고르지 못한 문장은 기기 음성이 읽습니다.
