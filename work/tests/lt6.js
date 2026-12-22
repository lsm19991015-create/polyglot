const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login({width:1280,height:900});p.on('dialog',d=>d.accept());
const lines=()=>p.evaluate(()=>[...document.querySelectorAll('.lt-panel h2')].map(e=>e.innerText).join(',')+' || '+[...document.querySelectorAll('.lv-row')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' | '));
const take=async(lang,id,skip,every)=>{await go('#lt/'+lang+'/'+id,900);await p.click('[data-lt-begin]').catch(()=>{});await p.waitForTimeout(1500);
 const h=await p.evaluate(()=>location.hash),r=Number(h.split('/')[3]);
 const x=await p.evaluate(([k,r,every])=>{const s=PolyglotLTData[k][r-1].sections;let i=0,bad=0;const run=state.ltRun[k+'/'+r];s.forEach((S,si)=>S.exercises.forEach((q,qi)=>{const w=i++%every===0;if(w)bad++;run.a[si+'-'+qi]=w?(q.answer+1)%4:q.answer;}));persist();return [i,bad,document.querySelectorAll('.bk-q').length,document.querySelectorAll('.lt-listen').length,document.querySelectorAll('.lt-passage').length];},[lang+'/'+id,r,every]);
 await p.click('.lt-end [data-lt-submit]');await p.waitForTimeout(900);
 console.log(id,'r'+r,'items/bad/shown/listen/passages',x.join('/'),'|',(await p.evaluate(()=>document.querySelector('.lt-sum')?.innerText+' | '+document.querySelector('.bk-sum-label.bad')?.innerText+' | '+[...document.querySelectorAll('.lt-est')].map(e=>e.innerText).join(' ~ '))).replace(/\s+/g,' '));};
await go('#lt/ko',900);console.log(await lines());await p.screenshot({path:'/tmp/claude-0/s/058808953152/scratchpad/lt-ko2.png',fullPage:true});
for(let g=1;g<=6;g++)await take('ko','L'+g,0,g===6?2:4);
await take('ko','L6',0,5);
await go('#lt/en',700);console.log(await lines());await go('#lt/zh',700);console.log(await lines());await go('#lt/ja',700);console.log(await lines());
// injected full TOEIC and HSK6 with existing data, to test scoring code
await p.evaluate(()=>{PolyglotLTIndex['en/F']=1;PolyglotLTIndex['zh/HSK6']=1;});
await go('#lt/en/A1',900);await go('#lt/zh/HSK5',900);await p.waitForTimeout(800);
await p.evaluate(()=>new Promise(r=>{const s=document.createElement('script');s.src='lt-en-A1.js';s.onload=r;document.head.append(s)}));await p.evaluate(()=>new Promise(r=>{const s=document.createElement('script');s.src='lt-zh-HSK5.js';s.onload=r;document.head.append(s)}));
await p.evaluate(()=>{PolyglotLTData['en/F']=[PolyglotLTData['en/A1'][0]];PolyglotLTData['zh/HSK6']=[PolyglotLTData['zh/HSK5'][0]];});
await go('#lt/en',700);console.log(await lines());await take('en','F',0,4);await take('zh','HSK6',0,4);
console.log('lock',await p.evaluate(()=>{const L=PolyglotLock;return [L.auto('en',{lt:{'en/F':[{grade:600,pass:true}]}}),L.auto('en',{lt:{}}),L.auto('ko',{lt:{'ko/L1':[{pass:true}],'ko/L2':[{pass:true}]}}),JSON.stringify(L.book('en',0,{book:{}}))]}));
for(const r of ['book/en/A1','book/en/B1/t4','book/en/A2/t5']){await go('#'+r,1500);console.log(r,await p.evaluate(()=>[document.querySelector('h1')?.innerText,document.querySelectorAll('.bk-q,.bk-row').length,[...document.querySelectorAll('.bk-row b')].slice(-5).map(e=>e.innerText).join('/')].join(' | ')));}
await p.setViewportSize({width:390,height:844});for(const r of ['lt/ko','lt/en','lt/ko/L3']){await go('#'+r,600);console.log('overflow',r,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));}
console.log('errs',JSON.stringify(errs));await b.close();})();
