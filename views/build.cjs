"use strict";
/* The words in the home pictures (views.js): node views/build.cjs
   Reads words.txt and scenes.txt, checks them, and writes views/<lang>.json =
     {"<n>": {n: {ko,en,ja,zh} place, s: [sentence, reading, {other languages}], w: [[x, y, word, reading, {other languages}], …]}}. */
const fs=require("fs"),path=require("path"),read=f=>fs.readFileSync(path.join(__dirname,f),"utf8").split("\n").filter(l=>l.trim()&&l[0]!=="#"),bad=[],W={},out={ja:{},ko:{},en:{},zh:{}};
/* Columns: ko, romanization, en, ja, kana, zh, pinyin. */
const pick=(c,l)=>{const t={ko:c[0],en:c[2],ja:c[3],zh:c[5]},r={ko:c[1],en:"",ja:c[4],zh:c[6]}[l]||"",m={...t};delete m[l];return [t[l],r===t[l]?"":r,m];};
for(const l of [...read("words.txt"),...(fs.existsSync(path.join(__dirname,"words-places.txt"))?read("words-places.txt"):[])]){const [id,...c]=l.split("|");if(c.length!==7||c.some(x=>!x.trim()))bad.push(id+": seven fields needed");if(W[id])bad.push(id+": twice");W[id]=c;}
let cur=null,lang="";
for(const l of read("scenes.txt")){
 if(l[0]==="@"){const [id,ko,en,ja,zh]=l.slice(1).split("|");lang=id.slice(0,2);cur=out[lang][id.slice(3)]={n:{ko,en,ja,zh},w:[]};if(!zh)bad.push(id+": name");continue;}
 if(l[0]==="="){const c=l.slice(1).split("|");if(c.length!==7)bad.push(l.slice(0,30)+": seven fields needed");cur.s=pick(c,lang);if(!cur.s[1]&&lang!=="en")bad.push(l.slice(0,30)+": reading");continue;}
 for(const p of l.split(";")){const m=/^(\d+),(\d+) (\w+)$/.exec(p.trim());if(!m||!W[m[3]]){bad.push("unknown "+p);continue;}const w=pick(W[m[3]],lang);if(cur.w.some(x=>x[2]===w[0]))bad.push(w[0]+": twice in one picture");for(const x of cur.w)if(Math.hypot(x[0]-m[1],x[1]-m[2])<42)bad.push(w[0]+" too close to "+x[2]);cur.w.push([+m[1],+m[2],...w]);}
}
/* Everyday places, the same for every language: "@p1|한국어|English|日本語|中文", "V {picture}" (scene-compose.js), then "=" and words as above; x and y in 560 x 230. */
const spots={};global.window=global;require("../scene-compose.js");for(const f of ["work","life","places","extra"])if(fs.existsSync(path.join(__dirname,"../scene-art-"+f+".js")))require("../scene-art-"+f+".js");
if(fs.existsSync(path.join(__dirname,"places.txt"))){let id="",set=[];
 for(const l of read("places.txt")){
  if(l[0]==="@"){const [i,ko,en,ja,zh]=l.slice(1).split("|");id=i;if(!/^p\d+$/.test(i)||!zh||out.ja[i])bad.push(l.slice(0,30)+": name");for(const g in out)out[g][id]={v:1,n:{ko,en,ja,zh},w:[]};continue;}
  if(l[0]==="V"){let s;try{s=JSON.parse(l.slice(2));}catch{bad.push(id+": not JSON");continue;}const e=PolyglotCompose.validate(s);if(e.length)bad.push(id+": "+e.join("; "));if(s.view)bad.push(id+": no view here");spots[id]=s;continue;}
  if(l[0]==="="){const c=l.slice(1).split("|");if(c.length!==7||c.some(x=>!x.trim()))bad.push(id+": sentence needs seven fields");for(const g in out)out[g][id].s=pick(c,g);continue;}
  for(const p of l.split(";")){const m=/^(\d+),(\d+) ([\w-]+)$/.exec(p.trim());if(!m||!W[m[3]]||+m[1]>550||+m[2]>222){bad.push(id+": unknown or outside "+p);continue;}
   for(const g in out){const w=pick(W[m[3]],g),o=out[g][id].w;if(o.some(x=>x[2]===w[0]))bad.push(id+" "+g+" "+w[0]+": twice");if(o.some(x=>Math.hypot(x[0]-m[1],x[1]-m[2])<27))bad.push(id+" "+w[0]+": too close to another");o.push([+m[1],+m[2],...w]);}}
 }
 for(const i in out.ja)if(i[0]==="p"){const n=out.ja[i].w.length;if(n<6||n>11||!out.ja[i].s||!spots[i])bad.push(i+": a picture, a sentence and six to eleven words");}
}
for(const l in out)if(Object.keys(out[l]).filter(k=>k[0]!=="p").length!==10)bad.push(l+": ten pictures needed");
if(bad.length){console.error(bad.join("\n"));process.exit(1);}
for(const l in out){fs.writeFileSync(path.join(__dirname,l+".json"),JSON.stringify(out[l]));console.log(l,Object.values(out[l]).map(s=>s.w.length).join(" "),fs.statSync(path.join(__dirname,l+".json")).size);}
fs.writeFileSync(path.join(__dirname,"../pics/places.json"),JSON.stringify(spots));
