const login=require('./login.js');
(async()=>{const {b,ctx,p,errs,go}=await login({width:1280,height:900});await go('#book/ja/N5',2500);
await p.reload();await p.waitForTimeout(4000);
console.log('ctrl',await p.evaluate(()=>!!navigator.serviceWorker.controller),await p.evaluate(()=>caches.keys()));
console.log('btn',await p.evaluate(()=>document.querySelector('.bk-print-btn')?.textContent));
await ctx.setOffline(true);await p.reload();await p.waitForTimeout(3000);
console.log('offline h1',await p.evaluate(()=>document.querySelector('h1')?.textContent));
console.log(errs);await b.close();})();
