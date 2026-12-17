const login=require('./login.js');
(async()=>{const {b,ctx,p,errs,go}=await login({width:1280,height:900});

await go('#download',2500);
console.log(await p.evaluate(()=>document.querySelector('.dl-notice')?.textContent));console.log(await p.evaluate(()=>document.querySelector('.dl-hero p')?.textContent+' || '+[...document.querySelectorAll('.dl-here .dl-steps li')].map(x=>x.textContent).join(' / ')));
await p.screenshot({path:'pv/dl-desk2.png'});console.log(errs);await b.close();})();
