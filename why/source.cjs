/* The questions of one manuscript file and what is still to be written for them (used by build.cjs and todo.cjs). */
const fs=require("fs"),path=require("path"),ROOT=path.join(__dirname,"..");
globalThis.document??={querySelector(){}};require("../why.js");
/* Languages a group is explained in: see glossOf in why.js. */
const LANGS=group=>/^(lt\/|[cp]\/)?ko(\/|$)/.test(group)?["en","ja","zh","ko"]:group==="q/ko"?["en"]:["ko"];
/* Questions that live in the site's own scripts: q/<lang> lesson quizzes (unit N5-1), s/<lang> scene lessons (unit: the lesson's id),
   c/<lang> grammar comparisons (unit: the group's id), p/<lang> readings and everyday Korean of plus.js (unit N5-1, life-1) and photographs of photos.js (photo-1). */
let site;
function lessons(group){
 const [kind,lang]=group.split("/"),out={};
 if(kind==="c"){for(const g of JSON.parse(fs.readFileSync(path.join(ROOT,"books/compare",lang+".json"),"utf8")).groups)out[g.id]=g.quiz.map(x=>({x:{...x,explain:LANGS(group).length===4?x.explain.en:x.explain},explain:LANGS(group).length===4?LANGS(group).map(l=>x.explain[l]):[x.explain]}));return out;}
 if(kind==="p"){const read=n=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,"plus",n+"-"+lang+".json"),"utf8"));}catch{return null;}},put=(id,t,text)=>{out[id]=t.q.map(q=>{const e=q[3]||"",of=l=>typeof e==="string"?e:e[l]||e.en||e.ko||"";return {x:{q:q[0],options:q[1],answer:q[2],explain:of("ko")},text,explain:LANGS(group).map(of)};});};
  for(const [l,ts] of Object.entries(read("read")||{}))ts.forEach((t,i)=>put(l+"-"+(i+1),t,t.x));(read("life")||[]).forEach((t,i)=>put("life-"+(i+1),t,t.d.map(l=>l[0]+": "+l[1]).join(" / ")));
  /* Photographs (photos.js): six to a page, unit photo-1; the photograph's file name stands for the question. */
  (read("photo")||[]).forEach((t,i)=>(out["photo-"+(Math.floor(i/6)+1)]??=[]).push({x:{q:t.f,options:t.a,answer:t.n,explain:t.e},text:"",explain:[t.e]}));return out;}
 if(!site){site={document:{querySelector(){},addEventListener(){}},addEventListener(){}};site.globalThis=site.window=site;const vm=require("vm");vm.createContext(site);
  for(const f of ["beginner","advanced","practice","lang-en","lang-zh","lang-practice-en","lang-practice-zh","lang-practice-ko","studio-curriculum","studio-extra-curriculum","studio-third-curriculum","studio-en","studio-zh","studio-ko"])vm.runInContext(fs.readFileSync(path.join(ROOT,f+".js"),"utf8"),site,{filename:f});}
 if(kind==="q"){const src=lang==="ja"?{...site.KOTOBA_BEGINNER,...site.KOTOBA_ADVANCED,...site.KOTOBA_PRACTICE}:site.KOTOBA_LANG[lang];
  for(const [t,ls] of Object.entries(src))if(Array.isArray(ls))ls.forEach((l,i)=>{out[t+"-"+(i+1)]=(l.quiz||[]).map(q=>({x:{q:q[0],options:q[1],answer:q[2],explain:q[3]||""}}));});}
 else for(const l of lang==="ja"?site.KotobaCurriculum.lessons:site.KotobaStudioPacks[lang].lessons)out[l.id]=(l.questions||[]).map(q=>({x:{q:q.prompt,options:q.choices,answer:q.answer,explain:q.explanation||""},text:l[q.source]?.map?.(r=>(r.speaker?r.speaker+": ":"")+r.ja).join(" / ")||(l.dialogue||[]).map(r=>r.speaker+": "+r.ja).join(" / ")}));
 for(const u in out)for(const q of out[u]){q.text??="";q.explain??=[q.x.explain];}
 return out;
}
const SITE=/^[qscp]\//,cache={},lessonsOf=g=>cache[g]??=lessons(g);
/* group: "ko/TOPIK2" (textbook) or "lt/ko/L2" (level test); unit: u01, r1, t1 or e1. */
function load(group,unit){
 if(SITE.test(group)){const list=lessonsOf(group)[unit];if(!list)throw Error("no "+unit);return {list,title:unit};}
 const lt=group.startsWith("lt/"),[lang,level]=group.replace(/^lt\//,"").split("/"),dir=path.join(ROOT,lt?"lt":"books",lang,level);
 const d=JSON.parse(fs.readFileSync(path.join(dir,unit+".json"),"utf8")),list=[];
 if(d.sections)d.sections.forEach((s,si)=>s.exercises.forEach((x,i)=>list.push({x,text:s.passages?.[x.passage]?.text||"",key:"sections."+si+".exercises."+i+".explain"})));
 else d.exercises.forEach((x,i)=>list.push({x,text:x.passage!=null&&d.passages?.[x.passage]?.text||(x.type==="reading"?d.reading?.text||"":""),key:"exercises."+i+".explain"}));
 /* The explanation in every language it is shown in. */
 const gloss=lang==="ko"&&!lt?Object.fromEntries(["ja","zh","ko"].map(g=>{try{return [g,JSON.parse(fs.readFileSync(path.join(dir,"gloss",g,unit+".json"),"utf8"))];}catch{return [g,{}];}})):{};
 for(const q of list)q.explain=LANGS(group).map(g=>lang!=="ko"||g==="en"?q.x.explain:lt?q.x["explain_"+g]||q.x.explain:gloss[g][q.key]||q.x.explain);
 return {list,title:d.title||""};
}
/* The existing explanation says nothing about option i in at least one language. */
const open=(q,i)=>i!==q.x.answer&&q.explain.some(e=>!PolyglotWhy.split(q.x,e,i).why);
function units(group){if(SITE.test(group))return Object.keys(lessonsOf(group));const lt=group.startsWith("lt/"),dir=path.join(ROOT,lt?"lt":"books",group.replace(/^lt\//,""));return fs.readdirSync(dir).filter(f=>/^(u\d+|r\d+|t\d+|e\d+)\.json$/.test(f)).map(f=>f.slice(0,-5)).sort();}
module.exports={load,open,units,LANGS,ROOT};
