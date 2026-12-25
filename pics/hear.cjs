"use strict";
/* node pics/hear.cjs [check <file>] - hear and choose the picture: pics/src/hear*.txt → plus/hear-<lang>.json and pics/hear.json
     @id|한국어|English|日本語|中文                             a group of ten pictures that differ in one point
     V {"place":…}                                            a picture
     S 한국어|romanization|English|日本語|かな|中文|pinyin       what is heard with it */
const fs=require("fs"),path=require("path"),SRC=path.join(__dirname,"src"),ROOT=path.join(__dirname,"..");global.window=global;require("../scene-compose.js");for(const f of ["work","life","places","extra"])if(fs.existsSync(path.join(ROOT,"scene-art-"+f+".js")))require("../scene-art-"+f+".js");
const only=process.argv[2]==="check"?process.argv[3]:null,bad=[],pics={},gs=[];
for(const f of fs.readdirSync(SRC).filter(f=>/^hear.*\.txt$/.test(f)).sort()){if(only&&f!==only&&f!==only+".txt")continue;let g=null;for(const line of fs.readFileSync(path.join(SRC,f),"utf8").split("\n")){const l=line.trim();if(!l||l[0]==="#")continue;const at=f+" "+(g?.id||"")+" "+l.slice(0,34);
 if(l[0]==="@"){const c=l.slice(1).split("|").map(s=>s.trim());g={id:c[0],n:{ko:c[1],en:c[2],ja:c[3],zh:c[4]},i:[]};if(c.length!==5||c.some(v=>!v))bad.push(at+": five fields");if(gs.some(x=>x.id===g.id))bad.push(at+": twice");gs.push(g);continue;}
 if(l[0]==="V"){let s;try{s=JSON.parse(l.slice(2));}catch{bad.push(at+": not JSON");continue;}const e=PolyglotCompose.validate(s);if(e.length)bad.push(at+": "+e.join("; "));g.i.push({});pics[g.id+"/"+g.i.length]=s;continue;}
 if(l[0]==="S"){const c=l.slice(2).split("|").map(s=>s.trim());if(c.length!==7||c.some(v=>!v))bad.push(at+": seven fields");g.i.at(-1).s=c;continue;}bad.push(at+": ?");}}
for(const g of gs){if(g.i.length<8||g.i.some(x=>!x.s))bad.push(g.id+": eight or more pictures, each with its sentence");for(const k of [0,2,3,5])if(new Set(g.i.map(x=>x.s?.[k])).size!==g.i.length)bad.push(g.id+": the same sentence twice");}
console.log(gs.length+" groups, "+gs.reduce((a,g)=>a+g.i.length,0)+" pictures, problems "+bad.length);if(bad.length){console.error(bad.slice(0,50).join("\n"));process.exit(1);}
if(!only&&gs.length){fs.writeFileSync(path.join(__dirname,"hear.json"),JSON.stringify(pics));const T={ko:[0,1],en:[2,null],ja:[3,4],zh:[5,6]};
 for(const l in T)fs.writeFileSync(path.join(ROOT,"plus/hear-"+l+".json"),JSON.stringify(gs.map(g=>({id:g.id,n:g.n,i:g.i.map(x=>{const [a,b]=T[l],r=b==null?"":x.s[b],m={ko:x.s[0],en:x.s[2],ja:x.s[3],zh:x.s[5]};delete m[l];return [x.s[a],r===x.s[a]?"":r,l==="ko"?m:m.ko];})}))));}
