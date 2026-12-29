# 교재 음성 만들기 (대화·읽기 지문·예문·단어)

Qwen3-TTS 0.6B CustomVoice(Apache 2.0, https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice)로 만들고, SenseVoice(sherpa-onnx)로 다시 들어 확인합니다.
준비: `pip install qwen-tts sherpa-onnx soundfile fugashi unidic-lite`, 모델은 `m/`에, SenseVoice는 `../tts/`에 풉니다.

1. `node voice/make/lines.js <폴더>/lines.jsonl` — 소리 낼 모든 글과 목소리. 대화는 voices.js(등장인물의 성별), 읽기 지문(문장별)·예문·단어는 한 사람이 읽습니다. 바뀌지 않은 글은 번호(id)가 같아 다시 만들지 않습니다. 순서는 급수별로 네 언어의 대화, 그다음 책마다 지문·예문·단어입니다. 숫자는 numbers.js가 말하는 그대로 글로 풀어 씁니다(그냥 두면 영어 글의 숫자를 중국어로 읽는 일이 잦습니다). 원래 숫자는 `n`에 적어 두고, gen.py가 그 숫자가 모두 들리는지 따로 확인합니다.
   일본어 단어가 바뀌면 먼저 `node voice/make/kana.js words.json`, `python3 voice/make/kana.py words.json voice/make/kana.json` — 사전과 읽는 법이 다른 단어는 가나로 읽힙니다.
2. `python3 gen.py <분> 16` — 정한 시간만큼 만듭니다. 이어서 하려면 다시 실행합니다. 한 부분이 끝날 때마다 잘못 들리거나 길이가 이상한 것을 여덟 번(단어는 세 번)까지 다시 만듭니다.
3. `node voice/make/check.js <폴더> [확인한 id,…]` — 80% 이상 맞은 것을 고릅니다. 나머지는 눈으로 확인합니다.
4. `python3 pack.py <polyglot-voice 폴더> [책[:부분] …]` — 대화는 과마다 mp3, 지문(r)·예문(e)·단어(w)는 과마다 webm(Opus)과 `<언어>-<레벨>.json`. 새 책은 voice.js의 `SPOKEN`에 이름을 넣습니다. 고르지 못한 글은 기기 음성이 읽고, 지문은 한 문장이라도 없으면 전체를 기기 음성이 읽습니다(중간에 목소리가 바뀌지 않게).

만든 음성은 이 저장소가 아니라 https://github.com/lsm19991015-create/polyglot-voice 에 올립니다(700MB, GitHub Pages 한도는 사이트마다 1GB). 사이트는 `../polyglot-voice/`에서 받습니다(voice.js의 `HOME`, sw.js의 `VOICE`). 컴퓨터에서 시험할 때는 두 저장소를 같은 폴더 안에 나란히 둡니다.
