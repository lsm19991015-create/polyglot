const login=require('./login.js');
(async()=>{
 const {b,p,errs,go}=await login({width:1280,height:900});
 await p.evaluate(()=>{window.print=()=>{};});
 await go('#script/ja/hira',2500);
 await p.click('.pg-print-btn');await p.waitForSelector('#pg-print-dlg[open]');await p.click('#pg-print-dlg button[value="print"]');await p.waitForTimeout(2200);
 await p.emulateMedia({media:'print'});
 console.log(await p.evaluate(()=>[...document.querySelectorAll('body *, html > *')].filter(e=>!e.closest('#bk-print')&&e.getBoundingClientRect().width>50&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden').map(e=>e.tagName+'#'+e.id+'.'+e.className+' '+JSON.stringify(e.getBoundingClientRect())).slice(0,10)));
 await b.close();
})();
