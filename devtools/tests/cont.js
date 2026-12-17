const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login({width:1280,height:900});
 await go('#book/ja/N4/3',3000);await go('#ja',2500);
 console.log(JSON.stringify(await p.evaluate(()=>[document.querySelector('.hero h2')?.textContent,document.querySelector('.hero .btn')?.getAttribute('href'),document.querySelector('.today-cell b')?.textContent,document.querySelector('.lv-tabs [aria-selected="true"]')?.textContent])),errs);await b.close();})();
