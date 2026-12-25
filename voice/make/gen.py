# gen.py <minutes> [batch]: speaks the lines of lines.jsonl that have no sound yet, in this order, for so many minutes; run it again to go on.
# Every line is heard by a recogniser; clips/<id>.wav and <id>.json {s: how much was understood, h: heard, n: tries, d: seconds}.
# When all are there, lines understood badly are said again (up to 4 tries), the best one stays.
import json,os,sys,time,re,difflib,unicodedata,numpy as np,torch,soundfile as sf,sherpa_onnx as so,glob
from qwen_tts import Qwen3TTSModel
END=time.time()+60*float(sys.argv[1]);N=int(sys.argv[2]) if len(sys.argv)>2 else 8;TRIES=4
NAME={'ko':'Korean','ja':'Japanese','en':'English','zh':'Chinese'};os.makedirs('clips',exist_ok=True)
L={};[L.setdefault(x['id'],x) for x in map(json.loads,open('lines.jsonl'))]
norm=lambda s:''.join(c for c in unicodedata.normalize('NFKC',s).lower() if c.isalnum())
def info(i):
    try: return json.load(open(f'clips/{i}.json'))
    except Exception: return None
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
    ls=[L[i] for i in ids];limit=max(len(l['say'].encode()) for l in ls)
    w,sr=m.generate_custom_voice(text=[l['say'] for l in ls],language=[NAME[l['lang']] for l in ls],speaker=[l['v'] for l in ls],max_new_tokens=min(600,60+int(limit*1.6)))
    for i,l,x in zip(ids,ls,w):
        old=info(i);n=(old['n'] if old else 0)+1;x=trim(np.asarray(x,dtype=np.float32),sr);h='';s=0
        if x is not None: h=hear(l['lang'],x,sr);s=difflib.SequenceMatcher(None,norm(l['say']),norm(h)).ratio()
        if old and old['s']>=s: old['n']=n;json.dump(old,open(f'clips/{i}.json','w'),ensure_ascii=False);continue
        if x is None: x=np.zeros(10,dtype=np.float32)
        x=np.clip(x*min(6,.13/max(1e-4,float(np.sqrt((x**2).mean())))),-.98,.98);sf.write(f'clips/{i}.wav',x,sr,subtype='PCM_16');json.dump({'s':round(s,3),'h':h,'n':n,'d':round(len(x)/sr,2)},open(f'clips/{i}.json','w'),ensure_ascii=False)
made=0;sec=0;t0=time.time();books=list(dict.fromkeys(l['k'] for l in L.values()))
for again in (False,True):
    for b in books:
        while time.time()<END:
            todo=[]
            for i,l in L.items():
                if l['k']!=b: continue
                c=info(i)
                if (c is None) if not again else (c and c['s']<.8 and c['n']<TRIES): todo.append(i)
            if not todo: break
            # lines of about the same length go together; a stretch of the book at a time, so that it is written often
            part=sorted(todo[:N*8],key=lambda i:len(L[i]['say']))
            for a in range(0,len(part),N):
                if time.time()>=END: break
                work(part[a:a+N]);made+=len(part[a:a+N]);sec+=sum(info(i)['d'] for i in part[a:a+N])
                if made%40<N: print(b,'again' if again else '',made,'lines',round(sec/60,1),'min in',round((time.time()-t0)/60,1),flush=True)
left=sum(info(i) is None for i in L);bad=sum((info(i) or {'s':1})['s']<.8 for i in L);print('left',left,'doubtful',bad,'made',made,round(sec/60,1),'min in',round((time.time()-t0)/60,1))
