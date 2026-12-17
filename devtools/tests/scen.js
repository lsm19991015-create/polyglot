const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login();
 await p.evaluate(()=>localStorage.setItem('polyglot-ui-lang','en'));await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});
 for(const u of ['#script/ja/hira','#script/zh/quiz','#ja']){await go(u,1500);
  console.log(u,await p.evaluate(()=>[document.querySelector('#sidebar .nav-item.active')?.textContent,document.querySelector('main h1')?.textContent,document.querySelector('main .micro')?.textContent,[...document.querySelectorAll('.sc-nav a, .sc-pool b, .sc-strip b')].map(a=>a.textContent).join(' | ')]));}
 await go('#script/zh/strokes',1200);await p.screenshot({path:__dirname+'/sc-en-zh-strokes.png'});
 console.log(errs);await b.close();})();
