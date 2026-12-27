# one.py id…: (KANA=1: Japanese words are said from their kana) says a line eight times in one go and keeps the best; id:words keeps the best take in which these words were heard
import os,sys,json,re;os.environ['MALLOC_ARENA_MAX']='2'
ids=sys.argv[1:];sys.argv=['gen.py','0'];src=open('gen.py').read();exec(src[:src.index('made=0;sec=0')])
for i in ids:
    i,_,must=i.partition(':');top=-1 if must else (info(i) or {'s':-1})['s'];l=L[i];say=sound(l['say'])+'。' if os.environ.get('KANA') and l['lang']=='ja' else l['say'];w,sr=m.generate_custom_voice(text=[say]*8,language=[NAME[l['lang']]]*8,speaker=[l['v']]*8,max_new_tokens=60 if l['p']=='w' else 260,temperature=.6)
    for x in w:
        x=trim(np.asarray(x,dtype=np.float32),sr)
        if x is None: continue
        h=hear(l['lang'],x,sr);s=worth(l,h,len(x)/sr);print('RES',i,s,round(len(x)/sr,2),h,flush=True)
        if s>top and must in h:
            top=s
            x=np.clip(x*min(6,.13/max(1e-4,float(np.sqrt((x**2).mean())))),-.98,.98);sf.write(f'clips/{i}.wav',x,sr,subtype='PCM_16');json.dump({'s':s,'h':h,'n':9,'d':round(len(x)/sr,2)},open(f'clips/{i}.json','w'),ensure_ascii=False)
