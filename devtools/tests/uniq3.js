const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login();
const routes=['#book/ja/N3','#book/ja/N3/7','#ja'];
const all=new Map();let bad=0;
for(const r of routes){const t0=Date.now();await go(r,2000);
 const res=await p.evaluate(()=>{const els=[...document.querySelectorAll('.scene-thumb svg,.scene-head svg,.scene-banner svg,.ks-scene svg,.lx-card-top svg,.quick-scene svg,.course-scene svg')];
  const h=els.map(e=>e.outerHTML);const c={};h.forEach(x=>c[x]=(c[x]||0)+1);return {n:h.length,uniq:Object.keys(c).length,hs:h};});
 const dup=res.n-res.uniq;if(dup)bad++;
 res.hs.forEach(h=>{const s=all.get(h)||new Set();s.add(r);all.set(h,s);});
 console.log(r.padEnd(22),'pics',res.n,'unique',res.uniq,dup?'DUP '+dup:'');}
console.log('distinct pictures seen',all.size);
console.log('errors',JSON.stringify(errs));await b.close();})();
