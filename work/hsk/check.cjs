/* Pinyin/char alignment (syllable count), lengths, vocab use, key hints, spreads, duplicates for books/zh units, reviews, tests. */
const fs=require("fs"),path=require("path");const V={};const S="/tmp/claude-0/s/058808953152/scratchpad/hsk/";
const han=s=>(s.match(/[㐀-鿿]/g)||[]);
const strip=s=>s.normalize("NFD").replace(/[\u0300\u0301\u0304\u030c]/g,"").normalize("NFC").toLowerCase();
const SYL=/(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:iang|iong|uang|ueng|ang|eng|ing|ong|iao|ian|uai|uan|üan|van|iu|ie|ia|in|ai|ei|ao|ou|an|en|er|ua|uo|ui|un|üe|ue|ün|a|o|e|i|u|ü)/g;
function syl(p){ /* rough count by vowel groups after splitting on spaces, apostrophes, hyphens */
 let n=0;for(const w of p.split(/[\s'’\-\/]+/)){n+=(w.normalize("NFD").replace(/[^\u0300\u0301\u0304\u030c\u0308a-zA-Z]/g,"")?count(w):0);}return n;}
const LIST=new Set();{const I="b p m f d t n l g k h j q x zh ch sh r z c s y w".split(" ").concat("");const F="a o e i u ü ai ei ao ou an en ang eng ong er ia ie iao iu ian in iang ing iong ua uo uai ui uan un uang ueng üe ue üan ün".split(" ");for(const i of I)for(const f of F)LIST.add(i+f);LIST.add("r");LIST.add("m");LIST.add("n");LIST.add("ng");}
function count(w){w=strip(w).replace(/[^a-zü]/g,"");if(!w)return 0;const L=w.length,best=Array(L+1).fill(1e9);best[0]=0;for(let i=0;i<L;i++)if(best[i]<1e9)for(let l=1;l<=6&&i+l<=L;l++)if(LIST.has(w.slice(i,i+l)))best[i+l]=Math.min(best[i+l],best[i]+1);return best[L]<1e9?best[L]:-99;}
const LEN={HSK4:[260,380],HSK5:[380,520],HSK6:[500,700]};const seen={};
for(const f of process.argv.slice(2)){const x=JSON.parse(fs.readFileSync(f)),L=(f.match(/HSK\d/)||[])[0],out=[];
 const pin=(o,at)=>{if(!o||!o.p)return out.push(at+" no pinyin");const h=han(o.t||o.text).length,digits=/[0-9A-Za-z０-９]/.test(o.t||o.text);const s=syl(o.p);if(!digits&&Math.abs(h-s)>Math.max(1,(o.text?h*0.03:0)))out.push(at+" pinyin syllables "+s+" vs chars "+h+": "+(o.t||"reading"));};
 if(x.grammar){x.grammar.forEach((g,i)=>g.examples.forEach((e,j)=>pin(e,"g"+(i+1)+"."+(j+1))));x.dialogue.lines.forEach((l,i)=>pin(l,"d"+(i+1)));pin(x.reading,"reading");
  const n=x.reading.text.replace(/\s/g,"").length,[a,b]=LEN[L]||[0,1e9];if(n<a||n>b)out.push("reading length "+n);
  const main=x.dialogue.lines.map(l=>l.t).join("")+x.reading.text,all=JSON.stringify(x.grammar)+main+JSON.stringify(x.exercises);
  const un=x.vocab.filter(v=>!all.includes(v.w)).map(v=>v.w),m=x.vocab.filter(v=>main.includes(v.w)).length;if(un.length)out.push("vocab never used: "+un.join(" "));if(m<14)out.push("vocab in dialogue+reading only "+m);
  x.vocab.forEach(v=>{const h=han(v.w).length,s=syl(v.r||"");if(h!==s&&!/儿$/.test(v.w))out.push("vocab pinyin "+v.w+" "+v.r)});
  try{const plan=JSON.parse(fs.readFileSync(S+"vocab-"+L+".json"))[x.no]||[];const miss=plan.filter(w=>!x.vocab.some(v=>v.w===w));if(miss.length)out.push("plan words missing: "+miss.join(" "));}catch{}
  const sy=JSON.parse(fs.readFileSync(path.dirname(f)+"/syllabus.json")).units[x.no-1];if(sy.title!==x.title)out.push("title differs from syllabus");if(sy.grammar.length!==x.grammar.length)out.push("grammar count "+x.grammar.length+" vs syllabus "+sy.grammar.length);
  for(const t of [...x.grammar.flatMap(g=>g.examples.map(e=>e.t)),...x.dialogue.lines.map(l=>l.t)]){if(han(t).length<8)continue;(seen[t]??=[]).push(f);}}
 const secs=x.sections||[{exercises:x.exercises,name:"ex"}];
 secs.forEach(s=>{const sp=[0,0,0,0];s.exercises.forEach((q,i)=>{sp[q.answer]++;const at=s.name+" "+(i+1);const key=q.options[q.answer];
   if(/[①②③④] ?(번|이|가 정답)|\d번|보기 [A-D1-4]/.test(q.explain))out.push(at+" option number in explain");
   const m=q.q.match(/[:：]\s*(①.+)$/s);if(m&&key.replace(/\s/g,"")==="①②③④")out.push(at+" shown order = answer");
   if(q.type==="listening-script"&&(!q.script||!q.k))out.push(at+" script/k missing");
   const quoted=q.options.filter(o=>q.explain.includes(o));if(quoted.length&&!quoted.includes(key)&&key.length<14)out.push(at+" key? "+key+" | "+q.explain.slice(0,90));});
  out.push(s.name+" spread "+sp.join("/")+(Math.max(...sp)>s.exercises.length*.4?"  << uneven":""));});
 console.log("== "+f+"\n "+out.join("\n "));}
for(const t in seen)if(seen[t].length>1)console.log("DUP",t,seen[t].join(" "));
