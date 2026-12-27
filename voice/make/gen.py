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
# Numbers are written in figures or in words by the book and by the recogniser: both sides get figures (Korean: words).
EN={w:i for i,w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
EN.update({w:10*i+20 for i,w in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split())});EN['oh']=0
def en(s):
    s=re.sub(r'[$€£%]|\b(dollars?|percent)\b',' ',re.sub(r'(?<=\d),(?=\d{3})','',s.lower()));out=[];cur=None
    for w in re.findall(r"[a-z']+|\d+|[^a-z\d\s]",s):
        if w in EN:
            v=EN[w]
            if cur and (cur%100==0 or cur%10==0 and 20<=cur%100 and 0<v<10): cur+=v
            else:
                if cur is not None: out.append(str(cur))
                cur=v
            continue
        if cur is not None and w in ('hundred','thousand'): cur*=100 if w=='hundred' else 1000;continue
        if w in ('and','-'): continue
        if cur is not None: out.append(str(cur));cur=None
        out.append(w)
    if cur is not None: out.append(str(cur))
    return norm(''.join(out))
def han(m):
    t=m[0];big=0;sec=0;d=None
    if not re.search('[十百千万億亿]',t): return ''.join(KAN.get(c,c) for c in t)
    for c in t:
        if c in KAN: d=int(KAN[c])
        elif c.isdigit(): d=(d or 0)*10+int(c)
        elif c in '十百千': sec+=(1 if d is None else d)*{'十':10,'百':100,'千':1000}[c];d=None
        else: big=(big+(sec+(d or 0) or 1))*{'万':10**4,'億':10**8,'亿':10**8}[c];sec=0;d=None
    return str(big+sec+(d or 0))
hans=lambda s:re.sub('[〇一二三四五六七八九十百千万億亿0-9]+',han,re.sub(r'(?<=\d),(?=\d{3})','',unicodedata.normalize('NFKC',s)).replace('两','二'))
def sino(n):
    n=int(n);o='';
    if n==0: return '영'
    for u,w in ((10**8,'억'),(10**4,'만'),(1,'')):
        q=n//u;n%=u
        if q: o+=('' if q==1 and w=='만' else ''.join(('' if x=='1' and k else '영일이삼사오육칠팔구'[int(x)])+['','십','백','천'][k] for k,x in zip(range(len(str(q))-1,-1,-1),str(q)) if x!='0'))+w
    return o
def native(n):
    n=int(n);return ['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'][n//10]+['','한','두','세','네','다섯','여섯','일곱','여덟','아홉'][n%10] if 0<n<100 else sino(n)
# SNS is written 에스엔에스 by the recogniser.
ABC=dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ','에이 비 씨 디 이 에프 지 에이치 아이 제이 케이 엘 엠 엔 오 피 큐 알 에스 티 유 브이 더블유 엑스 와이 제트'.split()))
def ko(s,f):
    s=re.sub('[A-Z]+',lambda m:''.join(ABC[c] for c in m[0]),unicodedata.normalize('NFKC',s))
    s=re.sub(r'\d+',lambda m:f(m[0]) if len(m[0])<13 and m[0][0]!='0' else ''.join('공일이삼사오육칠팔구'[int(c)] for c in m[0]),re.sub(r'(?<=\d),(?=\d{3})','',unicodedata.normalize('NFKC',s)))
    return norm(unicodedata.normalize('NFC',unicodedata.normalize('NFD',s.replace('붙이','부치').replace('스물 ','스무 ')).translate({0x1162:0x1166,0x1164:0x1168,0x116b:0x116c,0x1170:0x116c})))
# Korean as it is spoken: 닦다 = 닥다, 앞문 = 암문, 끊다 = 끈타. Tense sounds inside a word are not told apart (앉다 = 안다).
CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';JONG=['','ㄱ','ㄱ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
def spoken(s):
    y=[[*divmod((ord(c)-0xac00)//28,21),JONG[(ord(c)-0xac00)%28]] if '가'<=c<='힣' else c for c in s];out=''
    y=[[CHO[x[0]],x[1],x[2]] if isinstance(x,list) else x for x in y]
    for i,x in enumerate(y):
        if not isinstance(x,list): out+=x;continue
        c,v,j=x;n=y[i+1] if i+1<len(y) and isinstance(y[i+1],list) else None
        if n and n[0]=='ㅇ' and j and j!='ㅇ':
            k=j[-1];j=j[:-1];n[0]='ㅇ' if k=='ㅎ' else 'ㅈ' if k=='ㄷ' and n[1]==20 else 'ㅊ' if k=='ㅌ' and n[1]==20 else k
        elif n and j.endswith('ㅎ') and n[0] in 'ㄱㄷㅈ': n[0]={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅈ':'ㅊ'}[n[0]];j=j[:-1]
        elif n and j.endswith('ㅎ') and n[0] in 'ㅋㅌㅊ': j=j[:-1]
        elif n and n[0]=='ㅎ' and j[-1:] in ('ㄱ','ㄷ','ㅂ','ㅈ','ㅅ'): n[0]={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅂ':'ㅍ','ㅈ':'ㅊ','ㅅ':'ㅌ'}[j[-1]];j=j[:-1]
        j={'ㄱㅅ':'ㄱ','ㄴㅈ':'ㄴ','ㄴㅎ':'ㄴ','ㄹㄱ':'ㄱ','ㄹㅁ':'ㅁ','ㄹㅂ':'ㄹ','ㄹㅅ':'ㄹ','ㄹㅌ':'ㄹ','ㄹㅍ':'ㅂ','ㄹㅎ':'ㄹ','ㅂㅅ':'ㅂ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅋ':'ㄱ','ㅍ':'ㅂ','ㅎ':'ㄷ'}.get(j,j)
        if n:
            if n[0] in 'ㄴㅁ' or n[0]=='ㄹ' and j in ('ㄱ','ㄷ','ㅂ'): j={'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'}.get(j,j)
            if n[0]=='ㄹ' and j in ('ㅁ','ㅇ'): n[0]='ㄴ'
            elif {n[0],j}=={'ㄴ','ㄹ'}: n[0]=j='ㄹ'
        if i and isinstance(y[i-1],list): c={'ㄲ':'ㄱ','ㄸ':'ㄷ','ㅃ':'ㅂ','ㅆ':'ㅅ','ㅉ':'ㅈ'}.get(c,c)
        out+=c+chr(0x314f+v)+j
    return out
# Chinese: 她 and 他 sound alike, so the syllables with their tones are compared as well (pip install pypinyin).
from pypinyin import lazy_pinyin,Style
pin=lambda s:lazy_pinyin(norm(hans(s)),style=Style.TONE3,errors=list)
def ways(lang,s):
    if lang=='ko': return [ko(s,sino),ko(s,native),spoken(ko(s,sino)),spoken(ko(s,native))]
    if lang=='en': return [norm(s),en(s)]
    if lang=='zh': return [norm(s),norm(hans(s)),pin(s)]
    return [norm(s),sound(s),sound(hans(s))]
# Seconds a letter takes. Much longer: noises or words that are not in the text; much shorter: something is missing.
RATE={'ko':.19,'ja':.166,'en':.087,'zh':.207}
# A digit is said with several letters.
def most(lang,say): t=re.sub(r'\s','',say);return (len(t)+sum(c.isdigit() for c in t)*(4 if lang=='en' else 1.5)+t.count(',')+t.count('.'))*RATE[lang]
def odd(lang,say,d): return d>1.6*most(lang,say)+1.4 or d<.4*len(re.sub(r'\s','',say))*RATE[lang]-.2
def alike(lang,a,b):
    r=[difflib.SequenceMatcher(None,x,y,autojunk=False).ratio() for x,y in zip(ways(lang,a),ways(lang,b))]
    return max(r if lang!='ko' else r[:2]+[1-3*(1-x) for x in r[2:]])  # letters of a syllable: one wrong letter counts more
def info(i):
    try: return json.load(open(f'clips/{i}.json'))
    except Exception: return None
# The figures of the text (n) must all be heard, one after the other: a wrong number hardly changes the rest of the comparison.
def told(lang,n,h):
    if lang=='ko': hs=[ko(h,sino),ko(h,native)];return all(any(ko(g,f) in x for f in (sino,native,str) for x in hs) or ko(' '.join(g),sino) in hs[0] or g=='20' and '스무' in hs[1] for g in n)
    for d in ([h,en(h)] if lang=='en' else [hans(h),h]):
        d=''.join(c for c in unicodedata.normalize('NFKC',d) if c in '0123456789');p=0
        for g in n:
            p=d.find(g.lstrip('0') or '0',p)
            if p<0: break
            p+=len(g.lstrip('0') or '0')
        else: return True
    return False
def worth(l,h,d): s=round(max(alike(l['lang'],x,h) for x in ([l['say'],l['t']] if l['lang']=='en' and l.get('n') or l['lang']=='ja' and l['p']=='w' else [l['say']]))*(.7 if odd(l['lang'],l['say'],d) else 1),3);return s if s<.8 or told(l['lang'],[g for g in l.get('n',[]) if g!='0' or 'cent' not in l['say']],h) else .79  # $0.60 is said "sixty cents"
for i,l in L.items():
    c=info(i)
    if c and not c['h'].startswith('3x ') and c['s']!=worth(l,c['h'],c['d']): c['s']=worth(l,c['h'],c['d']);json.dump(c,open(f'clips/{i}.json','w'),ensure_ascii=False)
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
# A short word alone often comes out badly: it gets a full stop and less chance (temperature .6: 12 instead of 7 of 16 bad words came
# out well); the fourth and the sixth time it is said three times in a row and the one in the middle is taken.
def middle(x,sr):
    w=int(.01*sr);e=[np.abs(x[i:i+w]).max()>.02 for i in range(0,len(x),w)];part=[];gap=99
    for k,v in enumerate(e):
        if v:
            if gap>=12: part.append([k,k])
            part[-1][1]=k;gap=0
        else: gap+=1
    if len(part)!=3: return None
    a,b=part[1];return x[max(0,(a-4)*w):(b+10)*w]
def work(ids):
    ls=[L[i] for i in ids];thrice=[l['p']=='w' and (info(l['id']) or {'n':0})['n'] in (3,5) for l in ls];ls=[{**l,'say':(l['say']+{'ja':'。','zh':'。'}.get(l['lang'],'. '))*3} if t else {**l,'say':l['say']+('。' if l['lang'] in ('ja','zh') else '.')} if l['p']=='w' and l['say'][-1].isalnum() else l for l,t in zip(ls,thrice)];word=ls[0]['p']=='w';limit=max(most(l['lang'],l['say']) for l in ls)
    t1=time.time();w,sr=m.generate_custom_voice(text=[l['say'] for l in ls],language=[NAME[l['lang']] for l in ls],speaker=[l['v'] for l in ls],max_new_tokens=min(700,24+int(limit*12.5*1.7)),**({'temperature':.6} if word else {}))
    t2=time.time();raw=[len(x)/sr for x in w]
    for i,l,x in zip(ids,ls,w):
        old=info(i);n=(old['n'] if old else 0)+1;x=trim(np.asarray(x,dtype=np.float32),sr);h='';s=0
        if x is not None: h=hear(l['lang'],x,sr);s=worth(l if thrice[ids.index(i)] else L[i],h,len(x)/sr)
        if thrice[ids.index(i)]:
            x=middle(x,sr) if x is not None else None
            if x is None or s<.85: s=0
            else: s=max(.8,worth(L[i],hear(l['lang'],x,sr),len(x)/sr));h='3x '+h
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
                if (c is None) if not again else (c and c['s']<.8 and c['n']<(14 if b[1]=='w' else TRIES)): todo.append(i)
            if not todo: break
            # lines of about the same length go together; a stretch of the book at a time, so that it is written often
            part=sorted(todo[:N*24],key=lambda i:len(L[i]['say']))
            K=N*2 if b[1]=='w' else N
            for a in range(0,len(part),K):
                if time.time()>=END: break
                work(part[a:a+K]);made+=len(part[a:a+K]);sec+=sum(info(i)['d'] for i in part[a:a+K])
                if made%40<K: print(*b,'again' if again else '',made,'lines',round(sec/60,1),'min in',round((time.time()-t0)/60,1),flush=True)
left=sum(info(i) is None for i in L);bad=sum((info(i) or {'s':1})['s']<.8 for i in L);print('left',left,'doubtful',bad,'made',made,round(sec/60,1),'min in',round((time.time()-t0)/60,1))
