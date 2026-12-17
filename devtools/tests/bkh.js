const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login({width:390,height:800});await go('#book/ja/N5/1',2500);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.bk-tools>*')].map(e=>e.className+' '+e.getBoundingClientRect().height)));
const pr=await p.$('.bk-print-btn');await pr.click();await p.waitForTimeout(800);console.log('dlg',await p.evaluate(()=>!!document.querySelector('#pg-print-dlg[open]')));await b.close();})();
