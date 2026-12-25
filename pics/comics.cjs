"use strict";
/* node pics/comics.cjs [check <file>] - the comics: pics/src/comic-<lang>*.txt → plus/comic-<lang>.json and pics/comic-<lang>.json
     @id|level|title|meaning of the title
     V {"place":…}                       starts a panel (exactly four)
     N text|reading|meaning              narration above the panel (optional)
     B person|text|reading|meaning       a balloon; person = number in "people" (0, 1 …)
     W word|reading|meaning              four to six words
     Q question|RIGHT|wrong|wrong|wrong|explanation     two or three
   Studied language Korean: every meaning and explanation is given three times: …|English|日本語|中文 (questions and answers stay Korean).
   The right answer comes first here; the script puts it in its place. */
const fs=require("fs"),path=require("path"),SRC=path.join(__dirname,"src"),ROOT=path.join(__dirname,"..");global.window=global;require("../scene-compose.js");for(const f of ["work","life","places","extra"])if(fs.existsSync(path.join(ROOT,"scene-art-"+f+".js")))require("../scene-art-"+f+".js");
const LV={ja:["N5","N4","N3","N2","N1"],ko:[1,2,3,4,5,6].map(i=>"TOPIK"+i),en:["A1","A2","B1","B2","C1"],zh:[1,2,3,4,5,6].map(i=>"HSK"+i)},only=process.argv[2]==="check"?process.argv[3]:null,bad=[];
const place=(id,i)=>[...(id+i)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%4;
for(const lang of Object.keys(LV)){const out=[],pics={};
 for(const f of fs.readdirSync(SRC).filter(f=>f.startsWith("comic-"+lang)&&f.endsWith(".txt")).sort()){if(only&&f!==only&&f!==only+".txt")continue;let x=null,p=null;
  const m3=(a,at)=>{if(lang!=="ko"){if(a.length!==1||!a[0].trim())bad.push(at+": one meaning");return a[0];}if(a.length!==3||a.some(v=>!v.trim()))bad.push(at+": meanings in English|日本語|中文");return {en:a[0],ja:a[1],zh:a[2]};};
  for(const line of fs.readFileSync(path.join(SRC,f),"utf8").split("\n")){const l=line.trim();if(!l||l[0]==="#")continue;const at=f+" "+(x?.id||"")+" "+l.slice(0,34),c=l.slice(l[0]==="@"?1:2).split("|").map(s=>s.trim());
   if(l[0]==="@"){x={id:c[0],l:c[1],t:c[2],tk:m3(c.slice(3),at),p:[],w:[],q:[]};p=null;if(!/^[a-z0-9-]+$/.test(c[0])||out.some(y=>y.id===c[0]))bad.push(at+": id");if(!LV[lang].includes(c[1]))bad.push(at+": level");out.push(x);continue;}
   if(!x){bad.push(at+": before the first @");continue;}
   if(l[0]==="V"){p={b:[]};x.p.push(p);let s;try{s=JSON.parse(l.slice(2));}catch{bad.push(at+": not JSON");continue;}const e=PolyglotCompose.validate(s);if(e.length)bad.push(at+": "+e.join("; "));p.k=(s.people||[]).length;pics[x.id+"/"+x.p.length]=s;continue;}
   if(l[0]==="N"){p.n=[c[0],c[1],m3(c.slice(2),at)];continue;}
   if(l[0]==="B"){const i=Number(c[0]);if(!(i>=0&&i<p.k))bad.push(at+": person");p.b.push([i,c[1],c[2],m3(c.slice(3),at)]);if(["ja","zh"].includes(lang)&&/[一-鿿]/.test(c[1])&&!c[2])bad.push(at+": reading");if(lang==="ko"&&!c[2])bad.push(at+": romanization");continue;}
   if(l[0]==="W"){x.w.push([c[0],c[1],m3(c.slice(2),at)]);continue;}
   if(l[0]==="Q"){const o=c.slice(1,5),a=place(x.id,x.q.length);if(new Set(o).size!==4||o.some(v=>!v))bad.push(at+": four different answers");const r=o.shift();o.splice(a,0,r);x.q.push([c[0],o,a,m3(c.slice(5),at)]);continue;}
   bad.push(at+": ?");}
 }
 for(const x of out){const at=lang+" "+x.id;if(x.p.length!==4)bad.push(at+": four panels");x.p.forEach((p,i)=>{delete p.k;if(!p.b.length&&!p.n)bad.push(at+" panel "+(i+1)+": nobody says anything");if(p.b.length>3)bad.push(at+" panel "+(i+1)+": at most three balloons");});if(x.w.length<4||x.w.length>7)bad.push(at+": four to seven words");if(x.q.length<2||x.q.length>3)bad.push(at+": two or three questions");}
 out.sort((a,b)=>LV[lang].indexOf(a.l)-LV[lang].indexOf(b.l));
 if(only){if(out.length)console.log(lang,out.length+" comics",out.map(x=>x.l).join(" "));}
 else if(out.length&&!bad.length){fs.writeFileSync(path.join(ROOT,"plus/comic-"+lang+".json"),JSON.stringify(out));fs.writeFileSync(path.join(__dirname,"comic-"+lang+".json"),JSON.stringify(pics));console.log(lang,out.length+" comics");}
}
console.log("problems "+bad.length);if(bad.length){console.error(bad.slice(0,50).join("\n"));process.exit(1);}
