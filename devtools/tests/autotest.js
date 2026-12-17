const login=require('./login.js');
(async()=>{
 const {b,ctx,p,go,errs}=await login();
 // fake on-device translator: marks output with ⟦EN⟧ so we can see what got translated
 await ctx.addInitScript(()=>{globalThis.Translator={availability:async()=> 'available',create:async o=>({translate:async t=>{await new Promise(r=>setTimeout(r,2));return '⟦'+o.targetLanguage+'⟧'+t.replace(/[가-힣]+/g,'x');}})};});
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','en');localStorage.setItem('polyglot-auto-tr','1');});
 await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});await p.waitForTimeout(2500);
 const left=async()=>p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.data.trim();if(t&&/[가-힣]/.test(t)&&!n.parentElement.closest('[translate=no],script,style,.tr-remote'))o.push(t.slice(0,40));}return o;});
 const leaked=async()=>p.evaluate(()=>[...document.querySelectorAll('[translate=no]')].filter(e=>/⟦/.test(e.textContent)).map(e=>e.outerHTML.slice(0,100)));
 for(const r of ['#home','#ja','#ko','#courses/N5','#studio/ko/courses','#studio/ko/words','#en/A1','#zh/HSK1']){await go(r,2500);console.log(r,'left:',(await left()).slice(0,5),'protected-but-translated:',(await leaked()).slice(0,3));}
 // open a Korean-course lesson and a Japanese lesson
 await go('#studio/ko/courses',1500);const h=await p.$eval('.ks-lesson-card',a=>a.getAttribute('href'));await go(h,3000);
 console.log('ko lesson left',(await left()).slice(0,5),'leaked',(await leaked()).slice(0,3));
 const sample=await p.evaluate(()=>[...document.querySelectorAll('[lang="ko"]')].slice(0,3).map(e=>e.textContent.slice(0,40)));console.log('ko target text kept:',sample);
 await p.screenshot({path:'auto-ko-lesson.png'});
 await go('#ja',1500);await p.click('.tr-fab');await p.waitForTimeout(400);await p.screenshot({path:'auto-remote.png'});
 // turning off reloads and restores Korean
 await Promise.all([p.waitForNavigation(),p.click('.tr-switch i')]);await p.waitForSelector('#sidebar');await p.waitForTimeout(1500);
 console.log('after off, auto flag',await p.evaluate(()=>localStorage.getItem('polyglot-auto-tr')),'marks',await p.evaluate(()=>document.body.textContent.includes('⟦')));
 console.log('errs',errs);await b.close();})();
