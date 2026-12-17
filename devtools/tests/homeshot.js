const login=require('./login.js');
(async()=>{
 const {b,p,go}=await login({width:1280,height:900});
 await p.evaluate(()=>PolyglotI18n?.set&&0);
 for(const c of ['ja','ko']){await go('#'+c,2500);await p.screenshot({path:'home-'+c+'-full.png',fullPage:true});
  console.log(c,await p.evaluate(()=>[document.documentElement.scrollHeight,[...document.querySelectorAll('main h2')].map(h=>h.textContent).join(' | ')]));}
 await b.close();
})();
