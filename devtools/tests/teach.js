const login=require('./login.js');
const AUTH='http://127.0.0.1:9099',P='polyglot-9747f',B=process.env.B;
const j=(u,o)=>fetch(u,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer owner'},body:JSON.stringify(o)}).then(r=>r.json());
(async()=>{
 const {b,p,errs,go}=await login({width:1280,height:900});const out=[];
 const s=await j(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x`,{email:'stu@test.local',password:'stud123',displayName:'학생'});
 await j(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts:update`,{localId:s.localId,emailVerified:true});
 await p.evaluate(uid=>firebase.firestore().collection('members').doc(uid).set({name:'김학생',email:'stu@test.local',status:'approved',provider:'password',createdAt:firebase.firestore.FieldValue.serverTimestamp()}),s.localId);
 await go('#admin',3000);
 out.push(['btn',await p.evaluate(()=>[...document.querySelectorAll('[data-teacher]')].map(b=>b.textContent))]);
 // member logs in
 const ctx2=await b.newContext({viewport:{width:1280,height:900}});const q=await ctx2.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));
 await q.goto(B);await q.waitForSelector('#acc-email');await q.fill('#acc-email','stu@test.local');await q.fill('#acc-password','stud123');await q.click('#acc-form .acc-primary');await q.waitForSelector('#sidebar',{timeout:20000});
 out.push(['member-role',await q.evaluate(()=>viewer.role)]);
 out.push(['self-grant',await q.evaluate(async()=>{try{await firebase.firestore().collection('members').doc(firebase.auth().currentUser.uid).update({teacher:true});return 'ALLOWED';}catch(e){return e.code;}})]);
 await p.click('[data-teacher]');await p.waitForTimeout(2500);
 out.push(['after-grant',await p.evaluate(()=>({tag:document.querySelector('.tag-teacher')?.textContent,btn:document.querySelector('[data-teacher]')?.textContent}))]);
 out.push(['member-live-role',await q.evaluate(()=>viewer.role)]);
 await q.evaluate(()=>location.hash='#book/ja/N5/1');await q.waitForTimeout(3000);await q.click('.bk-print-btn');await q.waitForSelector('#pg-print-dlg[open]');
 out.push(['member-kinds',await q.evaluate(()=>!!document.querySelector('#pg-print-dlg input[name=kind]'))]);
 await q.keyboard.press('Escape');
 await p.click('[data-teacher]');await p.waitForTimeout(2500);
 out.push(['after-revoke',await q.evaluate(()=>viewer.role),await p.evaluate(()=>document.querySelector('[data-teacher]')?.textContent)]);
 await q.click('.bk-print-btn');await q.waitForSelector('#pg-print-dlg[open]');
 out.push(['member-kinds2',await q.evaluate(()=>!!document.querySelector('#pg-print-dlg input[name=kind]'))]);
 out.push(['errs',errs,e2]);console.log(JSON.stringify(out));await b.close();
})();
