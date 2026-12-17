const login=require('./login.js');
(async()=>{const ui=process.argv[2]||'en';const {b,ctx,p,go,errs}=await login();
 await p.evaluate(u=>localStorage.setItem('polyglot-ui-lang',u),ui);await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});await p.waitForTimeout(1500);
 const left=[];const scan=async tag=>{const r=await p.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.querySelector('#layout')||document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.data.trim();if(t&&/[가-힣]/.test(t)&&!n.parentElement.closest('[data-no-i18n],.study,.lx-study,.ks-dialogue,.phrase-panel'))out.push(t.slice(0,60));}return out;});left.push(...r.map(x=>tag+' :: '+x));};
 for(const r of ['#home','#ja','#ko','#en','#zh','#courses','#review','#records','#admin','#studio/courses','#studio/ko/words']){await go(r,1800);await scan(r);if(['#home','#ko','#admin','#studio/courses'].includes(r))await p.screenshot({path:'i18n-'+ui+'-'+r.slice(1).replace(/\//g,'_')+'.png'});}
 await go('#home',800);await p.click('[data-do=settings]');await p.waitForTimeout(500);await p.screenshot({path:'i18n-'+ui+'-settings.png'});await scan('settings');
 console.log([...new Set(left)].slice(0,80).join('\n'));console.log('errors',errs.filter(e=>!/404/.test(e)));await b.close();})();
