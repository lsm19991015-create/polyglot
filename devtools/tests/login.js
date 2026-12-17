// Shared helper: reset emulator, create verified admin, log in, return page.
const {chromium}=require('playwright');
const AUTH='http://127.0.0.1:9099',P='polyglot-9747f';
const B=process.env.B||'http://localhost:8794/polyglot-site/?emulator=1';
const j=(u,o)=>fetch(u,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer owner'},body:JSON.stringify(o)}).then(r=>r.json());
module.exports=async(vp={width:1280,height:860})=>{
 for(let i=0;i<60;i++){try{await fetch(AUTH);break;}catch{await new Promise(r=>setTimeout(r,1000));}}
 await fetch(`${AUTH}/emulator/v1/projects/${P}/accounts`,{method:'DELETE'});
 await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${P}/databases/(default)/documents`,{method:'DELETE'});
 const a=await j(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x`,{email:'admin@test.local',password:'admin123',displayName:'관리자'});
 await j(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${P}/accounts:update`,{localId:a.localId,emailVerified:true});
 const b=await chromium.launch();const ctx=await b.newContext({viewport:vp,deviceScaleFactor:1});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(B);await p.waitForSelector('#acc-email');await p.fill('#acc-email','admin@test.local');await p.fill('#acc-password','admin123');await p.click('#acc-form .acc-primary');
 await p.waitForSelector('#sidebar',{timeout:20000});
 const go=async(h,t=1500)=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(t);};
 return {b,ctx,p,errs,go};
};
