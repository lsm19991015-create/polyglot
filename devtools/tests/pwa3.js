const login=require('./login.js');
(async()=>{const {b,ctx,p,errs,go}=await login({width:1280,height:900});
await go('#download',2500);
console.log(await p.evaluate(()=>document.querySelector('.dl-notice')?.textContent));
await p.evaluate(()=>{const s=document.querySelector('#ui-lang, select');});
await p.screenshot({path:'pv/dl-desk3.png'});console.log(errs);await b.close();})();
