const login=require('./login.js');
(async()=>{
 const {b,p,errs,go}=await login({width:1280,height:900});
 await go('#script/ja/write',2500);await p.screenshot({path:'pv/s-script.png',clip:{x:220,y:0,width:1060,height:330}});
 await p.click('.pg-print-btn');await p.waitForSelector('#pg-print-dlg[open]');await p.waitForTimeout(300);await p.screenshot({path:'pv/s-dlg-teacher.png'});
 await p.keyboard.press('Escape');
 await p.evaluate(()=>{viewer.role='member';});
 await go('#book/ko/TOPIK1/5',3000);await p.click('.bk-print-btn');await p.waitForSelector('#pg-print-dlg[open]');await p.waitForTimeout(300);await p.screenshot({path:'pv/s-dlg-student.png'});
 await p.keyboard.press('Escape');
 await p.setViewportSize({width:390,height:844});await go('#studio/ko/lesson/ko-topik-1-01',3000);await p.screenshot({path:'pv/s-mobile.png'});
 console.log(errs);await b.close();
})();
