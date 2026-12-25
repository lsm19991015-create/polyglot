/* node voice/make/check.js <folder with lines.jsonl and clips/> [n,n,…]: which lines were understood (grade.js, 80 % or more) → ok.json, bad.json.
   Numbers given behind are lines that were looked at by hand and are right although the recogniser wrote them differently. */
const fs=require("fs"),path=require("path"),D=process.argv[2],BY=new Set((process.argv[3]||"").split(",").filter(Boolean).map(Number)),root=path.join(__dirname,"../..");
globalThis.fetch=async f=>({ok:true,text:async()=>fs.readFileSync(path.join(root,f),"utf8")});require(root+"/grade.js");
(async()=>{await PolyglotGrade.ready("ja");await PolyglotGrade.ready("zh");const L=fs.readFileSync(D+"/lines.jsonl","utf8").split("\n").map(x=>JSON.parse(x)),ok=[],bad=[],n={};
 L.forEach((l,i)=>{let c=null;try{c=JSON.parse(fs.readFileSync(D+"/clips/"+i+".json"));}catch{}const p=c?PolyglotGrade(l.lang,{t:l.t},c.h).pct:-1,o=n[l.k]??=[0,0,0];o[0]++;if(c)o[2]+=c.d;if(p>=80||BY.has(i)){ok.push(i);o[1]++;}else bad.push(i),c&&console.log(i,p,l.t,"→",c.h);});
 fs.writeFileSync(D+"/ok.json",JSON.stringify(ok));fs.writeFileSync(D+"/bad.json",JSON.stringify(bad));console.log(Object.entries(n).map(([k,[a,b,d]])=>k+" "+b+"/"+a+" "+Math.round(d/60)+"분").join(", "));})();
