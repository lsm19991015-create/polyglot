const {chromium}=require('playwright');
const B='http://localhost:8794/polyglot-site/?emulator=1';
(async()=>{const b=await chromium.launch();
 for(const [ui,vp] of [['ja',{width:1280,height:800}],['en',{width:390,height:844}],['zh',{width:1280,height:800}]]){
  const ctx=await b.newContext({viewport:vp,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(B);await p.evaluate(u=>localStorage.setItem('polyglot-ui-lang',u),ui);await p.reload();await p.waitForSelector('#acc-email');await p.waitForTimeout(800);
  const ko=await p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.data.trim();if(t&&/[가-힣]/.test(t)&&!n.parentElement.closest('[data-no-i18n],script,style'))o.push(t);}return o;});
  const ph=await p.evaluate(()=>[...document.querySelectorAll('[placeholder]')].map(e=>e.placeholder));
  await p.screenshot({path:'login-'+ui+'.png'});
  const ow=await p.evaluate(()=>document.documentElement.scrollWidth);
  console.log(ui,'korean left:',JSON.stringify(ko),'placeholders',JSON.stringify(ph),'scrollW',ow,'errs',errs);
  await ctx.close();}
 // Korean default: nothing changed
 const ctx=await b.newContext({locale:'ko-KR'});const p=await ctx.newPage();await p.goto(B);await p.waitForSelector('#acc-email');console.log('ko default ui=',await p.evaluate(()=>document.documentElement.dataset.ui));
 const ctx2=await b.newContext({locale:'en-US'});const p2=await ctx2.newPage();await p2.goto(B);await p2.waitForSelector('#acc-email');console.log('en browser ui=',await p2.evaluate(()=>document.documentElement.dataset.ui));
 await b.close();})();
