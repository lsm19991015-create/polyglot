"use strict";
/* node pics/build.cjs - checks the pictures of pic.js: every spec can be drawn, every picture belongs to something, and what is still without one.
   Sources are the files pics/<name>.json themselves ({key: spec}); photo descriptions are kept together in pics/src/photo.json and dealt out to photo-0…7. */
const fs=require("fs"),path=require("path"),ROOT=path.join(__dirname,".."),J=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),"utf8")),ex=f=>fs.existsSync(path.join(ROOT,f));
global.window=global;require("../scene-compose.js");for(const f of ["work","life","places","extra"])if(ex("scene-art-"+f+".js"))require("../scene-art-"+f+".js");
const LANGS=["ja","ko","en","zh"],want={},bad=[];const need=(f,k)=>(want[f]??=new Set()).add(String(k));
for(const l of LANGS){
 for(const [v,t] of Object.entries(J("plus/read-"+l+".json")))t.forEach((_,i)=>need("read-"+l,v+"/"+(i+1)));
 for(const s of J("plus/story-"+l+".json"))s.eps.forEach((_,i)=>need("story-"+l,s.id+"/"+(i+1)));
 for(const x of J("drill/idiom-"+l+".json"))need("idiom-"+l,x.p);
 for(const g of J("plus/onom-"+l+".json"))for(const x of g.items)need("onom-"+l,x.p);
 for(const g of J("plus/near-"+l+".json"))for(const x of g.items)x.x.forEach((_,i)=>need("near-"+l,x.p+"/"+(i+1)));
 for(const x of J("plus/branch-"+l+".json"))need("branch-"+l,x.id);
 for(const k of ["job","msg"])J("plus/"+k+"-"+l+".json").forEach((_,i)=>need(k+"-"+l,i+1));
 if(ex("plus/comic-"+l+".json"))for(const x of J("plus/comic-"+l+".json"))x.p.forEach((_,i)=>need("comic-"+l,x.id+"/"+(i+1)));
}
J("plus/life-ko.json").forEach((_,i)=>need("life-ko",i+1));if(ex("plus/hear-ja.json"))for(const g of J("plus/hear-ja.json"))g.i.forEach((_,i)=>need("hear",g.id+"/"+(i+1)));
const walk=(d,f)=>{for(const n of fs.readdirSync(path.join(ROOT,d)))if(n.endsWith(".json"))(function w(x){if(Array.isArray(x))return x.forEach(w);if(x&&typeof x==="object"){if(x.options)f(x);Object.values(x).forEach(w);}})(J(d+"/"+n));};
for(const v of ["H1","H2","H3"])walk("lt/zh/"+v,x=>{if(/그림을 고르세요/.test(x.q||""))x.options.forEach(o=>need("lt-zh",o));});
const shard=t=>"photo-"+[...t].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%8,desc=new Set();
for(const g of ["lt/en","books/en"])for(const v of fs.readdirSync(path.join(ROOT,g)))walk(g+"/"+v,x=>{const m=/\n사진: ([\s\S]+)$/.exec(x.q||"");if(m)desc.add(m[1]);});
if(ex("pics/src/photo.json")){const src=J("pics/src/photo.json"),out={};for(let i=0;i<8;i++)out["photo-"+i]={};for(const [k,s] of Object.entries(src)){if(!desc.has(k))bad.push("photo: nothing has the description "+k.slice(0,50));out[shard(k)][k]=s;}for(const f in out)fs.writeFileSync(path.join(__dirname,f+".json"),JSON.stringify(out[f]));}
for(const t of desc)need(shard(t),t);
let all=0,miss=0;for(const f in want){const p="pics/"+f+".json",d=ex(p)?J(p):{};fs.writeFileSync(path.join(ROOT,p),JSON.stringify(d));let n=0,lack=[];
 for(const [k,s] of Object.entries(d)){if(!want[f].has(k)){bad.push(f+": nothing is called "+k);continue;}const e=PolyglotCompose.validate(s);if(e.length)bad.push(f+" "+k+": "+e.join("; "));else n++;}
 for(const k of want[f])if(!d[k])lack.push(k);all+=n;miss+=lack.length;console.log(f.padEnd(12),n+"/"+want[f].size,lack.length?"without: "+lack.slice(0,4).join(" | ").slice(0,120):"");}
console.log(all+" pictures, "+miss+" places without one");if(bad.length){console.error(bad.slice(0,60).join("\n")+"\n"+bad.length+" problems");process.exit(1);}
