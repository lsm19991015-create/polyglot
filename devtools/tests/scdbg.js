const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login();
 await go('#script/ja/quiz',800);await p.locator('[data-sc-quiz]').first().click();await p.waitForTimeout(400);
 console.log(await p.evaluate(()=>document.querySelector('.sc-body').innerHTML.slice(0,600)));
 console.log(errs);await b.close();})();
