// Browser without the Translator API (like Safari): the remote must fall back to Google's website translator.
// Google is mocked: the mock translates every Hangul text node outside translate="no" and records what it was sent.
const login=require('./login.js');
const MOCK=`(()=>{
 window.__sent=[];
 const skip=n=>{for(let e=n.parentElement;e;e=e.parentElement){if(e.getAttribute('translate')==='no'||e.classList.contains('notranslate')||e.classList.contains('skiptranslate')||/^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName))return true;}return false;};
 let lang='';
 const run=root=>{if(!lang)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const l=[];let n;while((n=w.nextNode()))if(/[가-힣]/.test(n.data)&&!skip(n))l.push(n);
  for(const t of l){__sent.push(t.data);const f=document.createElement('font');const g=document.createElement('font');g.textContent='['+lang+']'+t.data.replace(/[가-힣]+/g,'x');f.append(g);t.replaceWith(f);}
  document.documentElement.classList.add('translated-ltr');};
 new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(a=>{if(a.nodeType===1&&a.tagName!=='FONT')run(a);});}).observe(document.body,{childList:true,subtree:true});
 window.google={translate:{TranslateElement:function(o,id){const s=document.createElement('select');s.className='goog-te-combo';
  for(const v of ['','en','ja','zh-CN']){const op=document.createElement('option');op.value=v;s.append(op);}
  s.addEventListener('change',()=>{lang=s.value;run(document.body);});
  document.getElementById(id).append(s);
  const c=/googtrans=\\/ko\\/([^;]+)/.exec(document.cookie);if(c){s.value=c[1];lang=c[1];setTimeout(()=>run(document.body),50);}
 }}};
 const cb=new URL(document.currentScript.src).searchParams.get('cb');setTimeout(()=>window[cb](),100);
})();`;
(async()=>{
 const {b,ctx,p,errs,go}=await login({width:1280,height:860});
 let loads=0;
 await ctx.route('https://translate.google.com/**',r=>{loads++;r.fulfill({contentType:'text/javascript',body:MOCK});});
 await ctx.addInitScript(()=>{delete window.Translator;try{Object.defineProperty(window,'Translator',{value:undefined});}catch{}});
 // English interface, remote on
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','en');localStorage.setItem('polyglot-auto-tr','1');});
 await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});
 await go('#home',2500);
 const leftover=()=>p.evaluate(()=>{const w=document.createTreeWalker(document.querySelector('#layout'),NodeFilter.SHOW_TEXT);const out=[];let n;
  while((n=w.nextNode())){if(!/[가-힣]/.test(n.data))continue;const e=n.parentElement;if(e.closest('[translate="no"],[lang]:not(html),ruby'))continue;out.push(n.data.trim().slice(0,40));}return out;});
 console.log('script loads',loads,'html class',await p.evaluate(()=>document.documentElement.className),'cookie',await p.evaluate(()=>document.cookie));
 console.log('status',await p.locator('.tr-status').textContent());
 console.log('home leftover',(await leftover()).slice(0,8));
 await go('#ja',2500);console.log('ja hub leftover',(await leftover()).slice(0,8));
 await go('#lesson/N5/3',3000);console.log('lesson leftover',(await leftover()).slice(0,8));
 console.log('ruby on translated text',await p.locator('font ruby').count(),'ja text kept',await p.locator('[lang="ja"]').first().textContent().catch(()=>null));
 await go('#records',2000);await go('#admin',3500);
 const sent=await p.evaluate(()=>window.__sent);
 console.log('sent count',sent.length,'name sent',sent.filter(s=>s.includes('관리자')).slice(0,5),'email sent',sent.filter(s=>s.includes('@')).length);
 console.log('banner hidden',await p.evaluate(()=>getComputedStyle(document.getElementById('google_translate_element')).left));
 await p.screenshot({path:__dirname+'/safari-lesson.png'});
 // Turn off
 await p.locator('.tr-fab').click();await p.locator('[data-tr="on"]').uncheck();await p.waitForLoadState('load');await p.waitForSelector('#sidebar',{timeout:20000});await p.waitForTimeout(1500);
 console.log('after off: cookie',JSON.stringify(await p.evaluate(()=>document.cookie)),'loads',loads,'fonts',await p.locator('font').count());
 // Korean interface: turning on switches to the chosen language and translates on the web
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','ko');});await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});
 await p.locator('.tr-fab').click();await p.selectOption('[data-tr="lang"]','zh');
 await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>{}),p.locator('[data-tr="on"]').check()]);
 await p.waitForSelector('#sidebar',{timeout:20000});await p.waitForTimeout(2500);
 console.log('ko→zh: ui',await p.evaluate(()=>localStorage.getItem('polyglot-ui-lang')),'html lang',await p.evaluate(()=>document.documentElement.lang),'cookie',await p.evaluate(()=>document.cookie),'leftover',(await leftover()).slice(0,5));
 await p.setViewportSize({width:390,height:844});await go('#ja',2000);await p.screenshot({path:__dirname+'/safari-mobile.png'});
 console.log('scrollW',await p.evaluate(()=>document.documentElement.scrollWidth),'top',await p.evaluate(()=>getComputedStyle(document.body).top));
 console.log('errors',errs);
 await b.close();
})();
