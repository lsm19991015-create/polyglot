"use strict";
/* node plus/build.cjs - plus-index.js: what the practices hold, so homework (homework.js) can list and name them
   without loading their data: how many characters a level has, the sound pairs, the stories and writing tasks with their levels.
   Run it after changing kanji/, drill/sound-*.json or plus/story-*.json, plus/write-*.json. */
const fs=require("fs"),path=require("path"),ROOT=path.join(__dirname,".."),read=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),"utf8")),out={kanji:{},sound:{},story:{},more:{},write:{}};
/* more.js shows a kind only where its file exists. */
for(const k of ["comic","hear","real","msg","branch","job","trap","near","onom","note"])out.more[k]=["ja","ko","en","zh"].filter(l=>fs.existsSync(path.join(__dirname,k+"-"+l+".json")));
for(const l of ["ja","ko","en","zh"]){
 out.sound[l]=read("drill/sound-"+l+".json").map(x=>x.t);
 out.story[l]=read("plus/story-"+l+".json").map(s=>[s.l,s.id,s.eps.length,s.t]);
 out.write[l]=read("plus/write-"+l+".json").map(x=>[x.l,x.id,x.t]);
 const k=fs.readdirSync(path.join(ROOT,"kanji")).map(f=>f.match(new RegExp("^"+l+"-([A-Z]+\\d)\\.json$"))).filter(Boolean);
 if(k.length)out.kanji[l]=Object.fromEntries(k.map(m=>[m[1],read("kanji/"+m[0]).length]));
}
fs.writeFileSync(path.join(ROOT,"plus-index.js"),'"use strict";\nglobalThis.PolyglotPlusIndex='+JSON.stringify(out)+";\n");
console.log(JSON.stringify(out.kanji)+" sounds "+Object.values(out.sound).map(x=>x.length)+" stories "+Object.values(out.story).map(x=>x.length));
