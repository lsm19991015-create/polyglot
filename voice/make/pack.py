# pack.py <site folder> [book[:parts] …]: the texts of ok.json become one sound file for each part of a unit and voice/<book>.json says where
# each text is. Parts: d dialogue → <unit>.mp3 (32 or 24 kbps, plays everywhere), r reading, e examples, w words → <unit>r.webm … (Opus, 20 kbps).
# A part is written when all its texts have been spoken; parts that are not named, or not ready, stay as they are.
import json,os,re,sys,subprocess,hashlib,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
R,site=24000,sys.argv[1];L=[json.loads(x) for x in open('lines.jsonl')];ok=set(json.load(open('ok.json')));B={};wait=set()
want={a.split(':')[0]:(a.split(':')+['drew'])[1] for a in sys.argv[2:]}
for l in L:
    if want and l['p'] not in want.get(l['k'],''): continue
    if not os.path.exists(f"clips/{l['id']}.json"): wait.add((l['k'],l['p']));continue
    b=B.setdefault(l['k'],{}).setdefault(l['p'],{}).setdefault(l['u'],[])
    if l['id'] in ok: b.append((l['t'],l['id']))
def sound(i,p):
    # dialogues: the voices of two people are made equally loud; the others are one voice, already at one level (gen.py)
    if p=='d':
        x=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',f'clips/{i}.wav','-af','loudnorm=I=-18:TP=-2:LRA=7','-ar',str(R),'-ac','1','-f','s16le','-'],capture_output=True,check=True).stdout
        return x
    return sf.read(f'clips/{i}.wav',dtype='int16')[0].tobytes()
# Levels 1 and 2 were made with 32 kbps; from level 3 on 24, so that the whole site stays below the 1 GB of GitHub Pages.
RATE=lambda d:'32k' if re.search(r'(TOPIK|HSK)[12]$|N[54]$|A[12]$',d) else '24k'
def unit(d,p,u,lines):
    raw=[];at=0;rows=[];seen=set();gap=.4 if p=='d' else .3
    for t,i in lines:
        if t in seen: continue
        seen.add(t);x=sound(i,p);n=len(x)//2/R;rows.append([t,round(at,2),round(at+n+.12,2)]);raw+=[x,b'\0'*(2*int(gap*R))];at+=n+int(gap*R)/R
    name=f'{u}.mp3' if p=='d' else f'{u}{p}.webm';f=f'{d}/{name}'
    code=['-c:a','libmp3lame','-b:a',RATE(d),'-write_xing','0','-id3v2_version','0'] if p=='d' else ['-c:a','libopus','-b:a','20k','-frame_duration','60','-application','audio','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact','-cluster_time_limit','1000']
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-']+code+[f],input=b''.join(raw),check=True)
    b=open(f,'rb').read();return {'f':f'{name}?v='+hashlib.sha1(b).hexdigest()[:8],'l':rows},len(b)
for k,parts in B.items():
    name=k.replace('/','-');d=f'{site}/voice/{name}';os.makedirs(d,exist_ok=True);out={}
    try: out=json.load(open(f'{site}/voice/{name}.json'))
    except Exception: pass
    for p,units in parts.items():
        if (k,p) in wait: print(k,p,'not ready');continue
        with ThreadPoolExecutor(3) as pool: done=list(pool.map(lambda x:unit(d,p,*x),units.items()))
        for u,(r,_) in zip(units,done):
            o=out.setdefault(str(u),{})
            if p=='d': o.update(r)
            else: o[p]=r
        print(k,p,len(units),'units',round(sum(n for _,n in done)/1e6,1),'MB')
    json.dump(out,open(f'{site}/voice/{name}.json','w'),ensure_ascii=False,separators=(',',':'))
