#!/usr/bin/env node
/* Builds the level tests: lt/<lang>/<id>/e<n>.json -> lt-<lang>-<id>.js, and lt-index.js (rounds per test).
   Usage: node lt/build.cjs [--check]   (--check only validates). Rounds must be numbered e1, e2, … without gaps. */
"use strict";
const fs=require("fs"),path=require("path");
const ROOT=path.join(__dirname,".."),SRC=__dirname,check=process.argv.includes("--check");
const GROUPS={ja:["lang","read","listen"],ko:["listen","read"],en:["lang","read","listen"],zh:["listen","read","write"]};
let errors=0;const err=(f,m)=>{errors++;console.error(f+": "+m);};
const index={};
for(const lang of fs.readdirSync(SRC).filter(d=>fs.statSync(path.join(SRC,d)).isDirectory())){
 for(const id of fs.readdirSync(path.join(SRC,lang))){
  const dir=path.join(SRC,lang,id),files=fs.readdirSync(dir).filter(f=>/^e\d+\.json$/.test(f)).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1)));
  const exams=[],seen=new Map();
  files.forEach((f,i)=>{
   const file=lang+"/"+id+"/"+f;if(f!=="e"+(i+1)+".json")err(file,"rounds must be e1…eN without gaps");
   let x;try{x=JSON.parse(fs.readFileSync(path.join(dir,f),"utf8"));}catch(e){err(file,"bad JSON: "+e.message);return;}
   if(x.n!==i+1)err(file,"n must be "+(i+1));
   if(!Array.isArray(x.sections)||!x.sections.length){err(file,"no sections");return;}
   x.sections.forEach((s,si)=>{
    const where=file+" section "+(si+1);
    if(!s.name)err(where,"no name");
    if(!GROUPS[lang]?.includes(s.group))err(where,"group must be one of "+GROUPS[lang]);
    if(!Array.isArray(s.exercises)||!s.exercises.length)err(where,"no exercises");
    (s.exercises||[]).forEach((q,qi)=>{
     const w=where+" q"+(qi+1);
     if(!q.q)err(w,"no question");
     if(!Array.isArray(q.options)||(/^H\d$/.test(id)?q.options.length<3||q.options.length>6:q.options.length!==4)||q.options.some(o=>typeof o!=="string"||!o.trim()))err(w,"needs 4 options");
     else if(new Set(q.options).size!==q.options.length)err(w,"duplicate options");
     if(!(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length))err(w,"answer must be 0-3");
     if(!q.explain)err(w,"no explain");
     else if(lang!=="ko"&&!/[가-힣]/.test(q.explain))err(w,"explain must be in Korean");
     if(lang==="ko")for(const g of ["ja","zh","ko"])if(!q["explain_"+g])err(w,"missing explain_"+g);
     if(q.passage!=null&&!s.passages?.[q.passage])err(w,"passage "+q.passage+" missing");
     if(s.group==="listen"&&(!Array.isArray(q.script)||!q.script.length||q.script.some(l=>!l.t)))err(w,"listening needs a script");
     const sig=(q.script?q.script.map(l=>l.t).join("|"):"")+"#"+q.q+"#"+q.options.join("|")+(/번째에 올 단락/.test(q.q)?"#"+s.passages?.[q.passage]?.text:"");
     if(seen.has(sig))err(w,"same question as "+seen.get(sig));else seen.set(sig,w);
    });
   });
   delete x.minutes;exams.push(x);
  });
  if(!exams.length)continue;
  index[lang+"/"+id]=exams.length;
  const counts=exams.map(x=>x.sections.map(s=>s.exercises.length).join("+"));
  console.log(lang+"/"+id+": "+exams.length+" round(s), questions "+counts.join(", "));
  if(!check&&!errors)fs.writeFileSync(path.join(ROOT,"lt-"+lang+"-"+id+".js"),'"use strict";\n(globalThis.PolyglotLTData||(globalThis.PolyglotLTData={}))['+JSON.stringify(lang+"/"+id)+']='+JSON.stringify(exams)+";\n");
 }
}
if(!check&&!errors)fs.writeFileSync(path.join(ROOT,"lt-index.js"),'"use strict";\nglobalThis.PolyglotLTIndex='+JSON.stringify(index)+";\n");
console.log(errors+" errors");process.exit(errors?1:0);
