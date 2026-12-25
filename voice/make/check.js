/* node voice/make/check.js <folder with lines.jsonl and clips/> [id,id,…]: which lines were understood (grade.js or gen.py, 80 % or more) → ok.json, bad.json.
   Numbers given behind are lines that were looked at by hand and are right although the recogniser wrote them differently. */
const fs=require("fs"),path=require("path"),D=process.argv[2],BY=new Set((process.argv[3]||"").split(",").filter(Boolean)),root=path.join(__dirname,"../..");
globalThis.fetch=async f=>({ok:true,text:async()=>fs.readFileSync(path.join(root,f),"utf8")});require(root+"/grade.js");
(async()=>{await PolyglotGrade.ready("ja");await PolyglotGrade.ready("zh");const L=fs.readFileSync(D+"/lines.jsonl","utf8").split("\n").map(x=>JSON.parse(x)),ok=[],bad=[],n={};
 const seen=new Set();L.forEach(l=>{let c=null;try{c=JSON.parse(fs.readFileSync(D+"/clips/"+l.id+".json"));}catch{}const p=c?Math.round(c.s*100):-1,o=n[l.k+' '+l.p]??=[0,0,0];o[0]++;if(c)o[2]+=c.d;if(p>=80||BY.has(l.id)){ok.push(l.id);o[1]++;}else bad.push(l.id),c&&!seen.has(l.id)&&seen.add(l.id)&&console.log(l.p,c.n,c.d,l.id,p,l.say,"→",c.h);});
 fs.writeFileSync(D+"/ok.json",JSON.stringify(ok));fs.writeFileSync(D+"/bad.json",JSON.stringify(bad));console.log(Object.entries(n).filter(x=>x[1][2]).map(([k,[a,b,d]])=>k+" "+b+"/"+a+" "+Math.round(d/60)+"분").join(", "));})();
