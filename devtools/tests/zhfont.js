const login=require('./login.js');
(async()=>{
 const {b,ctx,p,go,errs}=await login();
 // Mock translator returning the same Chinese the user saw, to reproduce the hero title.
 await ctx.addInitScript(()=>{globalThis.Translator={availability:async()=>'available',create:async o=>({translate:async t=>t.includes('be동사로')?'以 be 动词介绍自己':t.includes('문법')?'语法 · 12 分钟':'这段讲解已为学习者翻译成中文。'})};});
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','zh');localStorage.setItem('polyglot-auto-tr','1');});
 await p.reload();await p.waitForSelector('#sidebar');
 await go('#en',3000);
 const hero=await p.$('.hero');await hero.screenshot({path:'zh-hero.png'});
 const fams=await p.evaluate(()=>[...new Set([...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family))]);
 const cdp=await ctx.newCDPSession(p);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 const {root}=await cdp.send('DOM.getDocument');const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.hero h2'});
 const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});
 console.log('lang',await p.evaluate(()=>document.documentElement.lang),'loaded',fams,'hero h2 glyph fonts',fonts,'errs',errs);
 await b.close();})();
