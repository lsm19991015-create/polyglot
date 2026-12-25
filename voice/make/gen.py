# gen.py <worker> <workers> [again]: speaks every line of lines.jsonl, listens to it, keeps the best of three tries: clips/<n>.wav + <n>.json
import json,os,sys,time,re,difflib,unicodedata,numpy as np,soundfile as sf
from common import *
w,W,AGAIN=int(sys.argv[1]),int(sys.argv[2]),len(sys.argv)>3;BAD=set(json.load(open('bad.json'))) if AGAIN else set();L=[json.loads(x) for x in open('lines.jsonl')];os.makedirs('clips',exist_ok=True)
norm=lambda s:''.join(c for c in unicodedata.normalize('NFKC',s).lower() if c.isalnum())
T={};E={}
for lang in ('ko','ja','en','zh'):
    for i,l in enumerate(L):
        if l['lang']!=lang or i%W!=w or (i not in BAD if AGAIN else os.path.exists(f'clips/{i}.json')): continue
        k='kk' if lang=='zh' else 'st'
        if k not in T: T.clear();T[k]=kokoro(1) if k=='kk' else supertonic(1)
        if lang not in E: E.clear();E[lang]=ear(lang)
        t=l.get('say',l['t']);t=re.sub(r'[ \u3000]+','',t) if lang in('ja','zh') else t;best=None
        for n in range(6 if AGAIN else 3):
            sid=l['sid'] if n<2 or AGAIN else l['alt'][(l['alt'].index(l['sid'])+1)%len(l['alt'])]
            if k=='kk': r=T[k].generate(t,sid=sid,speed=(.92,.85,.8,.97,.75,1.05)[n])
            else:
                g=so.GenerationConfig();g.sid=sid;g.num_steps=(10,14,14,18,24,12)[n];g.speed=(.95,.9,.9,.85,.92,1)[n];g.extra={'lang':lang};r=T[k].generate(t,g)
            x=np.array(r.samples,dtype=np.float32);
            if not len(x): continue
            on=np.where(np.abs(x)>.008)[0]
            if not len(on): continue
            a,b=max(0,on[0]-int(.04*r.sample_rate)),min(len(x),on[-1]+int(.12*r.sample_rate));x=x[a:b];x=x*min(4,.13/max(1e-4,float(np.sqrt((x**2).mean()))));x=np.clip(x,-.98,.98)
            q=np.concatenate([np.zeros(int(.3*r.sample_rate),dtype=np.float32),x]);heard=hear(E[lang],q,r.sample_rate);s=difflib.SequenceMatcher(None,norm(t),norm(heard)).ratio()
            if best is None or s>best[0]: best=(s,x,r.sample_rate,heard,sid,n)
            if s>=.9: break
        if best:
            sf.write(f'clips/{i}.wav',best[1],best[2],subtype='PCM_16');json.dump({'s':round(best[0],2),'h':best[3],'sid':best[4],'n':best[5],'d':round(len(best[1])/best[2],2)},open(f'clips/{i}.json','w'),ensure_ascii=False)
print('done',w)
