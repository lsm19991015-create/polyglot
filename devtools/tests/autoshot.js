const login=require('./login.js');
(async()=>{
 const {b,ctx,p,go,errs}=await login();
 await ctx.addInitScript(()=>{globalThis.Translator={availability:async()=> 'available',create:async o=>({translate:async t=>'⟦'+o.targetLanguage+'⟧'+t.replace(/[가-힣]+/g,'x')})};});
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','en');localStorage.setItem('polyglot-auto-tr','1');});
 await p.reload();await p.waitForSelector('#sidebar');
 await go('#studio/ko/courses',1500);const h=await p.$eval('.ks-lesson-card',a=>a.getAttribute('href'));await go(h,2500);await p.screenshot({path:'auto-ko-lesson.png'});
 await go('#courses/N5',1500);const l=await p.$('a[href^="#lesson/"]');if(l){await l.click();await p.waitForTimeout(2500);await p.screenshot({path:'auto-ja-lesson.png'});}
 await p.setViewportSize({width:390,height:844});await go('#home',1500);await p.click('.tr-fab');await p.waitForTimeout(300);await p.screenshot({path:'auto-mobile.png'});
 console.log('scrollW',await p.evaluate(()=>document.documentElement.scrollWidth),'errs',errs);
 // Korean UI, browser without translator: remote shows notice
 const c2=await b.newContext({locale:'ko-KR'});const q=await c2.newPage();await q.goto('http://localhost:8794/polyglot-site/?emulator=1');await q.waitForSelector('#acc-email');await q.click('.tr-fab');await q.click('.tr-switch i');await q.waitForTimeout(6000);
 console.log('no-api notice:',await q.$eval('.tr-status',e=>e.textContent),'checked',await q.$eval('[data-tr=on]',e=>e.checked));await q.screenshot({path:'auto-noapi.png'});
 await b.close();})();
