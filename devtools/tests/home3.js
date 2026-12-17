const login=require('./login.js');
(async()=>{
 const out=[];
 for(const vp of [{width:1280,height:900},{width:390,height:844}]){
  const {b,p,errs,go}=await login(vp);
  await p.evaluate(()=>PolyglotI18n.set&&PolyglotI18n.set('ko')).catch(()=>{});await p.waitForTimeout(1500);
  for(const c of ['ja','ko','en','zh']){await go('#'+c,2500);
   await p.screenshot({path:`h3-${c}-${vp.width}.png`,fullPage:true});
   out.push([c,vp.width,await p.evaluate(()=>[document.documentElement.scrollHeight,document.documentElement.scrollWidth,document.querySelectorAll('.lv-tabs button').length,document.querySelectorAll('.lv-row').length])]);}
  if(vp.width===1280){await go('#ja',1500);await p.click('[data-hub-level="ja:2"]');await p.waitForTimeout(800);out.push(['tab',await p.evaluate(()=>[state.settings.hubLevel,document.querySelector('.lv-panel h3')?.textContent])]);}
  out.push(['errs',vp.width,errs]);await b.close();
 }
 console.log(JSON.stringify(out));
})();
