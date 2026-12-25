# python kana.py <words.json> <kana.json>. words.json = [[word, reading in the book] …] (kana.js)
# Words that the dictionary (pip install fugashi unidic-lite) reads differently from the book are said from their kana.
import json,sys,fugashi
t=fugashi.Tagger();hira=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s);out={}
for w,r,key in json.load(open(sys.argv[1])):
    if hira(''.join(m.feature.kana or m.surface for m in t(w)))!=hira(r.replace(' ','')): out[key]=r.split('/')[0].replace(' ','')
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0,sort_keys=True);print(len(out))
