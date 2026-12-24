#!/usr/bin/env node
"use strict";
/* Grammar dictionary index: every grammar point of the textbooks, by language -> grammar-<lang>.js.
   Only what the list and the search need (level, unit, pattern, meaning); explanations and examples come from the book file.
   books/compare/<lang>.json (sets of patterns that are easily mixed up) goes into the same file.
   Usage: node books/grammar.cjs [--check] */
const fs=require("fs"),path=require("path");
const ROOT=__dirname,SITE=path.join(ROOT,".."),CHECK=process.argv.includes("--check");
const LEVELS={ja:["N5","N4","N3","N2","N1"],ko:["TOPIK1","TOPIK2","TOPIK3","TOPIK4","TOPIK5","TOPIK6"],en:["A1","A2","B1","B2","C1","C2"],zh:["HSK1","HSK2","HSK3","HSK4","HSK5","HSK6"]};
const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));let errors=0;const err=m=>{errors++;console.error("ERROR "+m);};
for(const [lang,levels] of Object.entries(LEVELS)){
 const list=[],units=new Set();
 for(const level of levels)for(let i=1;i<=50;i++){
  const f="u"+String(i).padStart(2,"0"),p=path.join(ROOT,lang,level,f+".json");if(!fs.existsSync(p))continue;
  units.add(level+"/"+i);const u=read(p),gl={};
  if(lang==="ko")for(const g of ["ja","zh","ko"]){const q=path.join(ROOT,lang,level,"gloss",g,f+".json");if(fs.existsSync(q))gl[g]=read(q);}
  u.grammar.forEach((g,n)=>{const row=[level,i,g.pattern,g.meaning];
   if(lang==="ko")row.push(Object.fromEntries(Object.entries(gl).map(([k,m])=>[k,m["grammar."+n+".meaning"]]).filter(x=>x[1])));list.push(row);});
 }
 const cp=path.join(ROOT,"compare",lang+".json");let groups=[];
 if(fs.existsSync(cp)){groups=read(cp).groups;const ids=new Set();
  const text=v=>lang==="ko"?v&&["en","ja","zh"].every(k=>typeof v[k]==="string"&&v[k].trim()):typeof v==="string"&&v.trim();
  groups.forEach(g=>{const at="compare/"+lang+" "+g.id;if(!g.id||ids.has(g.id))err(at+": id missing or repeated");ids.add(g.id);
   if(!g.title||!levels.includes(g.level)||!text(g.point))err(at+": title, level or point");
   if(!Array.isArray(g.items)||g.items.length<2||g.items.length>4)err(at+": want 2–4 items");
   (g.items||[]).forEach(x=>{if(!x.pattern||!text(x.use)||!x.t||!text(x.k))err(at+": item "+x.pattern);if(!units.has(x.ref))err(at+": unit "+x.ref+" not found");});
   (g.quiz||[]).forEach((q,i)=>{if(!q.q||!Array.isArray(q.options)||q.options.length<2||new Set(q.options).size!==q.options.length||!(q.answer>=0&&q.answer<q.options.length)||!text(q.explain))err(at+": quiz "+(i+1));});
   if((g.quiz||[]).length<1)err(at+": no quiz");});}
 const out=path.join(SITE,"grammar-"+lang+".js"),js='"use strict";\n(globalThis.PolyglotGrammar??={})['+JSON.stringify(lang)+']='+JSON.stringify({list,groups})+";\n";
 if(!CHECK)fs.writeFileSync(out,js);
 console.log(lang+": "+list.length+" points, "+groups.length+" comparisons, "+Math.round(Buffer.byteLength(js)/1024)+" KB");
}
console.log(errors+" errors");process.exit(errors?1:0);
