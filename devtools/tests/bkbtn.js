const login=require('./login.js');
(async()=>{const {b,ctx,p,errs,go}=await login({width:1280,height:900});
for(const [r,n] of [['#book/ja/N5','toc'],['#book/ja/N5/1','unit'],['#book/ja/N5/t1','test']]){await go(r,2500);
 const h=await p.$('.page-head');await h.screenshot({path:'pv/bk-'+n+'.png'});
 console.log(n,await p.evaluate(()=>[...document.querySelectorAll('.page-head button, .page-head label')].map(x=>x.className+':'+x.textContent.trim())));}
await p.setViewportSize({width:390,height:800});await go('#book/ja/N5/1',2500);await (await p.$('.page-head')).screenshot({path:'pv/bk-unit-m.png'});
console.log(errs);await b.close();})();
