/* node check.cjs lt/zh/HSK4/e1.json … : counts, spread, key-vs-explain hints, duplicates against every other round of the language */
const fs=require("fs"),path=require("path");process.chdir("/home/user/polyglot");
const norm=s=>String(s).toLowerCase().replace(/[\s'"‘’“”.,!?。，！？、:：;；]/g,"");
const files=process.argv.slice(2),all={};
const load=f=>JSON.parse(fs.readFileSync(f,"utf8"));
const texts=x=>x.sections.flatMap(s=>[...(s.passages||[]).map(p=>p.text),...s.exercises.flatMap(q=>[(q.script||[]).map(l=>l.t).join(" ")])]).filter(Boolean);
for(const f of files){const x=load(f);console.log("== "+f);const lang=f.split("/")[1];
 for(const s of x.sections){const c=[0,0,0,0];s.exercises.forEach(q=>c[q.answer]++);console.log(" "+s.id,s.exercises.length,"spread",c.join("/"),Math.max(...c)/s.exercises.length>.35?"  <-- uneven":"");
  s.exercises.forEach((q,i)=>{if(/^\([A-D]\)$/.test(q.options[0])){const m=q.explain.match(/\(([A-D])\)/);if(m&&m[1]!=="ABCD"[q.answer])console.log("  KEY? "+s.id+" "+(i+1)+" explain names ("+m[1]+"), key "+"ABCD"[q.answer]);return;}
   const e=norm(q.explain),pos=q.options.map(o=>e.indexOf(norm(o))),k=pos[q.answer],o=pos.filter((p,j)=>p>=0&&j!==q.answer);
   if(o.length&&(k<0||Math.min(...o)<k))console.log("  key? "+s.id+" "+(i+1)+" key="+q.options[q.answer]+" | "+q.explain.slice(0,110));});}
 const mine=new Set(texts(x).flatMap(t=>t.split(/[。！？.!?\n]/)).map(norm).filter(t=>t.length>=(lang==="zh"?9:24)));
 for(const lv of fs.readdirSync("lt/"+lang))for(const g of fs.readdirSync("lt/"+lang+"/"+lv)){const p="lt/"+lang+"/"+lv+"/"+g;if(p===f)continue;let y;try{y=load(p);}catch{continue;}
  for(const t of texts(y).flatMap(t=>t.split(/[。！？.!?\n]/)).map(norm))if(mine.has(t))console.log("  dup with "+p+": "+t.slice(0,60));}}
