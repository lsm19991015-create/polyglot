// Reload each language hub several times: the hero picture id should vary, no errors, the book strip shows on #ja.
const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login({width:1280,height:860});
 for(const c of ['ja','ko','en','zh']){const seen=new Set();for(let i=0;i<8;i++){await p.goto(process.env.B.replace('?','?r='+i+'&')+'#'+c);await p.waitForSelector('.hero-art',{timeout:20000});seen.add(await p.getAttribute('.hero-art','data-hero'));}
  console.log(c,[...seen].sort().join(' '));await p.screenshot({path:__dirname+'/hr-'+c+'.png'});}
 await go('#ja',2000);console.log('book strip links',await p.locator('.hub-books a').count());
 await go('#book/ja/N5/25',1500);console.log('banner h',await p.evaluate(()=>document.querySelector('.scene-banner')?.getBoundingClientRect().height));
 console.log('errors',errs);await b.close();})();
