// Real N1 book through the textbook viewer: every unit, review and test page renders without errors.
const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login({width:1280,height:860});
 await p.evaluate(()=>localStorage.setItem('polyglot-ui-lang','ko'));await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});
 await go("#ko",2500);console.log('hub strip',await p.locator('.bk-strip, [class*="bk-hub"]').count());
 await go("#book/ko",2000);await p.screenshot({path:__dirname+'/rbk-shelf.png'});
 await go('#book/ko/TOPIK1',3000);console.log('contents rows',await p.locator('main a[href^="#book/ko/TOPIK1/"]').count());await p.screenshot({path:__dirname+'/rbk-contents.png'});
 const ids=[...Array(50)].map((_,i)=>String(i+1)).concat(['r1','r2','r3','r4','r5','t1','t2']);const bad=[];
 for(const id of ids){await go('#book/ko/TOPIK1/'+id,600);const r=await p.evaluate(()=>({h:document.querySelector('main').scrollHeight,q:document.querySelectorAll('main .bk-q, main [data-q]').length,ruby:document.querySelectorAll('main ruby').length,w:document.documentElement.scrollWidth,txt:document.querySelector('main').innerText.length}));
  if(r.txt<800||r.w>1280)bad.push(id+':'+JSON.stringify(r));if(id==='1'||id==='25'||id==='r1'||id==='t1')console.log(id,JSON.stringify(r));}
 console.log('bad',bad);
 await go('#book/ko/TOPIK1/25',1500);await p.screenshot({path:__dirname+'/rbk-u25.png',fullPage:false});
 await p.setViewportSize({width:390,height:844});await go('#book/ko/TOPIK1/12',1500);console.log('mobile scrollW',await p.evaluate(()=>document.documentElement.scrollWidth));await p.screenshot({path:__dirname+'/rbk-m12.png'});
 await go('#book/ko/TOPIK1/t1',1500);await p.screenshot({path:__dirname+'/rbk-mt1.png'});
 console.log('errors',errs);await b.close();})();
