const login=require('./login.js');
(async()=>{const {b,ctx,p,errs,go}=await login({width:1280,height:900});
await go('#book/ko/TOPIK2/1',3000);
for(const g of ['ja','zh']){await p.click('[data-bk-gloss="'+g+'"]');await p.waitForTimeout(2500);
 console.log(g,await p.evaluate(()=>({note:!!document.querySelector('.bk-gloss-note'),goal:document.querySelector('.page-head p')?.textContent,ex:document.querySelector('.bk-explain-text')?.textContent.slice(0,60),lang:document.querySelector('.bk-explain-text')?.lang,word:document.querySelector('.bk-word span')?.textContent,sum:document.querySelector('.bk-trans summary')?.textContent})));
 await p.screenshot({path:'pv/gl-'+g+'.png'});}
await go('#book/ko/TOPIK2/t1',2500);console.log('t1',await p.evaluate(()=>document.querySelector('.bk-qs li')?.textContent.slice(0,120)));
await go('#book/ko/TOPIK2/2',2500);console.log('T2 note',await p.evaluate(()=>document.querySelector('.bk-gloss-note')?.textContent));
await go('#book/ko/TOPIK2/1',2500);await p.evaluate(()=>{window.print=()=>{};});await p.click('.bk-print-btn');await p.waitForTimeout(600);
await p.click('#pg-print-dlg .btn.primary');await p.waitForTimeout(2500);
console.log('print zh',await p.evaluate(()=>{const t=document.querySelector('#bk-print')?.innerText||'';return /[一-龥]/.test(t)}));
await p.click('[data-bk-gloss="en"]').catch(()=>{});console.log(errs);await b.close();})();
