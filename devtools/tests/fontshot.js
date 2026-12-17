const login=require('./login.js');
(async()=>{
 const {b,ctx,p,go,errs}=await login();
 const bad=[];p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url().replace(/.*polyglot-site\//,''))});
 const shot=async(n)=>{await p.waitForTimeout(1200);await p.screenshot({path:'font-'+n+'.png'});};
 await p.evaluate(()=>localStorage.setItem('polyglot-ui-lang','ko'));await p.reload();await p.waitForSelector('#sidebar');
 await go('#ja',1500);await shot('ko-ja');
 await go('#courses/N5',1200);const l=await p.$('a[href^="#lesson/"]');await l.click();await shot('ko-lesson');
 await go('#studio/zh/courses',1500);const h=await p.$eval('.ks-lesson-card',a=>a.getAttribute('href'));await go(h,1500);await shot('ko-zhlesson');
 // English UI with mock auto-translation
 await ctx.addInitScript(()=>{globalThis.Translator={availability:async()=>'available',create:async o=>({translate:async t=>({en:'This explanation was translated into English for the learner.',ja:'この解説は学習者のために日本語に翻訳されました。',zh:'这段讲解已为学习者翻译成中文。'})[o.targetLanguage]})};});
 for(const ui of ['en','ja','zh']){await p.evaluate(u=>{localStorage.setItem('polyglot-ui-lang',u);localStorage.setItem('polyglot-auto-tr','1');},ui);await p.reload();await p.waitForSelector('#sidebar');await go('#courses/N5',1000);const l2=await p.$('a[href^="#lesson/"]');await l2.click();await shot(ui+'-lesson');}
 const fams=await p.evaluate(()=>[...new Set([...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family))]);
 console.log('loaded font families',fams,'bad',[...new Set(bad)].slice(0,5),'errs',errs.slice(0,3));
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','ko');localStorage.setItem('polyglot-auto-tr','0')});await p.reload();await p.waitForSelector('#sidebar');await go('#ko',1500);await shot('ko-mobile');console.log('scrollW',await p.evaluate(()=>document.documentElement.scrollWidth));
 await b.close();})();
