const login=require('./login.js');
(async()=>{
 const {b,p,errs,go}=await login({width:1280,height:900});
 await go('#studio/ko/courses',5000);
 console.log(await p.evaluate(()=>({h:location.hash,links:[...document.querySelectorAll('#kotoba-studio a')].slice(0,40).map(a=>a.getAttribute('href')).filter(x=>/lesson/.test(x)).slice(0,3),btn:document.querySelectorAll('.pg-print-btn').length,heads:[...document.querySelectorAll('#main .page-head,#main .ks-header')].map(h=>h.className+':'+!!h.closest('[hidden]'))})));
 await go('#studio/ko/lesson/ko-topik-1-01',4000);
 console.log(await p.evaluate(()=>({btn:[...document.querySelectorAll('.pg-print-btn')].map(x=>!!x.closest('[hidden]')),pr:!!KotobaStudio.printable(),h1:document.querySelector('#kotoba-studio h1')?.textContent})));
 console.log(errs);await b.close();
})();
