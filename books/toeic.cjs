"use strict";
/* node books/toeic.cjs - studio-en-toeic.js: the TOEIC words of the word book (studio-ui.js), one line a word:
   word TAB reading TAB level (A1 = TOEIC 300 …) TAB meaning TAB example TAB translation.
   They come from the vocabulary of the TOEIC textbooks and from plus/words-en-*.json. Run it again after either changes. */
const fs=require("fs"),path=require("path"),vm=require("vm"),ROOT=path.join(__dirname,"..");
const c={console};c.globalThis=c;c.window=c;vm.createContext(c);const run=f=>vm.runInContext(fs.readFileSync(path.join(ROOT,f),"utf8"),c,{filename:f});
const LV=["A1","A2","B1","B2","C1","C2"].filter(l=>fs.existsSync(path.join(ROOT,"book-en-"+l+".js")));LV.forEach(l=>run("book-en-"+l+".js"));run("studio-en-words.js");
const ipa=new Map(c.KotobaStudioPacks.en.words.split("\n").map(l=>l.split("\t")).map(x=>[x[1].toLowerCase(),x[2]])),clean=s=>String(s||"").replace(/[\t\n]+/g," ").trim(),seen=new Map(),count={};
/* Without "(명)", "(동)": in a quiz they would give the answer away, as only a part of the words has them. */
const plain=k=>clean(k).replace(/^\(([^()]{1,6})\)\s*/,(m,p)=>/^[명동형부전접구대감,·\s/]+$/.test(p)?"":m).replace(/[\s,;·/]*\(([명동형부전접구대감,·\s/]{1,6})\)\s*/g,", ");
const add=(w,r,l,k,x,y)=>{w=clean(w);const key=w.toLowerCase();if(!w||!k||seen.has(key))return;seen.set(key,[w,r||ipa.get(key)||"",l,plain(k),clean(x),clean(y)]);count[l]=(count[l]||0)+1;};
/* A sentence of the book that uses the word: the shortest one of 5 to 18 words (28 in the two hardest books). */
const forms=w=>{const e=w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&");if(/ /.test(w))return new RegExp("\\b"+e+"\\b","i");const s=e.replace(/e$/,"").replace(/y$/,"(?:y|i)");return new RegExp("\\b(?:"+e+"|"+s+"(?:e?s|e?d|ing|es)?)\\b","i");};
for(const l of LV){const b=c.PolyglotBooks["en/"+l],lines=b.units.map(u=>[...u.dialogue.lines,...u.grammar.flatMap(g=>g.examples)].filter(x=>x.t&&x.k).map(x=>[x.t,x.k]).filter(([t])=>{const n=t.split(" ").length;return n>4&&n<(l<"C"?19:29);}).sort((a,b)=>a[0].length-b[0].length));
 b.units.forEach((u,i)=>u.vocab.forEach(v=>{const w=v.w.replace(/\s*\(.*?\)/g,"").replace(/\s*(~|A |B ).*$/,"")||v.w,re=forms(w),hit=lines[i].find(x=>re.test(x[0]))||lines.flat().find(x=>re.test(x[0]));add(v.w,v.r,l,v.k,...(hit||["",""]));}));}
for(const l of LV){const f=path.join(ROOT,"plus","words-en-"+l+".json");if(fs.existsSync(f))for(const v of JSON.parse(fs.readFileSync(f,"utf8")))add(v[0],v[1],l,v[2],v[3],v[4]);}
const all=[...seen.values()].sort((a,b)=>LV.indexOf(a[2])-LV.indexOf(b[2]));
fs.writeFileSync(path.join(ROOT,"studio-en-toeic.js"),'"use strict";\n(globalThis.KotobaStudioExtra??={}).en='+JSON.stringify(all.map(x=>x.join("\t")).join("\n"))+";\n");
console.log(JSON.stringify(count),all.length,"words,",all.filter(x=>x[4]).length,"with an example,",all.filter(x=>x[1]).length,"with a reading");
