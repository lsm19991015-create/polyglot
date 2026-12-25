# pack.py <site folder> [book …]: the lines of ok.json become one sound file a unit, voice/<book>/<unit>.mp3, and voice/<book>.json says where each line is
import json,os,sys,subprocess,hashlib,numpy as np,soundfile as sf
R,site=24000,sys.argv[1];L=[json.loads(x) for x in open('lines.jsonl')];ok=set(json.load(open('ok.json')));B={}
for l in L:
    if l['id'] in ok: B.setdefault(l['k'],{}).setdefault(l['u'],[]).append((l['t'],l['id']))
for k,units in B.items():
    if len(sys.argv)>2 and k not in sys.argv[2:]: continue
    name=k.replace('/','-');d=f'{site}/voice/{name}';os.makedirs(d,exist_ok=True);out={};size=0
    for u,lines in units.items():
        raw=b'';at=0;rows=[];seen=set()
        for t,i in lines:
            if t in seen: continue
            seen.add(t)
            p=subprocess.run(['ffmpeg','-v','error','-i',f'clips/{i}.wav','-af','loudnorm=I=-18:TP=-2:LRA=7','-ar',str(R),'-ac','1','-f','s16le','-'],capture_output=True,check=True).stdout
            n=len(p)//2/R;rows.append([t,round(at,2),round(at+n+.12,2)]);raw+=p+b'\0'*(2*int(.4*R));at+=n+int(.4*R)/R
        f=f'{d}/{u}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','32k','-write_xing','0','-id3v2_version','0',f],input=raw,check=True)
        b=open(f,'rb').read();size+=len(b);out[u]={'f':f'{u}.mp3?v='+hashlib.sha1(b).hexdigest()[:8],'l':rows}
    json.dump(out,open(f'{site}/voice/{name}.json','w'),ensure_ascii=False,separators=(',',':'));print(k,len(out),'units',round(size/1e6,1),'MB')
