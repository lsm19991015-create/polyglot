# one.py id…: says a line eight times in one go and keeps the best
import os,sys,json,re;os.environ['MALLOC_ARENA_MAX']='2'
ids=sys.argv[1:];sys.argv=['gen.py','0'];src=open('gen.py').read();exec(src[:src.index('made=0;sec=0')])
for i in ids:
    l=L[i];w,sr=m.generate_custom_voice(text=[l['say']]*8,language=[NAME[l['lang']]]*8,speaker=[l['v']]*8,max_new_tokens=60)
    for x in w:
        x=trim(np.asarray(x,dtype=np.float32),sr)
        if x is None: continue
        h=hear(l['lang'],x,sr);s=worth(l,h,len(x)/sr);print('RES',i,s,round(len(x)/sr,2),h,flush=True)
        if s>info(i)['s']:
            x=np.clip(x*min(6,.13/max(1e-4,float(np.sqrt((x**2).mean())))),-.98,.98);sf.write(f'clips/{i}.wav',x,sr,subtype='PCM_16');json.dump({'s':s,'h':h,'n':9,'d':round(len(x)/sr,2)},open(f'clips/{i}.json','w'),ensure_ascii=False)
