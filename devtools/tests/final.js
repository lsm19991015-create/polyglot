const login=require('./login.js');
(async()=>{
 const {b,p,go,errs}=await login();
 const bad=[];p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url().replace(/.*polyglot-site\//,''))});
 for(const c of ['ja','ko','en','zh']){await go('#'+c,1800);await p.screenshot({path:'final-'+c+'.png',fullPage:false});}
 // roadmap link check: ko level 3
 await go('#ko',1200);const hrefs=await p.$$eval('.road-card',a=>a.map(x=>x.getAttribute('href')));console.log('ko road',hrefs);
 await p.click('.road-card:nth-child(3)');await p.waitForTimeout(1500);console.log('after click',await p.evaluate(()=>location.hash),await p.$$eval('.ks-lesson-card .ks-tags',t=>[...new Set(t.map(x=>x.textContent.slice(0,6)))]));
 for(const c of ['en','zh']){await go('#'+c,1200);const h=await p.$$eval('.road-card',a=>a.map(x=>x.getAttribute('href')));console.log(c,h);}
 // phrase audio button presence
 await go('#en',1200);console.log('say buttons',await p.$$eval('[data-hub-say]',x=>x.length));
 await p.setViewportSize({width:390,height:844});await go('#zh',1500);await p.screenshot({path:'final-zh-m.png',fullPage:true});
 console.log('scrollW',await p.evaluate(()=>document.documentElement.scrollWidth));
 console.log('errs',errs,'bad',[...new Set(bad)]);await b.close();})();
