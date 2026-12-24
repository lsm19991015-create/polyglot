"use strict";
/* Questions of the short placement test (place.js): node place/build.cjs
   Writes place/<lang>.json = [{l: level, q: [{q, o, a, e}]}]: ten questions a level, taken from the later reviews of the
   textbook, only ones that stand alone (no text, no recording, no word order). ko: q and e in {en, ja, zh, ko}.
   from: where the question stands in the textbook, for reports. w: why each wrong option is wrong (from why/*.js), in the same languages as e. */
const fs=require("fs"),path=require("path"),B=path.join(__dirname,"../books");
const LEVELS={ja:["N5","N4","N3","N2","N1"],ko:["TOPIK1","TOPIK2","TOPIK3","TOPIK4","TOPIK5","TOPIK6"],en:["A1","A2","B1","B2","C1","C2"],zh:["HSK1","HSK2","HSK3","HSK4","HSK5","HSK6"]};
require("../why.js");const W=(g,h,l)=>{const k=g+"/"+l;const f=path.join(__dirname,"../why",k.replace(/\//g,"-")+".js");if(!globalThis.PolyglotWhyData?.[k]&&fs.existsSync(f))require(f);return globalThis.PolyglotWhyData?.[k]?.[h]||null;};
const read=f=>JSON.parse(fs.readFileSync(f,"utf8")),EACH=10;
for(const [lang,ls] of Object.entries(LEVELS)){
 const out=ls.map(l=>{const by=["r2","r3","r4","r5"].map(r=>{const d=read(path.join(B,lang,l,r+".json")),G=lang==="ko"?Object.fromEntries(["ja","zh","ko"].map(g=>[g,read(path.join(B,lang,l,"gloss",g,r+".json"))])):null;
   return d.exercises.map((x,i)=>({x,k:"exercises."+i})).filter(({x,k})=>!x.script&&x.passage==null&&["grammar","vocab"].includes(x.type)&&!/★|①|순서|배열|\(Unit|본문|대화/.test(x.q)&&x.q.length<220&&x.options.every(o=>o.length<60)&&!(G&&Object.keys(G.ko).some(g=>g.startsWith(k+".options")))&&(lang!=="ko"||x.q.includes("\n")))
    .map(({x,k})=>{const g=lang+"/"+l,h=PolyglotWhy.hash(x,g),w=G?Object.fromEntries(["en","ja","zh","ko"].map(v=>[v,W(g,h,v)]).filter(v=>v[1])):W(g,h,"ko");return {from:g+"/"+r+"#"+(+k.slice(10)+1),q:G?{en:x.q,ja:G.ja[k+".q"],zh:G.zh[k+".q"],ko:G.ko[k+".q"]}:x.q,o:x.options,a:x.answer,e:G?{en:x.explain,ja:G.ja[k+".explain"],zh:G.zh[k+".explain"],ko:G.ko[k+".explain"]}:x.explain,...(w&&Object.keys(w).length?{w}:{})};});});
  /* One from each review in turn, spread over the review. */
  const q=[],at=by.map(()=>0);for(let n=0;q.length<EACH&&n<200;n++){const i=n%4,list=by[i],step=Math.max(1,Math.floor(list.length/3));const x=list[(at[i]*step)%list.length];at[i]++;if(x&&!q.includes(x))q.push(x);}
  if(q.length<EACH||q.some(x=>typeof x.q==="object"&&Object.values(x.q).concat(Object.values(x.e)).some(v=>!v)))throw Error(lang+"/"+l+": "+q.length+" questions, by review "+by.map(b=>b.length));
  return {l,q};});
 fs.writeFileSync(path.join(__dirname,lang+".json"),JSON.stringify(out));console.log(lang,out.map(x=>x.l+" "+x.q.length).join(", "),Math.round(fs.statSync(path.join(__dirname,lang+".json")).size/1024)+" KB");
}
