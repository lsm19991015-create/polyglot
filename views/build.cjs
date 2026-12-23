"use strict";
/* The words in the home pictures (views.js): node views/build.cjs
   Reads words.txt and scenes.txt, checks them, and writes views/<lang>.json =
     {"<n>": {n: {ko,en,ja,zh} place, s: [sentence, reading, {other languages}], w: [[x, y, word, reading, {other languages}], …]}}. */
const fs=require("fs"),path=require("path"),read=f=>fs.readFileSync(path.join(__dirname,f),"utf8").split("\n").filter(l=>l.trim()&&l[0]!=="#"),bad=[],W={},out={ja:{},ko:{},en:{},zh:{}};
/* Columns: ko, romanization, en, ja, kana, zh, pinyin. */
const pick=(c,l)=>{const t={ko:c[0],en:c[2],ja:c[3],zh:c[5]},r={ko:c[1],en:"",ja:c[4],zh:c[6]}[l]||"",m={...t};delete m[l];return [t[l],r===t[l]?"":r,m];};
for(const l of read("words.txt")){const [id,...c]=l.split("|");if(c.length!==7||c.some(x=>!x.trim()))bad.push(id+": seven fields needed");if(W[id])bad.push(id+": twice");W[id]=c;}
let cur=null,lang="";
for(const l of read("scenes.txt")){
 if(l[0]==="@"){const [id,ko,en,ja,zh]=l.slice(1).split("|");lang=id.slice(0,2);cur=out[lang][id.slice(3)]={n:{ko,en,ja,zh},w:[]};if(!zh)bad.push(id+": name");continue;}
 if(l[0]==="="){const c=l.slice(1).split("|");if(c.length!==7)bad.push(l.slice(0,30)+": seven fields needed");cur.s=pick(c,lang);if(!cur.s[1]&&lang!=="en")bad.push(l.slice(0,30)+": reading");continue;}
 for(const p of l.split(";")){const m=/^(\d+),(\d+) (\w+)$/.exec(p.trim());if(!m||!W[m[3]]){bad.push("unknown "+p);continue;}const w=pick(W[m[3]],lang);if(cur.w.some(x=>x[2]===w[0]))bad.push(w[0]+": twice in one picture");for(const x of cur.w)if(Math.hypot(x[0]-m[1],x[1]-m[2])<42)bad.push(w[0]+" too close to "+x[2]);cur.w.push([+m[1],+m[2],...w]);}
}
for(const l in out)if(Object.keys(out[l]).length!==8)bad.push(l+": eight pictures needed");
if(bad.length){console.error(bad.join("\n"));process.exit(1);}
for(const l in out){fs.writeFileSync(path.join(__dirname,l+".json"),JSON.stringify(out[l]));console.log(l,Object.values(out[l]).map(s=>s.w.length).join(" "),fs.statSync(path.join(__dirname,l+".json")).size);}
