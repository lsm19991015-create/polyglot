const login=require('/tmp/claude-0/s/058808953152/scratchpad/dt/devtools/tests/login.js');const S='/tmp/claude-0/s/058808953152/scratchpad/tools/';
(async()=>{const {b,ctx,p:p0,errs}=await login({width:1280,height:900});
await p0.evaluate(k=>localStorage.setItem(k,'ko'),process.env.KEY);
const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(process.env.B);await p.waitForSelector('#sidebar',{timeout:20000});
 await p.evaluate(()=>{globalThis.said=[];speechSynthesis.speak=u=>{said.push([u.lang,u.rate,u.text.slice(0,20)]);};});
 return {p,go:async(h,t=600)=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(t);},txt:s=>p.evaluate(s=>document.querySelector(s)?.innerText.replace(/\s+/g,' ').slice(0,300),s)};};
const A=async()=>{const {p,go,txt}=await open();
await go('#dictation/zh',1500);console.log('list',await txt('.tl-units'));
await go('#dictation/zh/HSK1/20',700);const line=await p.evaluate(()=>PolyglotBooks['zh/HSK1'].units[19].dialogue.lines[0]);
await p.click('.tl-listen .btn.primary');await p.click('[data-tl-slow]');console.log('said',await p.evaluate(()=>JSON.stringify(said)));
await p.fill('#tl-input',line.t.slice(0,-3)+'吗');await p.click('[data-tl=check]');await p.waitForTimeout(200);console.log('diff',line.t,'|',await txt('.tl-result'));await p.screenshot({path:S+'dict.png'});
await p.click('[data-tl=next]');await p.waitForTimeout(200);const l2=await p.evaluate(()=>PolyglotBooks['zh/HSK1'].units[19].dialogue.lines[1]);await p.fill('#tl-input',l2.p.normalize('NFD').replace(/[\u0300-\u036f]/g,''));await p.click('[data-tl=check]');await p.waitForTimeout(150);console.log('pinyin',await txt('.tl-result'));
let n=0;while(!(await p.$('.tl-done'))&&n++<60){const g=await p.$('[data-tl=giveup]');if(g)await g.click();await p.waitForTimeout(20);await p.click('[data-tl=next]');await p.waitForTimeout(20);}
console.log('done',await txt('.tl-done'),'| state',await p.evaluate(()=>JSON.stringify(state.drill)));await p.screenshot({path:S+'done.png'});
await go('#speaking/ja/N5/3',1500);await p.screenshot({path:S+'speak.png'});console.log('speak',await txt('.tl-card'));
await p.setViewportSize({width:390,height:844});for(const r of ['dictation/en/B1/3','speaking/zh/HSK2/4','grammar/en','grammar/zh/compare']){await go('#'+r,1300);console.log('ov',r,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:S+'m-'+r.replace(/\//g,'_')+'.png'});}};
const C=async()=>{const {p,go,txt}=await open();
await go('#grammar/ko',1200);console.log('gram',await txt('#tl-gres'));await p.fill('#tl-gq','because');await p.waitForTimeout(150);console.log(await txt('.tl-count'));await p.click('.tl-g-open');await p.waitForTimeout(1500);console.log('body',await txt('.tl-g-body'));
await p.click('[data-tl-pick]');await p.click('.tl-g:nth-child(2) [data-tl-pick]');await p.waitForTimeout(100);await p.screenshot({path:S+'gram.png'});await p.click('.tl-gbar a');await p.waitForTimeout(1500);console.log('mine',await txt('.tl-cmp'));await p.screenshot({path:S+'mine.png',fullPage:true});
await go('#words/ja/N5',1200);console.log('words',await txt('.tl-all'),await txt('.tl-units'));await go('#words/ja/N5/3',400);await p.screenshot({path:S+'words.png'});
await go('#words/ja/N5/3/test',400);await p.screenshot({path:S+'test.png'});
let n=0;while(!(await p.$('.tl-done'))&&n++<30){await p.keyboard.press(String(1+n%4));await p.waitForTimeout(30);await p.click('[data-tl=wnext]');await p.waitForTimeout(20);}
console.log('test done',await txt('.tl-done'),await p.evaluate(()=>JSON.stringify(state.vocab)));await p.screenshot({path:S+'tdone.png'});
await go('#words/ja/N5/3/cards',400);await p.click('[data-tl=wshow]');await p.waitForTimeout(100);await p.screenshot({path:S+'card.png'});await p.click('[data-tl=wyes]');
await p.setViewportSize({width:390,height:844});for(const r of ['words/zh/HSK3/all','words/en/B1/3']){await go('#'+r,1300);console.log('ov',r,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:S+'m-'+r.replace(/\//g,'_')+'.png'});}};
const r=await Promise.allSettled([A(),C()]);r.forEach((x,i)=>x.status==='rejected'&&console.log('FAIL',i,x.reason.message.slice(0,500)));
console.log('errs',JSON.stringify(errs));await b.close();})();
