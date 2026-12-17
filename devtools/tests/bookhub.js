const login=require('./login.js');
(async()=>{
 const out=[];
 for(const vp of [{width:1280,height:900},{width:390,height:844}]){
  const {b,p,errs,go}=await login(vp);const tag=vp.width;
  for(const h of ['#ja','#ko','#en','#zh']){await go(h,2200);
   const el=await p.$('.bk-hub');if(el)await el.screenshot({path:`bh-${h.slice(1)}-${tag}.png`});
   out.push([h,tag,!!el,await p.evaluate(()=>document.documentElement.scrollWidth)]);}
  // open a unit then check hub remembers it
  await go('#book/ja/N4/3',3000);await go('#ja',2000);
  out.push(['remember',tag,await p.evaluate(()=>[document.querySelector('.bk-feature-tag')?.textContent,document.querySelector('.bk-feature h3')?.textContent,document.querySelector('.bk-next')?.textContent,JSON.stringify(state.bookLast)])]);
  await go('#home',2500);await p.screenshot({path:`bh-home-${tag}.png`,fullPage:false});
  out.push(['home',tag,await p.evaluate(()=>[...document.querySelectorAll('.pick-book')].map(x=>x.textContent)),await p.evaluate(()=>document.documentElement.scrollWidth)]);
  if(tag===1280){await go('#ja',2000);await p.screenshot({path:'bh-ja-page.png'});}
  out.push(['errs',tag,errs]);await b.close();
 }
 console.log(JSON.stringify(out,null,1));
})();
