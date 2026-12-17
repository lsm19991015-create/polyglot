const login=require('./login.js');
(async()=>{
 const {b,p,errs,go}=await login({width:1280,height:900});const out=[];
 await p.evaluate(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1;};});
 const dlg=async(btn='.pg-print-btn')=>{try{await p.waitForSelector(btn+':visible',{timeout:8000});}catch(e){console.log('NOBTN',await p.evaluate(()=>({h:location.hash,btn:[...document.querySelectorAll('.pg-print-btn')].map(x=>[!!x.closest('[hidden]'),x.getBoundingClientRect().width]),heads:[...document.querySelectorAll('#main .page-head,#main .ks-header')].length})));throw e;}await p.click(btn);await p.waitForSelector('#pg-print-dlg[open]');};
 const info=()=>p.evaluate(()=>{const d=document.querySelector('#pg-print-dlg');return {choices:[...d.querySelectorAll('input[name=choice]')].map(x=>x.value),kinds:!d.querySelector('.pp-kinds').hidden&&!!d.querySelector('input[name=kind]'),note:!!d.querySelector('p.pp-kinds')};});
 const set=async(o)=>p.evaluate(o=>{const f=document.querySelector('#pg-print-dlg form');for(const [k,v] of Object.entries(o)){const el=f.elements[k];if(k==='choice'||k==='kind'){const r=[...f.querySelectorAll('input[name='+k+']')].find(x=>x.value===v);r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));}else if(el.type==='checkbox')el.checked=v;else el.value=v;}},o);
 const print=async(file)=>{const n0=await p.evaluate(()=>window.__printed||0);await p.click('#pg-print-dlg button[value="print"]');await p.waitForTimeout(2200);
  const r=await p.evaluate(()=>({printed:window.__printed||0,docs:document.querySelectorAll('#bk-print .pr-doc').length,cells:document.querySelectorAll('#bk-print .pw-c').length,lines:document.querySelectorAll('#bk-print .pw-4l').length,ans:document.querySelectorAll('#bk-print .pr-ans,#bk-print .right,#bk-print .pw-a').length,key:document.querySelectorAll('#bk-print .pr-keypage').length,len:document.querySelector('#bk-print').innerHTML.length}));
  if(file){await p.emulateMedia({media:'print'});await p.pdf({path:file,format:'A4',printBackground:true});await p.emulateMedia({media:'screen'});}
  await p.evaluate(()=>dispatchEvent(new Event('afterprint')));r.ok=r.printed===n0+1;return r;};
 // 1 book unit, owner
 await go('#book/ja/N5/3',3000);await dlg('.bk-print-btn');out.push(['book-owner',await info()]);
 await set({choice:'words',ws_trace:'2',ws_size:'16',ws_extra:'1'});out.push(['book-words',await print('p2-n5-u3-words.pdf')]);
 await dlg('.bk-print-btn');await set({choice:'dictation',kind:'key'});out.push(['book-dict-key',await print('p2-n5-u3-dict-key.pdf')]);
 // 2 as a student
 await p.evaluate(()=>{viewer.role='member';});
 await dlg('.bk-print-btn');out.push(['book-student',await info()]);await set({choice:'book'});out.push(['book-student-print',await print()]);
 await p.evaluate(()=>{viewer.role='owner';});
 // 3 script sheets
 await go('#script/ja/hira',2500);out.push(['script-btn',await p.evaluate(()=>!!document.querySelector('.pg-print-btn'))]);
 await dlg();out.push(['script',await info()]);await set({choice:'glyphs',gl_set:'hira',gl_from:'0',gl_to:'1',gl_trace:'3',gl_size:'16',gl_extra:'0'});out.push(['ja-hira',await print('p2-ja-hira.pdf')]);
 await go('#script/ko/consonants',2500);await dlg();await set({choice:'glyphs',gl_set:'table'});out.push(['ko-table',await print('p2-ko-table.pdf')]);
 await dlg();await set({choice:'glyphs',gl_set:'cons',gl_trace:'3',gl_size:'20'});out.push(['ko-cons',await print('p2-ko-cons.pdf')]);
 await go('#script/en/abc',2500);await dlg();await set({choice:'glyphs',gl_set:'pair',gl_size:'16',gl_trace:'3'});out.push(['en-pair',await print('p2-en-pair.pdf')]);
 await dlg();await set({choice:'glyphs',gl_set:'words',gl_trace:'2'});out.push(['en-words',await print('p2-en-words.pdf')]);
 await go('#script/zh/tones',2500);await dlg();await set({choice:'glyphs',gl_set:'hanzi',gl_size:'16',gl_trace:'3'});out.push(['zh-hanzi',await print('p2-zh-hanzi.pdf')]);
 await dlg();await set({choice:'glyphs',gl_set:'tones'});out.push(['zh-tones',await print('p2-zh-tones.pdf')]);
 // 4 studio lesson + words
 await go('#studio/ko/courses',4000);const href=await p.evaluate(()=>document.querySelector('#kotoba-studio a[href*="/lesson/"]')?.getAttribute('href'));
 await go(href,3000);await dlg();out.push(['studio-lesson',href,await info()]);await set({choice:'handout',kind:'teacher'});out.push(['studio-handout',await print('p2-ko-studio-lesson-teacher.pdf')]);
 await go('#studio/words',4000);await dlg();out.push(['studio-words',await info()]);await set({choice:'words',wl_n:'10'});out.push(['ja-words',await print('p2-ja-studio-words.pdf')]);
 // 5 JA curriculum lesson
 await go('#lesson/N5/2',2500);await dlg();out.push(['ja-lesson',await info()]);await set({choice:'handout',kind:'student'});out.push(['ja-handout',await print('p2-ja-lesson.pdf')]);
 // 6 other pages: screen print
 await go('#en/courses',2500);await dlg();out.push(['en-courses',await info()]);out.push(['screen',await print('p2-en-courses-screen.pdf')]);
 await go('#review',2000);out.push(['review-btn',await p.evaluate(()=>!!document.querySelector('.pg-print-btn'))]);
 await go('#ja',2000);out.push(['hub-btn',await p.evaluate(()=>document.querySelectorAll('.pg-print-btn').length)]);
 out.push(['errs',errs]);console.log(JSON.stringify(out,null,0));await b.close();
})();
