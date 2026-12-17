const login=require('./login.js');
(async()=>{const {b,ctx,p,errs,go}=await login({width:1280,height:900});
await go('#ko',3000);
const lv=await p.$('.lv-panel');console.log('home picker',await p.evaluate(()=>document.querySelector('.lv-panel .bk-gloss')?.textContent));
await (await p.$('.lv-section')).screenshot({path:'pv/gl-home.png'});
await go('#book/ko/TOPIK1/1',3000);
console.log('unit picker',await p.evaluate(()=>document.querySelector('.bk-gloss')?.textContent));
await p.click('[data-bk-gloss="ja"]');await p.waitForTimeout(1500);
console.log('after ja',await p.evaluate(()=>({note:document.querySelector('.bk-gloss-note')?.textContent,pressed:document.querySelector('[data-bk-gloss="ja"]').getAttribute('aria-pressed'),ex:document.querySelector('.bk-explain-text')?.lang})));
await p.screenshot({path:'pv/gl-unit.png'});
await p.click('[data-bk-gloss="en"]');await p.waitForTimeout(800);
for(const r of ['#book/ko/TOPIK1/r1','#book/ko/TOPIK1/t1','#book/ko/TOPIK1']){await go(r,2500);console.log(r,await p.evaluate(()=>document.querySelectorAll('.bk-gloss').length));}
console.log(errs);await b.close();})();
