const login=require('./login.js');const fs=require('fs');
(async()=>{const {b,p,go}=await login();
 const routes=['#home','#ja','#ko','#en','#zh','#courses','#courses/N5','#daily','#business','#lesson/N5/0','#en/courses','#en/A1','#en/A1/0','#zh/courses','#zh/HSK1','#zh/HSK1/0',
  '#studio','#studio/courses','#studio/courses/jlpt','#studio/dialogues','#studio/reading','#studio/words','#studio/ko','#studio/ko/courses','#studio/ko/words','#studio/ko/dialogues','#studio/ko/reading','#studio/en/words','#studio/zh/courses','#review','#records','#admin'];
 const seen={};
 const grab=async(tag)=>{const r=await p.evaluate(()=>{const out=[];const H=/[가-힣]/;
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const t=n.data.replace(/\s+/g,' ').trim();if(!t||!H.test(t))continue;const el=n.parentElement;if(el.closest('script,style'))continue;
   let path=[];let e=el;for(let i=0;i<4&&e&&e!==document.body;i++){path.unshift(e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):''));e=e.parentElement;}
   out.push([t,path.join('>')]);}
  for(const el of document.querySelectorAll('[placeholder],[aria-label],[title]'))for(const a of ['placeholder','aria-label','title']){const v=el.getAttribute(a);if(v&&H.test(v))out.push([v,'@'+a]);}
  out.push([document.title,'@doctitle']);return out;});
  for(const [t,path] of r){(seen[t]=seen[t]||{n:0,paths:new Set(),routes:new Set()});seen[t].n++;seen[t].paths.add(path);seen[t].routes.add(tag);}};
 for(const r of routes){await go(r,r.startsWith('#studio')?2200:1300);await grab(r);}
 // a studio lesson & ja lesson
 for(const c of ['ja','ko','en','zh']){const id=await p.evaluate(async c=>{await KotobaStudio.ensure(c);const l=(c==='ja'?KotobaCurriculum.lessons:KotobaStudioPacks[c].lessons)[3];return l.id;},c);
  await go((c==='ja'?'#studio/lesson/':'#studio/'+c+'/lesson/')+encodeURIComponent(id),2000);await grab('studio-lesson-'+c);}
 await go('#home',1000);await p.click('[data-do=settings]');await p.waitForTimeout(500);await grab('settings');
 await p.keyboard.press('Escape');
 const out=Object.entries(seen).map(([t,v])=>({t,n:v.n,paths:[...v.paths].slice(0,3),routes:[...v.routes].slice(0,4)}));
 fs.writeFileSync('strings.json',JSON.stringify(out,null,1));console.log(out.length);await b.close();})();
