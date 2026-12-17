const login=require('./login.js');
(async()=>{
 const {b,ctx,p,go,errs}=await login();
 const mode=process.argv[2]||'keep';
 await ctx.addInitScript(m=>{
  globalThis.__calls=[];
  globalThis.Translator={availability:async()=>'available',create:async o=>({translate:async t=>{
   __calls.push(t);
   let out='‹'+t.replace(/[가-힣]+/g,'w')+'›';
   if(m==='drop')out=out.replace(/⟦\d+⟧/g,'');
   return out;}})};
 },mode);
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','ja');localStorage.setItem('polyglot-auto-tr','1');});
 await p.reload();await p.waitForSelector('#sidebar');
 await go('#courses/N3',1200);
 const links=await p.$$eval('a[href^="#lesson/"]',a=>a.map(x=>x.getAttribute('href')));await go(links[3],3500);console.log('at',await p.evaluate(()=>location.hash),'ruby in main',await p.evaluate(()=>document.querySelectorAll('main ruby').length));
 const res=await p.evaluate(()=>{
  const paras=[...document.querySelectorAll('main p, main li, main dd')].filter(e=>e.querySelector('ruby'));
  return {htmlLang:document.documentElement.lang,
   withRuby:paras.length,
   sample:paras.slice(0,2).map(e=>e.innerHTML.slice(0,240)),
   hangulLeft:[...document.querySelectorAll('main *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&/[가-힣]/.test(n.data))&&!e.closest('[translate=no]')).map(e=>e.textContent.slice(0,40)).slice(0,5),
   calls:__calls.filter(c=>c.includes('⟦')).slice(0,2)};
 });
 console.log(mode,JSON.stringify(res,null,1));console.log('errs',errs);await b.close();
})();
