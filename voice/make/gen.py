# gen.py <minutes> [batch]: speaks the lines of lines.jsonl that have no sound yet, in this order, for so many minutes; run it again to go on.
# Every line is heard by a recogniser; clips/<id>.wav and <id>.json {s: how much was understood, h: heard, n: tries, d: seconds}.
# When a book is complete, its lines understood badly are said again (up to 8 tries), the best one stays; then the next book.
# The memory grows with every new length of a batch unless little is kept: small cache of oneDNN, few arenas, given back after each batch.
import os
os.environ.setdefault('ONEDNN_PRIMITIVE_CACHE_CAPACITY','32')
if os.environ.get('MALLOC_ARENA_MAX')!='2': os.environ['MALLOC_ARENA_MAX']='2';import sys;os.execv(sys.executable,[sys.executable,'-u']+sys.argv)
import ctypes,json,os,sys,time,re,difflib,unicodedata,numpy as np,torch,soundfile as sf,sherpa_onnx as so,glob
from qwen_tts import Qwen3TTSModel
END=time.time()+60*float(sys.argv[1]);N=int(sys.argv[2]) if len(sys.argv)>2 else 8;TRIES=8
NAME={'ko':'Korean','ja':'Japanese','en':'English','zh':'Chinese'};os.makedirs('clips',exist_ok=True)
# lines in one go: twice as many when they are single words
L={};[L.setdefault(x['id'],x) for x in map(json.loads,open('lines.jsonl'))]
norm=lambda s:''.join(c for c in unicodedata.normalize('NFKC',s).lower() if c.isalnum())
# Japanese is compared by its sound: the book writes much in kana that the recogniser writes in kanji (pip install fugashi unidic-lite).
import fugashi
tag=fugashi.Tagger();hira=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
KAN={c:str(i) for i,c in enumerate('〇一二三四五六七八九')}
def sound(s):
    s=re.sub(r'([一二三四五六七八九]?)十([一二三四五六七八九]?)',lambda m:KAN.get(m[1],'1')+KAN.get(m[2],'0'),unicodedata.normalize('NFKC',s))
    return norm(hira(''.join((m.feature.kana or m.surface) if not m.surface.isdigit() else m.surface for m in tag(re.sub('[〇一二三四五六七八九]+(?=[時分円人月日年歳階枚本冊個番度回])',lambda m:''.join(KAN[c] for c in m[0]),s)))))
EN={w:str(i) for i,w in enumerate('oh one two three four five six seven eight nine'.split())}
def digits(lang,s):
    if lang=='en': return norm(re.sub(r'\b('+'|'.join(EN)+r')\b',lambda m:EN[m[0].lower()],s,flags=re.I))
    return ''.join(KAN.get(c,c) for c in norm(s))
# Seconds a letter takes. Much longer: noises or words that are not in the text; much shorter: something is missing.
RATE={'ko':.19,'ja':.166,'en':.087,'zh':.207}
# A digit is said with several letters.
def most(lang,say): t=re.sub(r'\s','',say);return (len(t)+sum(c.isdigit() for c in t)*(4 if lang=='en' else 1.5)+t.count(',')+t.count('.'))*RATE[lang]
def odd(lang,say,d): return d>1.6*most(lang,say)+1.4 or d<.4*len(re.sub(r'\s','',say))*RATE[lang]-.2
def alike(lang,a,b):
    q=lambda x,y:difflib.SequenceMatcher(None,x,y,autojunk=False).ratio()
    return max(q(norm(a),norm(b)),q(digits(lang,a),digits(lang,b)) if lang in ('en','zh') else 0,q(sound(a),sound(b)) if lang=='ja' else 0)
def info(i):
    try: return json.load(open(f'clips/{i}.json'))
    except Exception: return None
def worth(l,h,d): return round(alike(l['lang'],l['say'],h)*(.7 if odd(l['lang'],l['say'],d) else 1),3)
for i,l in L.items():
    c=info(i)
    if c and c['s']!=worth(l,c['h'],c['d']): c['s']=worth(l,c['h'],c['d']);json.dump(c,open(f'clips/{i}.json','w'),ensure_ascii=False)
torch.set_num_threads(4);torch.manual_seed(int(time.time()))
m=Qwen3TTSModel.from_pretrained('./m',device_map='cpu',dtype=torch.bfloat16);sv=glob.glob('../tts/sherpa*sense*/')[0]
ears={}
def hear(lang,x,sr):
    e=ears.get(lang) or ears.setdefault(lang,so.OfflineRecognizer.from_sense_voice(model=glob.glob(sv+'model*.onnx')[0],tokens=sv+'tokens.txt',use_itn=True,language=lang,num_threads=4))
    s=e.create_stream();s.accept_waveform(sr,np.concatenate([np.zeros(int(.3*sr),dtype=np.float32),x]));e.decode_stream(s);return s.result.text
def trim(x,sr):
    on=np.where(np.abs(x)>.012)[0]
    if not len(on): return None
    x=x[max(0,on[0]-int(.04*sr)):on[-1]+int(.12*sr)]
    # long pauses inside a line are shortened to 0.7 s
    w=int(.02*sr);e=[np.abs(x[i:i+w]).max()>.012 for i in range(0,len(x),w)];keep=[];q=0
    for k,v in enumerate(e):
        q=0 if v else q+1
        if q<=35: keep.append(x[k*w:(k+1)*w])
    return np.concatenate(keep)
def work(ids):
    ls=[L[i] for i in ids];limit=max(most(l['lang'],l['say']) for l in ls)
    t1=time.time();w,sr=m.generate_custom_voice(text=[l['say'] for l in ls],language=[NAME[l['lang']] for l in ls],speaker=[l['v'] for l in ls],max_new_tokens=min(700,24+int(limit*12.5*1.7)))
    t2=time.time();raw=[len(x)/sr for x in w]
    for i,l,x in zip(ids,ls,w):
        old=info(i);n=(old['n'] if old else 0)+1;x=trim(np.asarray(x,dtype=np.float32),sr);h='';s=0
        if x is not None: h=hear(l['lang'],x,sr);s=worth(l,h,len(x)/sr)
        if old and old['s']>=s: old['n']=n;json.dump(old,open(f'clips/{i}.json','w'),ensure_ascii=False);continue
        if x is None: x=np.zeros(10,dtype=np.float32)
        x=np.clip(x*min(6,.13/max(1e-4,float(np.sqrt((x**2).mean())))),-.98,.98);sf.write(f'clips/{i}.wav',x,sr,subtype='PCM_16');json.dump({'s':s,'h':h,'n':n,'d':round(len(x)/sr,2)},open(f'clips/{i}.json','w'),ensure_ascii=False)
    ctypes.CDLL('libc.so.6').malloc_trim(0);mem=int(open('/proc/self/statm').read().split()[1])*4096/1e9
    print('  batch',len(ids),'memory',round(mem,1),'made in',round(t2-t1,1),'heard in',round(time.time()-t2,1),'sound',round(sum(raw),1),'longest',round(max(raw),1),'letters',max(len(l['say']) for l in ls),flush=True)
made=0;sec=0;t0=time.time();books=list(dict.fromkeys((l['k'],l['p']) for l in L.values()))
for b in books:
    for again in (False,True):
        while time.time()<END:
            todo=[]
            for i,l in L.items():
                if (l['k'],l['p'])!=b: continue
                c=info(i)
                if (c is None) if not again else (c and c['s']<.8 and c['n']<(3 if b[1]=='w' else TRIES)): todo.append(i)
            if not todo: break
            # lines of about the same length go together; a stretch of the book at a time, so that it is written often
            part=sorted(todo[:N*24],key=lambda i:len(L[i]['say']))
            K=N*2 if b[1]=='w' else N
            for a in range(0,len(part),K):
                if time.time()>=END: break
                work(part[a:a+K]);made+=len(part[a:a+K]);sec+=sum(info(i)['d'] for i in part[a:a+K])
                if made%40<K: print(*b,'again' if again else '',made,'lines',round(sec/60,1),'min in',round((time.time()-t0)/60,1),flush=True)
left=sum(info(i) is None for i in L);bad=sum((info(i) or {'s':1})['s']<.8 for i in L);print('left',left,'doubtful',bad,'made',made,round(sec/60,1),'min in',round((time.time()-t0)/60,1))
