/* The questions of one manuscript file and what is still to be written for them (used by build.cjs and todo.cjs). */
const fs=require("fs"),path=require("path"),ROOT=path.join(__dirname,"..");
globalThis.document??={querySelector(){}};require("../why.js");
const LANGS=lang=>lang==="ko"?["en","ja","zh","ko"]:["ko"];
/* group: "ko/TOPIK2" (textbook) or "lt/ko/L2" (level test); unit: u01, r1, t1 or e1. */
function load(group,unit){
 const lt=group.startsWith("lt/"),[lang,level]=group.replace(/^lt\//,"").split("/"),dir=path.join(ROOT,lt?"lt":"books",lang,level);
 const d=JSON.parse(fs.readFileSync(path.join(dir,unit+".json"),"utf8")),list=[];
 if(d.sections)d.sections.forEach((s,si)=>s.exercises.forEach((x,i)=>list.push({x,text:s.passages?.[x.passage]?.text||"",key:"sections."+si+".exercises."+i+".explain"})));
 else d.exercises.forEach((x,i)=>list.push({x,text:x.passage!=null&&d.passages?.[x.passage]?.text||(x.type==="reading"?d.reading?.text||"":""),key:"exercises."+i+".explain"}));
 /* The explanation in every language it is shown in. */
 const gloss=lang==="ko"&&!lt?Object.fromEntries(["ja","zh","ko"].map(g=>{try{return [g,JSON.parse(fs.readFileSync(path.join(dir,"gloss",g,unit+".json"),"utf8"))];}catch{return [g,{}];}})):{};
 for(const q of list)q.explain=LANGS(lang).map(g=>lang!=="ko"||g==="en"?q.x.explain:lt?q.x["explain_"+g]||q.x.explain:gloss[g][q.key]||q.x.explain);
 return {list,title:d.title||""};
}
/* The existing explanation says nothing about option i in at least one language. */
const open=(q,i)=>i!==q.x.answer&&q.explain.some(e=>!PolyglotWhy.split(q.x,e,i).why);
function units(group){const lt=group.startsWith("lt/"),dir=path.join(ROOT,lt?"lt":"books",group.replace(/^lt\//,""));return fs.readdirSync(dir).filter(f=>/^(u\d+|r\d+|t\d+|e\d+)\.json$/.test(f)).map(f=>f.slice(0,-5)).sort();}
module.exports={load,open,units,LANGS,ROOT};
