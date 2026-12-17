const login=require('./login.js');
(async()=>{const {b,ctx,p,go}=await login();
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','en');});await p.reload();await p.waitForSelector('#sidebar');
 await go('#studio/ko/courses',1500);const h=await p.$eval('.ks-lesson-card',a=>a.getAttribute('href'));await go(h,2500);
 console.log(await p.evaluate(()=>{const f=t=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(n.data.trim()===t){let e=n.parentElement,path=[];while(e&&e!==document.body){path.push(e.tagName+(e.getAttribute('lang')?'[lang='+e.getAttribute('lang')+']':'')+(e.className?'.'+String(e.className).split(' ')[0]:''));e=e.parentElement;}return path.slice(0,6).join(' < ');}return 'not found';};return ['듣기','선생님','한국어 수업 첫날 자기소개','이름과 나라, 직업을 말하며 자기를 소개합니다.'].map(t=>t+' => '+f(t));}));
 await b.close();})();
