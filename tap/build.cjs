"use strict";
/* node tap/build.cjs - the small dictionaries of tapword.js, made from the textbooks and the word book.
   tap/<lang>.txt: one word a line, "word TAB reading TAB meaning". Korean has one file for each explanation language.
   Run it again after the vocabulary of a textbook or the word book has changed. */
const fs=require("fs"),vm=require("vm"),path=require("path"),ROOT=path.join(__dirname,"..");
const c={console};c.globalThis=c;c.window=c;vm.createContext(c);const run=f=>vm.runInContext(fs.readFileSync(path.join(ROOT,f),"utf8"),c,{filename:f});
const files=fs.readdirSync(ROOT);for(const f of files.filter(f=>/^book-(ja|ko|en|zh)-[A-Z0-9]+(-(ja|ko|zh))?\.js$/.test(f)))run(f);
for(const f of ["studio-vocabulary.js","studio-extra-vocabulary.js","studio-third-vocabulary.js","studio-ko-words.js","studio-en-words.js","studio-zh-words.js"])run(f);
const clean=s=>String(s||"").replace(/[\t\n]+/g," ").trim(),short=s=>{s=clean(s);if(s.length<=70)return s;const cut=s.slice(0,70),i=Math.max(cut.lastIndexOf(";"),cut.lastIndexOf(","),cut.lastIndexOf(" / "));return (i>25?cut.slice(0,i):cut+"…").trim();};
const LEVEL={초급:0,중급:1,고급:2,A1:0,A2:1,B1:2,B2:3,C1:4,C2:5,HSK1:0,HSK2:1,HSK3:2,HSK4:3,HSK5:4,HSK6:5,N5:0,N4:1,N3:2,N2:3,N1:4};
function rows(lang,g){
 const m=new Map(),add=(w,r,k)=>{w=clean(w);k=short(k);if(!w||!k)return;const x=m.get(w);if(!x)m.set(w,[w,clean(r),[k]]);else if(x[2].length<3&&!x[2].some(y=>y.includes(k)||k.includes(y)))x[2].push(k);};
 for(const id of Object.keys(c.PolyglotBooks).filter(k=>k.startsWith(lang+"/"))){const gl=lang==="ko"&&g!=="en"?c.PolyglotBookGloss[id+"/"+g]:null;for(const u of c.PolyglotBooks[id].units)u.vocab.forEach((v,i)=>{if(!m.has(clean(v.w)))add(v.w,v.r,gl?gl["u"+String(u.no).padStart(2,"0")]?.["vocab."+i+".k"]||v.k:v.k);});}
 /* Words of the exams that the textbooks do not teach (plus/words-<lang>-<level>.json: [word, reading, meaning, …]). */
 for(const f of fs.readdirSync(path.join(ROOT,"plus")).filter(f=>f.startsWith("words-"+lang+"-")).sort())for(const v of JSON.parse(fs.readFileSync(path.join(ROOT,"plus",f),"utf8")))if(!m.has(clean(v[0])))add(v[0],v[1],v[2]);
 const own=new Set(m.keys()),word=lang==="ja"?c.KotobaVocabulary.map(v=>[v.ja,v.reading,v.ko,LEVEL[v.level]??9]):c.KotobaStudioPacks[lang].words.split("\n").map(l=>{const f=l.split("\t");return [f[1],f[2],lang==="ko"&&g==="ko"?f[6]:f[5],LEVEL[f[3]]??9];});
 /* Common words that neither list has. */
 (EXTRA[lang]||[]).forEach(x=>{const f=x.split("|");add(f[0],"",lang==="ko"?f[{en:1,ja:2,zh:3,ko:4}[g]]:f[1]);});
 /* Easy words first: they are the likelier ones when two words look the same. */
 word.map((x,i)=>[...x,i]).sort((a,b)=>a[3]-b[3]||a[4]-b[4]).forEach(([w,r,k])=>{if(!own.has(clean(w)))add(w,r,k);});
 return [...m.values()].map(([w,r,k])=>[w,lang==="ko"||r===w?"":r,k.join(" / ")].join("\t"));
}
const EXTRA={ko:["싶다|to want to (do)|〜したい|想…，希望…|앞의 말이 뜻하는 행동을 하고자 하는 마음이 있다","이다|to be|〜だ、〜である|是|앞의 말이 가리키는 대상임을 나타내는 말","주무시다|to sleep (honorific)|お休みになる|睡觉（敬语）|‘자다’의 높임말","것|thing; fact|もの、こと|东西，事情|사물이나 일을 가리키는 말"],
 en:["Monday|월요일","Tuesday|화요일","Wednesday|수요일","Thursday|목요일","Friday|금요일","Saturday|토요일","Sunday|일요일","January|1월","February|2월","March|3월","April|4월","May|5월","June|6월","July|7월","August|8월","September|9월","October|10월","November|11월","December|12월","hi|안녕, 안녕하세요","hello|안녕하세요","café|카페","per|~마다, ~당",..."one 하나 two 둘 three 셋 four 넷 five 다섯 six 여섯 seven 일곱 eight 여덟 nine 아홉 ten 열 eleven 열하나 twelve 열둘 thirteen 열셋 fourteen 열넷 fifteen 열다섯 sixteen 열여섯 seventeen 열일곱 eighteen 열여덟 nineteen 열아홉 twenty 스물 thirty 서른 forty 마흔 fifty 쉰 hundred 백 thousand 천".match(/\S+ \S+/g).map(x=>x.replace(" ","|"))]};
const CREDIT={ko:"국립국어원 한국어기초사전 (CC BY-SA 2.0 KR)",ja:"국립국어원 한국어-일본어 학습사전 (CC BY-SA 2.0 KR), Wiktionary via Kaikki (CC BY-SA 4.0)",en:"",zh:""};
for(const [lang,g] of [["ja"],["en"],["zh"],["ko","en"],["ko","ko"],["ko","ja"],["ko","zh"]]){const r=rows(lang,g),name=lang+(g?"-"+g:"");fs.writeFileSync(path.join(__dirname,name+".txt"),"#\tPOLYGLOT 교재와 단어장에서 만든 뜻풀이. 출처와 사용 조건은 단어장 화면 아래에 있습니다. "+CREDIT[lang]+"\n"+r.join("\n")+"\n");console.log(name,r.length);}
