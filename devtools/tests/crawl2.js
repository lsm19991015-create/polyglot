// Extra screens: signed-out, sign-up, pending, lesson steps, studio lesson tabs, admin.
const login=require('./login.js');const fs=require('fs');
const grabFn=()=>{const out=[];const H=/[가-힣]/;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){const t=n.data.replace(/\s+/g,' ').trim();if(!t||!H.test(t))continue;const el=n.parentElement;if(el.closest('script,style'))continue;
  const path=[];let e=el;for(let i=0;i<4&&e&&e!==document.body;i++){path.unshift(e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):''));e=e.parentElement;}out.push([t,path.join('>')]);}
 for(const el of document.querySelectorAll('[placeholder],[aria-label],[title]'))for(const a of ['placeholder','aria-label','title']){const v=el.getAttribute(a);if(v&&/[가-힣]/.test(v))out.push([v,'@'+a]);}
 out.push([document.title,'@doctitle']);return out;};
(async()=>{
 const {b,p,go}=await login();const seen={};
 const grab=async tag=>{for(const [t,path] of await p.evaluate(grabFn)){(seen[t]=seen[t]||{paths:new Set(),routes:new Set()});seen[t].paths.add(path);seen[t].routes.add(tag);}};
 const click=async s=>{const el=await p.$(s);if(el){await el.click().catch(()=>{});await p.waitForTimeout(500);return true;}return false;};
 await go('#lesson/N5/0',1500);for(let i=0;i<4;i++){await grab('ja-lesson'+i);if(!await click('[data-do=advance]:not([disabled])'))break;}
 await go('#en/A1/0',1500);for(let i=0;i<4;i++){await grab('en-lesson'+i);if(!await click('[data-lx-act=advance]:not([disabled])'))break;}
 await go('#zh/HSK1/0',1500);await grab('zh-lesson');
 for(const c of ['ja','ko']){
  await go(c==='ja'?'#studio/courses':'#studio/'+c+'/courses',2500);const id=await p.evaluate(()=>{const a=document.querySelector('.ks-lesson-card');return decodeURIComponent(a.getAttribute('href').split('/lesson/')[1]);});
  for(const tab of ['','/dialogue','/reading','/quiz','/words']){await go((c==='ja'?'#studio/lesson/':'#studio/'+c+'/lesson/')+encodeURIComponent(id)+tab,1500);await grab('studio-'+c+tab);}
 }
 await go('#studio/words',1500);if(await click('[data-ks-action=wordMode][data-value=quiz]'))await grab('words-quiz');
 await go('#review',800);await grab('review');await go('#records',800);await grab('records');
 await go('#admin',2000);await grab('admin');
 await click('[data-do=copy-link]');await grab('toast');
 await go('#home',800);await click('[data-do=settings]');await grab('settings');await click('#modal [data-do=logout]');
 await p.waitForSelector('#acc-email',{timeout:15000});await grab('login');await click('[data-acc=tab-join]');await grab('join');
 await click('[data-acc=tab-login]');await click('[data-acc=reset]');await grab('reset-empty');
 await p.fill('#acc-email','x@test.local');await p.fill('#acc-password','wrongpw');await click('#acc-form .acc-primary');await p.waitForTimeout(1500);await grab('login-error');
 await click('[data-acc=tab-join]');await p.fill('#acc-name','테스트');await p.fill('#acc-email','new@test.local');await p.fill('#acc-password','pass1234');await click('#acc-form .acc-primary');
 await p.waitForTimeout(3000);await grab('pending');
 const out=Object.entries(seen).map(([t,v])=>({t,paths:[...v.paths].slice(0,3),routes:[...v.routes].slice(0,4)}));
 fs.writeFileSync('strings2.json',JSON.stringify(out,null,1));console.log(out.length);await b.close();
})();
