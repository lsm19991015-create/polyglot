"use strict";
/* node pics/words.cjs [check <file>] - pictures of words: pics/src/words*.txt → pics/words-<lang>.json = {word: {m: [meanings], v: spec}}
     concept|picture|ko|en|ja|zh
   picture: a prop id (drawn alone), or a spec {…}. Each language: word=meaning, several with ";" (りんご=사과;林檎=사과). The meaning is what the
   site's word lists say next to the word: English for Korean words, Korean for the others; one meaning of several is enough, more with "/" (배=pear;船=배/선박).
   "-" where a language has no such word in the lists. */
const fs=require("fs"),path=require("path"),SRC=path.join(__dirname,"src"),ROOT=path.join(__dirname,".."),J=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),"utf8"));global.window=global;require("../scene-compose.js");for(const f of ["work","life","places","extra"])require("../scene-art-"+f+".js");
const only=process.argv[2]==="check"?process.argv[3]:null,bad=[],out={ko:{},en:{},ja:{},zh:{}},seen=new Set(),L=["ko","en","ja","zh"];
const lists={};for(const l of L){const o=lists[l]=[];for(const v of fs.readdirSync(path.join(ROOT,"books",l)))for(const f of fs.readdirSync(path.join(ROOT,"books",l,v)).filter(f=>/^u\d+\.json$/.test(f)))for(const x of J("books/"+l+"/"+v+"/"+f).vocab||[])o.push([x.w,x.k]);for(const f of fs.readdirSync(path.join(ROOT,"plus")).filter(f=>f.startsWith("words-"+l)))for(const x of J("plus/"+f))o.push([x[0],x[2]]);}
if(process.argv[2]==="list"){const s=new Map();for(const [w,k] of lists[process.argv[3]])if(!s.has(w))s.set(w,k);console.log([...s].map(([w,k])=>w+"="+k).slice(+process.argv[4]||0,(+process.argv[4]||0)+(+process.argv[5]||400)).join("; "));process.exit(0);}
const alone=id=>{const P=PolyglotCompose.size?.(id);const [w,h]=P||[60,60],s=Math.min(3.4,150/w,112/h);return {place:"plain",view:[172.5,37,216,144],things:[{id,x:280,y:Math.round(109+h*s/2),s:+s.toFixed(2)}]};};
const fits=(m,mean)=>new RegExp("(^|[^\\p{L}])"+m.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^\\p{L}])","iu").test(mean);let hit={ko:0,en:0,ja:0,zh:0};
for(const f of fs.readdirSync(SRC).filter(f=>/^words.*\.txt$/.test(f)).sort()){if(only&&f!==only&&f!==only+".txt")continue;for(const line of fs.readFileSync(path.join(SRC,f),"utf8").split("\n")){const l=line.trim();if(!l||l[0]==="#")continue;
 let c;const m=/^([^|]+)\|(\{.*\}|[\w-]+)\|(.*)$/.exec(l);if(!m||(c=m[3].split("|")).length!==4){bad.push(f+": "+l.slice(0,40)+": concept|picture|ko|en|ja|zh");continue;}
 const at=f+" "+m[1],cid=f+m[1];if(seen.has(cid))bad.push(at+": twice");seen.add(cid);let v;if(m[2][0]==="{"){try{v=JSON.parse(m[2]);}catch{bad.push(at+": not JSON");continue;}}else v=PolyglotCompose.props.includes(m[2])?alone(m[2]):null;
 if(!v){bad.push(at+": no prop "+m[2]);continue;}const e=PolyglotCompose.validate(v);if(e.length){bad.push(at+": "+e.join("; "));continue;}
 L.forEach((g,i)=>{for(const p of c[i].split(";").map(s=>s.trim()).filter(s=>s&&s!=="-")){const k=p.lastIndexOf("="),w=p.slice(0,k).trim(),ms=p.slice(k+1).split("/").map(s=>s.trim()).filter(Boolean);if(k<1||!ms.length){bad.push(at+" "+g+": word=meaning");continue;}
  const rows=lists[g].filter(x=>x[0]===w);if(!rows.some(x=>ms.some(m=>fits(m,x[1]))))bad.push(at+" "+g+" "+w+": "+(rows.length?"the lists say: "+[...new Set(rows.map(x=>x[1]))].join(" / ").slice(0,90):"not in the word lists"));
  if(out[g][w]){if(out[g][w].f===f)bad.push(at+" "+g+" "+w+": has a picture already");continue;}/* the file that comes first draws the word */hit[g]++;out[g][w]={f,m:ms,...(rows.length&&rows.every(x=>ms.some(m=>fits(m,x[1])))?{u:1}:{}),v};}});}}
console.log(seen.size+" concepts; words with a picture",JSON.stringify(hit),"problems "+bad.length);if(bad.length){console.error(bad.slice(0,60).join("\n"));process.exit(1);}
if(!only)for(const g of L)fs.writeFileSync(path.join(__dirname,"words-"+g+".json"),JSON.stringify(out[g],(k,x)=>k==="f"&&/^words/.test(x)?undefined:x));
