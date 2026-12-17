const login=require('./login.js');
(async()=>{
 const {b,p,errs,go}=await login({width:1280,height:900});const out=[];
 await p.evaluate(()=>{window.print=()=>{window.__printed=(window.__printed||0)+1;};});
 // dialog flow on a unit page
 await go('#book/ko/TOPIK1/5',3500);
 await p.click('.bk-print-btn');await p.waitForTimeout(300);
 out.push(['dlg',await p.evaluate(()=>!!document.querySelector('#bk-print-dlg[open]'))]);
 await p.click('#bk-print-dlg input[value="key"]');await p.click('#bk-print-dlg button[value="print"]');await p.waitForTimeout(400);
 out.push(['printed',await p.evaluate(()=>[window.__printed,document.querySelectorAll('#bk-print .pr-doc').length,document.querySelectorAll('#bk-print .pr-keypage').length])]);
 await p.emulateMedia({media:'print'});
 await p.pdf({path:'print-ko1-u5-student-key.pdf',format:'A4',printBackground:true});
 await p.emulateMedia({media:'screen'});
 // teacher version of a JLPT test, and a range from contents
 const make=async(lang,level,what,opts,file)=>{await go('#book/'+lang+'/'+level,2500);
  await p.evaluate(([lang,level,what,opts])=>{const r=document.getElementById('bk-print')||Object.assign(document.body.appendChild(document.createElement('div')),{id:'bk-print'});r.innerHTML=PolyglotBook.printDocs(lang,level,what,opts);document.body.classList.add('bk-printing');},[lang,level,what,opts]);
  await p.emulateMedia({media:'print'});await p.pdf({path:file,format:'A4',printBackground:true});await p.emulateMedia({media:'screen'});
  await p.evaluate(()=>document.body.classList.remove('bk-printing'));};
 await make('ja','N4',{no:'t1'},{kind:'teacher',trans:true},'print-n4-t1-teacher.pdf');
 await make('ja','N5',{range:[1,3],reviews:true},{kind:'student',trans:false},'print-n5-u1-3-student.pdf');
 await go('#book/ja/N5',2000);
 out.push(['contentsBtn',await p.evaluate(()=>document.querySelector('.bk-print-btn')?.textContent)]);
 out.push(['errs',errs]);console.log(JSON.stringify(out));await b.close();
})();
