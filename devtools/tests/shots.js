const login=require('./login.js');(async()=>{const {b,p,go,errs}=await login();
for(const c of (process.argv[2]||'ja,ko,en,zh').split(',')){await go('#'+c,2500);await p.screenshot({path:(process.argv[3]||'cur')+'-'+c+'.png',fullPage:true});}
console.log('errors',errs);await b.close();})();
