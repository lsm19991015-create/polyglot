#!/usr/bin/env node
"use strict";
/* Checks the textbook sources in books/<lang>/<level>/ against SPEC.md and writes book-<lang>-<level>.js.
   Usage: node books/build.cjs [lang[/level]]   e.g. node books/build.cjs ja/N5
   Exit code 1 when any file has an error; files with errors are not built. */
const fs=require("fs"),path=require("path");
const ROOT=path.join(__dirname),SITE=path.join(__dirname,"..");
const LEVELS={ja:["N5","N4","N3","N2","N1"],ko:["TOPIK1","TOPIK2","TOPIK3","TOPIK4","TOPIK5","TOPIK6"],en:["A1","A2","B1","B2","C1","C2"],zh:["HSK1","HSK2","HSK3","HSK4","HSK5","HSK6"]};
const SCRIPT={ja:/[぀-ヿ一-鿿]/,ko:/[가-힣]/,en:/[A-Za-z]/,zh:/[一-鿿]/};
const HANGUL=/[가-힣]/;
const CHECK=process.argv.includes("--check");
const arg=process.argv.slice(2).find(a=>!a.startsWith("--"))||"";
let errors=0,warnings=0;
const say=(lvl,file,msg)=>{console.log((lvl==="E"?"ERROR ":"warn  ")+file+": "+msg);lvl==="E"?errors++:warnings++;};

function checkExercises(list,file,lang,min,max){
 const errs=[];
 if(!Array.isArray(list))return ["exercises missing"];
 if(list.length<min||list.length>max)errs.push("exercises: "+list.length+" (want "+min+"–"+max+")");
 list.forEach((x,i)=>{
  const at="exercise "+(i+1);
  if(typeof x.q!=="string"||!x.q.trim())errs.push(at+": no question");
  if(!Array.isArray(x.options)||x.options.length!==4)errs.push(at+": needs 4 options");
  else{
   if(new Set(x.options.map(o=>String(o).trim())).size!==4)errs.push(at+": duplicate options");
   if(x.options.some(o=>!String(o).trim()))errs.push(at+": empty option");
  }
  if(!Number.isInteger(x.answer)||x.answer<0||x.answer>3)errs.push(at+": answer must be 0–3");
  if(typeof x.explain!=="string"||x.explain.trim().length<6)errs.push(at+": explain too short");
  if(x.script!=null&&(!Array.isArray(x.script)||!x.script.length||x.script.some(l=>typeof l.t!=="string"||!l.t.trim())))errs.push(at+": script must be a list of {s?, t}");
 });
 return errs;
}
function answerSpread(list,file){
 const n=[0,0,0,0];for(const x of list)if(Number.isInteger(x.answer))n[x.answer]++;
 if(list.length>=10&&Math.max(...n)>list.length*0.6)say("W",file,"answers bunched at one position "+JSON.stringify(n));
}
function checkUnit(u,file,lang,no){
 const e=[];
 const studied=s=>typeof s==="string"&&SCRIPT[lang].test(s);
 if(u.no!==no)e.push("no should be "+no);
 for(const k of ["title","goal"])if(typeof u[k]!=="string"||!u[k].trim())e.push(k+" missing");
 if(!Array.isArray(u.grammar)||u.grammar.length<2||u.grammar.length>4)e.push("grammar: want 2–4 items");
 else u.grammar.forEach((g,i)=>{
  if(!g.pattern||!g.meaning)e.push("grammar "+(i+1)+": pattern/meaning missing");
  if(typeof g.explain!=="string"||g.explain.length<40)e.push("grammar "+(i+1)+": explain too short");
  if(!Array.isArray(g.examples)||g.examples.length<3)e.push("grammar "+(i+1)+": want 4 examples");
  else g.examples.forEach((x,j)=>{if(!studied(x.t)||!x.k)e.push("grammar "+(i+1)+" example "+(j+1)+": t/k missing");});
 });
 if(!Array.isArray(u.vocab)||u.vocab.length<18||u.vocab.length>24)e.push("vocab: "+(u.vocab?.length||0)+" (want 20)");
 else{
  u.vocab.forEach((v,i)=>{if(!v.w||!v.k)e.push("vocab "+(i+1)+": w/k missing");});
  const dup=u.vocab.map(v=>v.w).filter((w,i,a)=>a.indexOf(w)!==i);if(dup.length)say("W",file,"duplicate vocab "+dup.join(", "));
 }
 const d=u.dialogue;
 if(!d||!Array.isArray(d.lines)||d.lines.length<6||d.lines.length>14)e.push("dialogue: want 8–12 lines");
 else d.lines.forEach((l,i)=>{if(!l.s||!studied(l.t)||!l.k)e.push("dialogue line "+(i+1)+": s/t/k missing");});
 const r=u.reading;
 if(!r||!studied(r.text)||!r.k||!r.title)e.push("reading: title/text/k missing");
 e.push(...checkExercises(u.exercises,file,lang,10,12));
 if(Array.isArray(u.exercises)){
  answerSpread(u.exercises,file);
  if(u.exercises.filter(x=>x.type==="reading").length<2)say("W",file,"fewer than 2 reading questions");
 }
 /* Translations go the right way: Korean in k for ja/en/zh; English in k for ko. */
 if(lang!=="ko"&&r&&r.k&&!HANGUL.test(r.k))e.push("reading.k should be Korean");
 if(lang==="ko"&&r&&r.k&&HANGUL.test(r.k))e.push("reading.k should be English");
 return e;
}
function checkReview(u,file,lang,n){
 const e=[];
 if(u.no!=="r"+n)e.push("no should be r"+n);
 if(!u.title)e.push("title missing");
 if(!Array.isArray(u.summary)||u.summary.length<10)e.push("summary: list the ten units' grammar");
 e.push(...checkExercises(u.exercises,file,lang,18,28));
 if(Array.isArray(u.exercises))answerSpread(u.exercises,file);
 return e;
}
function checkTest(u,file,lang,n){
 const e=[];
 if(u.no!=="t"+n)e.push("no should be t"+n);
 if(!u.title)e.push("title missing");
 if(!Array.isArray(u.sections)||u.sections.length<2)e.push("sections missing");
 else{
  let total=0;
  u.sections.forEach((s,i)=>{
   if(!s.name)e.push("section "+(i+1)+": name missing");
   e.push(...checkExercises(s.exercises,file,lang,3,30).map(x=>"section "+(i+1)+" "+x));
   total+=s.exercises?.length||0;
   (s.exercises||[]).forEach((x,j)=>{if(x.passage!=null&&!(s.passages||[])[x.passage])e.push("section "+(i+1)+" exercise "+(j+1)+": passage "+x.passage+" missing");});
  });
  if(total<30||total>50)e.push("mock test has "+total+" questions (want 35–45)");
 }
 return e;
}
function read(file){
 try{return JSON.parse(fs.readFileSync(file,"utf8"));}
 catch(err){say("E",path.relative(SITE,file),"not valid JSON: "+err.message);return null;}
}
function buildLevel(lang,level){
 const dir=path.join(ROOT,lang,level);
 if(!fs.existsSync(dir))return null;
 const rel=f=>path.relative(SITE,path.join(dir,f));
 const syllabus=fs.existsSync(path.join(dir,"syllabus.json"))?read(path.join(dir,"syllabus.json")):null;
 const units=[],reviews=[],tests=[];let bad=0;
 for(let i=1;i<=50;i++){
  const f="u"+String(i).padStart(2,"0")+".json",p=path.join(dir,f);
  if(!fs.existsSync(p))continue;
  const u=read(p);if(!u){bad++;continue;}
  const e=checkUnit(u,rel(f),lang,i);
  if(e.length){bad++;e.forEach(m=>say("E",rel(f),m));}else units.push(u);
 }
 for(let i=1;i<=5;i++){
  const f="r"+i+".json",p=path.join(dir,f);if(!fs.existsSync(p))continue;
  const u=read(p);if(!u){bad++;continue;}
  const e=checkReview(u,rel(f),lang,i);
  if(e.length){bad++;e.forEach(m=>say("E",rel(f),m));}else reviews.push(u);
 }
 for(let i=1;i<=5;i++){
  const f="t"+i+".json",p=path.join(dir,f);if(!fs.existsSync(p))continue;
  const u=read(p);if(!u){bad++;continue;}
  const e=checkTest(u,rel(f),lang,i);
  if(e.length){bad++;e.forEach(m=>say("E",rel(f),m));}else tests.push(u);
 }
 const book={lang,level,title:syllabus?.title||"",intro:syllabus?.intro||"",
  outline:(syllabus?.units||[]).map(s=>({no:s.no,title:s.title,part:s.part||"",scene:s.scene||""})),
  units,reviews,tests};
 const out=path.join(SITE,"book-"+lang+"-"+level+".js");
 if(!CHECK&&(units.length||reviews.length||tests.length)){
  fs.writeFileSync(out,'"use strict";\n(globalThis.PolyglotBooks??={})['+JSON.stringify(lang+"/"+level)+']='+JSON.stringify(book)+';\n');
 }
 console.log(lang+"/"+level+": "+units.length+" units, "+reviews.length+" reviews, "+tests.length+" tests built"+(bad?", "+bad+" files with errors":"")+(units.length&&!CHECK?" → "+path.basename(out)+" ("+Math.round(fs.statSync(out).size/1024)+" KB)":""));
 /* Book title and unit titles go into the index so home pages can show "next unit" without loading the book. */
 /* Japanese and Chinese explanations of the ko books (books/gloss.cjs): the languages that cover the whole book. */
 const gloss=lang==="ko"?require("./gloss.cjs").emit(lang,level,!CHECK):[];
 return {lang,level,units:units.length,reviews:reviews.length,tests:tests.length,title:book.title,titles:units.map(u=>u.title),...(gloss.length?{gloss}:{})};
}
const [onlyLang,onlyLevel]=arg.split("/");
const manifest={};
for(const [lang,levels] of Object.entries(LEVELS)){
 for(const level of levels){
  if(onlyLang&&onlyLang!==lang)continue;
  if(onlyLevel&&onlyLevel!==level)continue;
  const r=buildLevel(lang,level);if(r)manifest[lang+"/"+level]=r;
 }
}
/* Which books exist, so the site shows only the ones that are ready. Kept across partial builds. */
if(CHECK){console.log(errors+" errors, "+warnings+" warnings");process.exit(errors?1:0);}
const mf=path.join(SITE,"book-index.js");
let all={};try{const s=fs.readFileSync(mf,"utf8");all=JSON.parse(s.slice(s.indexOf("=")+1).replace(/;\s*$/,""));}catch{}
Object.assign(all,manifest);
for(const k of Object.keys(all))if(!all[k].units&&!all[k].reviews&&!all[k].tests)delete all[k];
fs.writeFileSync(mf,'"use strict";\nglobalThis.PolyglotBookIndex='+JSON.stringify(all)+';\n');
console.log(errors+" errors, "+warnings+" warnings");
process.exit(errors?1:0);
