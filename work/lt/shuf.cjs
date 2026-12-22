const fs=require("fs");
for(const f of ["lt/zh/HSK3/e3.json","lt/zh/HSK3/e5.json","lt/zh/HSK5/e2.json","lt/zh/HSK5/e5.json"]){let t=fs.readFileSync(f,"utf8");const x=JSON.parse(t);
x.sections.forEach(S=>S.exercises.forEach(q=>{const m=q.q.match(/^(.*[:：]\s*)(.+)$/);if(!m||!/ \/ /.test(m[2]))return;const c=m[2].split(/\s*\/\s*/);const n=s=>s.replace(/[，。,.？！?! ]/g,"");
if(n(q.options[q.answer])!==n(c.join("")))return;
const ord={5:[2,4,1,0,3],6:[4,1,5,2,0,3],7:[3,6,1,4,0,5,2]}[c.length];const d=ord.map(i=>c[i]);
if(q.options.some(o=>n(o)===n(d.join(""))))throw q.q;
const nq=m[1]+d.join(" / ");const a=JSON.stringify(q.q),b=JSON.stringify(nq);if(t.split(a).length!==2)throw "dup "+a;t=t.replace(a,()=>b);console.log(f,nq)}));fs.writeFileSync(f,t)}
