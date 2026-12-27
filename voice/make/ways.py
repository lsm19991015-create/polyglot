# ways.py ways.json: a line that stays bad is written in other ways ({id:[text,…]}), eight times each; the best take is kept
import os,sys,json;os.environ['MALLOC_ARENA_MAX']='2'
W=json.load(open(sys.argv[1]));sys.argv=['gen.py','0'];src=open('gen.py').read();exec(src[:src.index('made=0;sec=0')])
for i,ts in W.items():
    l=L[i];top=(info(i) or {'s':-1})['s']
    for n,t in enumerate(ts):
        w,sr=m.generate_custom_voice(text=[t]*8,language=[NAME[l['lang']]]*8,speaker=[l['v']]*8,max_new_tokens=260,temperature=.7)
        for x in w:
            x=trim(np.asarray(x,dtype=np.float32),sr)
            if x is None: continue
            h=hear(l['lang'],x,sr);s=worth(l,h,len(x)/sr);print('RES',i,n,s,round(len(x)/sr,2),h,flush=True)
            if s>top:
                top=s;x=np.clip(x*min(6,.13/max(1e-4,float(np.sqrt((x**2).mean())))),-.98,.98);sf.write(f'clips/{i}.wav',x,sr,subtype='PCM_16');json.dump({'s':s,'h':h,'n':9,'d':round(len(x)/sr,2)},open(f'clips/{i}.json','w'),ensure_ascii=False)
