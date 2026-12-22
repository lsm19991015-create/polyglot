const login=require('/tmp/claude-0/s/058808953152/scratchpad/dt/devtools/tests/login.js');
(async()=>{const {b,p,errs,go}=await login();p.setDefaultTimeout(4000);p.on('dialog',d=>d.accept());await go('#book/ko/TOPIK3/t1',2500);
const n=await p.evaluate(()=>{const t=PolyglotBooks['ko/TOPIK3'].tests[0];let n=0;t.sections.forEach((s,si)=>s.exercises.forEach((x,i)=>{if(x.passage!=null&&i<8){const e=document.querySelector(`[data-bk-key="ko/TOPIK3/t1#${si}"][data-bk-pick="${i}"][data-bk-opt="${(x.answer+1)%4}"]`);if(e){e.click();n++;}}}));return [n,document.querySelector('.bk-opt')?.dataset.bkKey];});console.log(n);
await p.click('.bk-timer [data-bk-submit]');await p.waitForTimeout(400);
console.log('cards',await p.evaluate(()=>{const c=Object.entries(state.cards);return [c.length,c[0]?.[0],c[0]?.[1].front.slice(0,160).replace(/\n/g,' / '),JSON.stringify(state).length]}));
await go('#dictation/zh/HSK1/3',1200);console.log(await p.evaluate(()=>document.querySelector('#tl-input').placeholder));
console.log('errs',JSON.stringify(errs));await b.close();})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
