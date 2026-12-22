"use strict";
/* Japanese, Chinese and Korean explanations for the Korean (TOPIK) books.
   The ko books are written with English explanations. Each other explanation language lives beside the book
   as one file per unit, review or test: books/ko/<level>/gloss/<ja|zh|ko>/<u01|r1|t1|book>.json, a flat map
   from a field path (as in the book file, e.g. "grammar.0.explain") to the translated text.
   books/ko/<level>/gloss/src/ holds the English source in the same shape, made by `extract`.

   node books/gloss.cjs extract ko/TOPIK2      write gloss/src/*.json from the book files
   node books/gloss.cjs check ko/TOPIK2 [ja]   compare the translations with the source
   build.cjs calls emit() to write book-ko-<level>-<ja|zh>.js for the site. */
const fs=require("fs"),path=require("path");
const ROOT=__dirname,SITE=path.join(__dirname,"..");
const LANGS=["ja","zh","ko"];
/* Korean explanations leave Korean sentences untranslated: of the "k" fields only word meanings (vocab.N.k) stay. */
const wanted=(target,map)=>target!=="ko"?map:Object.fromEntries(Object.entries(map).filter(([k])=>!/(^|\.)k$/.test(k)||/^vocab\.\d+\.k$/.test(k)));
const HANGUL=/[가-힣ㄱ-ㅎㅏ-ㅣ]/;
/* Fields written in the explanation language. Options are translated only when they hold no Korean. */
const KEYS=new Set(["title_en","goal","meaning","explain","k","scene","q","name","intro"]);
const files=dir=>fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/^(u\d\d|r\d|t\d)\.json$/.test(f)).sort():[];
const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));

function collect(obj){
 const out={};
 (function walk(o,p,key){
  if(Array.isArray(o)){o.forEach((x,i)=>walk(x,p?p+"."+i:String(i),key));return;}
  if(o&&typeof o==="object"){for(const [k,v] of Object.entries(o))walk(v,p?p+"."+k:k,k);return;}
  if(typeof o!=="string"||!o.trim())return;
  if(KEYS.has(key)||(key==="options"&&!HANGUL.test(o)&&/[A-Za-z]{3}/.test(o)))out[p]=o;
 })(obj,"","");
 return out;
}
function source(lang,level){
 const dir=path.join(ROOT,lang,level),res={};
 for(const f of files(dir))res[f.replace(".json","")]=collect(read(path.join(dir,f)));
 const syl=path.join(dir,"syllabus.json");
 if(fs.existsSync(syl)){const s=read(syl);if(s.intro)res.book={intro:s.intro};}
 return res;
}
/* Korean runs inside a source text must come through unchanged. */
const koRuns=s=>(s.match(/[가-힣ㄱ-ㅎㅏ-ㅣ][가-힣ㄱ-ㅎㅏ-ㅣ0-9\s·~\-()/(으)]*[가-힣ㄱ-ㅎㅏ-ㅣ)]|[가-힣]/g)||[])
 /* "pattern (example)" is two runs, so a translation may reword around them; unbalanced brackets at the ends are dropped. */
 .flatMap(x=>x.split(/\s+\(/)).map(x=>{x=x.trim();
  while(x.endsWith(")")&&(x.match(/\)/g)||[]).length>(x.match(/\(/g)||[]).length)x=x.slice(0,-1).trim();
  while(x.startsWith("(")&&(x.match(/\(/g)||[]).length>(x.match(/\)/g)||[]).length)x=x.slice(1).trim();
  return x;}).filter(x=>/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(x));
function check(lang,level,target){
 const src=source(lang,level),dir=path.join(ROOT,lang,level,"gloss",target);
 let errors=0,warnings=0,missing=0,done=0;
 for(const [id,all] of Object.entries(src)){
  const map=wanted(target,all),p=path.join(dir,id+".json");
  if(!fs.existsSync(p)){missing++;continue;}
  let t;try{t=read(p);}catch(e){console.log("E "+target+"/"+id+": not JSON ("+e.message+")");errors++;continue;}
  done++;
  for(const k of Object.keys(map)){
   const v=t[k];
   if(typeof v!=="string"||!v.trim()){console.log("E "+target+"/"+id+" "+k+": missing");errors++;continue;}
   const lost=koRuns(map[k]).filter(r=>!v.includes(r));
   if(lost.length){console.log("W "+target+"/"+id+" "+k+": Korean changed or missing: "+lost.slice(0,3).join(" | "));warnings++;}
   if(/[A-Za-z]{4,}(\s+[A-Za-z]{3,}){3,}/.test(v)){console.log("W "+target+"/"+id+" "+k+": looks untranslated");warnings++;}
  }
  for(const k of Object.keys(t))if(!(k in map)){console.log("E "+target+"/"+id+" "+k+": no such source field");errors++;}
 }
 console.log(lang+"/"+level+" "+target+": "+done+" files done, "+missing+" missing, "+errors+" errors, "+warnings+" warnings");
 return {errors,missing,done};
}
/* Write book-<lang>-<level>-<target>.js holding every finished file; returns the languages that are complete. */
function emit(lang,level,write=true){
 if(lang!=="ko")return [];
 const src=source(lang,level),complete=[];
 for(const target of LANGS){
  const dir=path.join(ROOT,lang,level,"gloss",target);if(!fs.existsSync(dir))continue;
  const data={};let all=true;
  for(const [id,full] of Object.entries(src)){
   const map=wanted(target,full),p=path.join(dir,id+".json");if(!fs.existsSync(p)){all=false;continue;}
   const t=read(p),keep={};for(const k of Object.keys(map))if(typeof t[k]==="string"&&t[k].trim())keep[k]=t[k];else all=false;
   data[id]=keep;
  }
  if(!Object.keys(data).length)continue;
  if(write)fs.writeFileSync(path.join(SITE,"book-"+lang+"-"+level+"-"+target+".js"),'"use strict";\n(globalThis.PolyglotBookGloss??={})['+JSON.stringify(lang+"/"+level+"/"+target)+']='+JSON.stringify(data)+';\n');
  if(all)complete.push(target);
 }
 return complete;
}
module.exports={emit,source,check};
if(require.main===module){
 const [cmd,which,target]=process.argv.slice(2);
 const [lang,level]=(which||"").split("/");
 if(!lang||!level){console.log("usage: node books/gloss.cjs extract|check ko/TOPIK2 [ja|zh]");process.exit(1);}
 if(cmd==="extract"){
  const out=path.join(ROOT,lang,level,"gloss","src");fs.mkdirSync(out,{recursive:true});
  const src=source(lang,level);let n=0,c=0;
  for(const [id,map] of Object.entries(src)){fs.writeFileSync(path.join(out,id+".json"),JSON.stringify(map,null,1)+"\n");n++;c+=Object.values(map).join("").length;}
  console.log(lang+"/"+level+": "+n+" source files, "+c+" characters → "+path.relative(SITE,out));
 }else if(cmd==="check"){
  let bad=0;for(const t of target?[target]:LANGS)bad+=check(lang,level,t).errors;process.exit(bad?1:0);
 }else{console.log("unknown command "+cmd);process.exit(1);}
}
