const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login();await p.evaluate(()=>localStorage.setItem('polyglot-ui-lang','ko'));await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});
 await go('#script/zh/strokes',1500);await p.locator('.sc-grid').first().screenshot({path:__dirname+'/sc-zh-strokes-grid.png'});
 await go('#script/ko/final',1200);await p.screenshot({path:__dirname+'/sc-ko-final.png'});
 await go('#script/en/quiz',800);await p.locator('[data-sc-quiz="pairs"]').click();await p.waitForTimeout(300);await p.locator('.sc-opt').first().click();await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/sc-en-q.png'});
 console.log(errs);await b.close();})();
