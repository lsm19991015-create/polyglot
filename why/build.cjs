/* Reasons why each wrong option is wrong (why.js), written in why/src and kept apart from the manuscripts in books/ and lt/.
   A source is named after its group, with "lt-" first for level tests: ko-TOPIK2-t1.txt, ja-N5-pu01.txt, lt-ko-L2-pe1.txt,
   and q-ja-…, s-ja-…, c-ja-…, p-ja-… for lesson quizzes, scene lessons, grammar comparisons and readings (source.cjs).
     @u01                      the manuscript the next lines are about (u01, r1, t1, e1); not needed when the file name ends in it
     question.option|reason    one line per wrong option; Korean questions give four reasons: |English|日本語|中文|한국어
   Question numbers run through the whole manuscript, as on the page. `node why/todo.cjs` lists what is still to be written: options the
   question's own explanation already speaks about may be left out. `node why/build.cjs` checks everything and writes
   why/<group>-<language>.js and the list of ready files in why.js; `node why/build.cjs check ja-N5` only checks the
   sources whose names start so, reports what is missing in the manuscripts they mention, and writes nothing. */
const fs=require("fs"),path=require("path"),{load,open,LANGS,ROOT}=require("./source.cjs");
const ONLY=process.argv[2]==="check"?process.argv[3]||"":null,SRC=path.join(__dirname,"src");
const out={},bad=[],seen={},data={};let n=0,missing=0;
for(const f of fs.readdirSync(SRC).filter(f=>f.endsWith(".txt")&&(ONLY==null||f.startsWith(ONLY))).sort()){
 const p=f.slice(0,-4).split("-"),group=p.splice(0,p[0]==="lt"?3:2).join("/"),part=p.join("-"),langs=LANGS(group);
 let unit=/^[urte]\d+$/.test(part)?part:"";
 for(const line of fs.readFileSync(path.join(SRC,f),"utf8").split("\n")){if(!line.trim()||line[0]==="#")continue;
  if(line[0]==="@"){unit=line.slice(1).trim();continue;}
  const [id,...why]=line.split("|"),[q,o]=id.split(".").map(Number),k=group+" "+unit,at=f+" "+unit+" "+id;
  try{data[k]??=load(group,unit).list;}catch{bad.push(at+": no manuscript "+unit);continue;}
  const s=seen[k]??=new Set(),x=data[k][q-1]?.x;
  if(!x||!x.options[o-1]){bad.push(at+": no such option");continue;}if(o-1===x.answer)bad.push(at+": this is the answer");if(s.has(id))bad.push(at+": twice");s.add(id);
  if(why.length!==langs.length||why.some(w=>!w.trim()))bad.push(at+": "+langs.length+" reasons needed");
  if(why.some(w=>w.length>220))bad.push(at+": longer than 220 letters");
  if(langs.length===4){if(/[가-힣]{12,}/.test(why[0]))bad.push(at+": English?");if(!/[ぁ-ん]/.test(why[1]||""))bad.push(at+": Japanese?");if(/[ぁ-んァ-ヶ]/.test(why[2]||""))bad.push(at+": Chinese?");}
  else if(langs[0]==="ko"&&!/(다|요)[.)\]'"’”」]*$/.test(why[0].trim()))bad.push(at+": the reason should be a Korean sentence");
  const h=PolyglotWhy.hash(x,group);langs.forEach((g,i)=>{((out[group+"/"+g]??={})[h]??=x.options.map(()=>0))[o-1]=(why[i]||"").trim();});n++;}
}
for(const k in seen)data[k].forEach((q,i)=>q.x.options.forEach((_,j)=>{if(open(q,j)&&!seen[k].has((i+1)+"."+(j+1))){missing++;if(missing<=60)console.log("missing",k,(i+1)+"."+(j+1));}}));
if(bad.length){console.error(bad.slice(0,80).join("\n"));process.exit(1);}
if(ONLY!=null){console.log(n+" reasons checked in "+Object.keys(seen).length+" manuscripts, "+missing+" missing");process.exit(0);}
for(const f of fs.readdirSync(__dirname))if(f.endsWith(".js"))fs.unlinkSync(path.join(__dirname,f));
const ready={};for(const [k,v] of Object.entries(out)){const i=k.lastIndexOf("/");(ready[k.slice(0,i)]??=[]).push(k.slice(i+1));fs.writeFileSync(path.join(__dirname,k.replace(/\//g,"-")+".js"),'"use strict";\n(globalThis.PolyglotWhyData??={})['+JSON.stringify(k)+"]="+JSON.stringify(v)+";\n");}
const js=path.join(ROOT,"why.js"),s=fs.readFileSync(js,"utf8");fs.writeFileSync(js,s.replace(/const READY=\{.*?\};/,"const READY="+JSON.stringify(ready)+";"));
console.log(n+" reasons, "+Object.keys(out).length+" files, "+missing+" missing");
