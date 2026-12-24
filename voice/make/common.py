import sherpa_onnx as so,glob
st=glob.glob('sherpa*supertonic-3*/')[0];kk='kokoro-int8-multi-lang-v1_1/';sv=glob.glob('sherpa*sense*/')[0]
def supertonic(th=1):
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=st+'duration_predictor.int8.onnx',text_encoder=st+'text_encoder.int8.onnx',vector_estimator=st+'vector_estimator.int8.onnx',vocoder=st+'vocoder.int8.onnx',tts_json=st+'tts.json',unicode_indexer=st+'unicode_indexer.bin',voice_style=st+'voice.bin'),num_threads=th)))
def kokoro(th=1):
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=glob.glob(kk+'model*.onnx')[0],voices=kk+'voices.bin',tokens=kk+'tokens.txt',data_dir=kk+'espeak-ng-data',dict_dir='',lexicon=kk+'lexicon-us-en.txt,'+kk+'lexicon-zh.txt'),num_threads=th),rule_fsts=','.join(kk+x for x in ('phone-zh.fst','date-zh.fst','number-zh.fst'))))
def ear(lang,th=1):
    return so.OfflineRecognizer.from_sense_voice(model=glob.glob(sv+'model*.onnx')[0],tokens=sv+'tokens.txt',use_itn=True,language=lang,num_threads=th)
def hear(e,samples,sr):
    s=e.create_stream();s.accept_waveform(sr,samples);e.decode_stream(s);return s.result.text
