// Screenshot tour of every kind of screen, to see where pictures exist and where they are missing.
const login=require('./login.js');
const R=process.argv.slice(2);
(async()=>{
 const {b,p,errs,go}=await login({width:1280,height:860});
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','ko');});await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});
 for(const r of R){await go('#'+r,2500);
  const info=await p.evaluate(()=>({imgs:document.querySelectorAll('main img').length,svgs:[...document.querySelectorAll('main svg')].filter(s=>s.getBoundingClientRect().width>80).length,h:document.querySelector('main').scrollHeight}));
  console.log(r,JSON.stringify(info));
  await p.screenshot({path:__dirname+'/tour-'+r.replace(/[\/%]/g,'_')+'.png',fullPage:false});}
 console.log('errors',errs);await b.close();
})();
