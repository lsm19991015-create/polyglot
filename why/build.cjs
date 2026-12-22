/* Reasons why each wrong option is wrong (why.js), written in why/src and kept apart from the manuscripts in books/ and lt/.
     why/src/<lang>-<level>-<unit>.txt      textbook unit, review or test, e.g. ko-TOPIK2-t1.txt (books/ko/TOPIK2/t1.json)
     why/src/lt-<lang>-<level>-e<n>.txt     level test round, e.g. lt-ko-L2-e1.txt (lt/ko/L2/e1.json)
   One line per wrong option: question.option|reason. Korean questions give four reasons: |English|日本語|中文|한국어.
   Question numbers run through the whole file, as on the page. `node why/build.cjs` checks everything and writes
   why/<group>-<language>.js and the list of ready files in why.js. */
const fs=require("fs"),path=require("path"),ROOT=path.join(__dirname,"..");
globalThis.document={querySelector(){}};require("../why.js");
/* `node why/build.cjs check ko-TOPIK3` only checks the sources whose names start so, and writes nothing. */
const ONLY=process.argv[2]==="check"?process.argv[3]||"":null;
const LANGS={ko:["en","ja","zh","ko"]},out={},bad=[];let n=0;
for(const f of fs.readdirSync(path.join(__dirname,"src")).filter(f=>f.endsWith(".txt")&&(ONLY==null||f.startsWith(ONLY))).sort()){
 const p=f.slice(0,-4).split("-"),lt=p[0]==="lt";if(lt)p.shift();const [lang,level,unit]=p,group=(lt?"lt/":"")+lang+"/"+level,langs=LANGS[lang]||["ko"];
 const d=JSON.parse(fs.readFileSync(path.join(ROOT,lt?"lt":"books",lang,level,unit+".json"),"utf8")),qs=d.sections?d.sections.flatMap(s=>s.exercises):d.exercises,seen=new Set();
 for(const line of fs.readFileSync(path.join(__dirname,"src",f),"utf8").split("\n")){if(!line.trim()||line[0]==="#")continue;
  const [id,...why]=line.split("|"),[q,o]=id.split(".").map(Number),x=qs[q-1],at=f+" "+id;
  if(!x||!x.options[o-1]){bad.push(at+": no such option");continue;}if(o-1===x.answer)bad.push(at+": this is the answer");if(seen.has(id))bad.push(at+": twice");seen.add(id);
  if(why.length!==langs.length||why.some(w=>!w.trim()))bad.push(at+": "+langs.length+" reasons needed");
  if(why.some(w=>w.length>220))bad.push(at+": longer than 220 letters");
  if(langs.length===4){if(/[가-힣]{12,}/.test(why[0]))bad.push(at+": English?");if(!/[ぁ-ん]/.test(why[1]||""))bad.push(at+": Japanese?");if(/[ぁ-んァ-ヶ]/.test(why[2]||""))bad.push(at+": Chinese?");}
  const h=PolyglotWhy.hash(x,group);langs.forEach((g,i)=>{((out[group+"/"+g]??={})[h]??=x.options.map(()=>0))[o-1]=why[i].trim();});n++;}
 qs.forEach((x,i)=>x.options.forEach((_,j)=>{if(seen.size&&j!==x.answer&&!seen.has((i+1)+"."+(j+1)))console.log("missing",f,(i+1)+"."+(j+1));}));
}
if(bad.length){console.error(bad.join("\n"));process.exit(1);}
if(ONLY!=null){console.log(n+" reasons checked");process.exit(0);}
for(const f of fs.readdirSync(__dirname))if(f.endsWith(".js"))fs.unlinkSync(path.join(__dirname,f));
const ready={};for(const [k,v] of Object.entries(out)){const i=k.lastIndexOf("/");(ready[k.slice(0,i)]??=[]).push(k.slice(i+1));fs.writeFileSync(path.join(__dirname,k.replace(/\//g,"-")+".js"),'"use strict";\n(globalThis.PolyglotWhyData??={})['+JSON.stringify(k)+"]="+JSON.stringify(v)+";\n");}
const js=path.join(ROOT,"why.js"),s=fs.readFileSync(js,"utf8");fs.writeFileSync(js,s.replace(/const READY=\{.*?\};/,"const READY="+JSON.stringify(ready)+";"));
console.log(n+" reasons, "+Object.keys(out).length+" files");
