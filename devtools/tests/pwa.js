const login=require('./login.js');const {devices}=require('playwright');
(async()=>{
 const {b,ctx,p,errs,go}=await login({width:1280,height:900});const out=[];
 await go('#download',2500);
 out.push(['desk',await p.evaluate(async()=>({h1:document.querySelector('main h1')?.textContent,hero:document.querySelector('.dl-hero h2')?.textContent,cards:[...document.querySelectorAll('.dl-card h2')].map(x=>x.textContent),here:document.querySelector('.dl-here h2')?.textContent,nav:!!document.querySelector('.nav-item[href="#download"].active'),sw:!!(await navigator.serviceWorker.getRegistration()),mf:(await (await fetch('manifest.webmanifest')).json()).name}))]);
 await p.screenshot({path:'pv/dl-desk.png',fullPage:true});
 await p.evaluate(()=>location.reload());await p.waitForTimeout(4000);
 out.push(['controlled',await p.evaluate(()=>!!navigator.serviceWorker.controller)]);
 const cached=await p.evaluate(async()=>{const ks=await caches.keys();const c=await caches.open(ks[0]);return (await c.keys()).length;});out.push(['cached',cached]);
 const st=await ctx.storageState({indexedDB:true});
 for(const [name,dev,ua] of [['android',devices['Pixel 7'],null],['iphone',devices['iPhone 14'],null],['kakao-ios',devices['iPhone 14'],devices['iPhone 14'].userAgent+' KAKAOTALK 10.4.5']]){
  const c=await b.newContext({...dev,storageState:st,...(ua?{userAgent:ua}:{})});const q=await c.newPage();q.on('pageerror',e=>errs.push(name+':'+e.message));
  await q.goto(process.env.B+'#download');await q.waitForSelector('main h1',{timeout:20000});await q.waitForTimeout(2500);
  out.push([name,await q.evaluate(()=>({hero:document.querySelector('.dl-hero h2')?.textContent,here:document.querySelector('.dl-here h2')?.textContent,btns:[...document.querySelectorAll('.dl-hero .btn')].map(x=>x.textContent+'|'+(x.getAttribute('href')||'').slice(0,40)),sw:document.documentElement.scrollWidth}))]);
  await q.screenshot({path:'pv/dl-'+name+'.png'});await c.close();}
 out.push(['errs',errs]);console.log(JSON.stringify(out,null,0));await b.close();
})();
