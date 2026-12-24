"use strict";
/* Compares what a learner typed or said with a sentence (tools.js: dictation and speaking).
     PolyglotGrade(lang, {t: sentence, p?: pinyin}, answer) → {pct: 0–100, hit: [per letter or word of the sentence], extra, pinyin?}
   What sounds the same counts as the same: marks, spaces and capitals; I'm = I am, 2 = two; 2시 = 두 시; 3点 = 三点, 他 = 她, 說 = 说;
   and Japanese is compared by its reading, as speech recognition writes 私は学生です for わたしは がくせいです. */
(()=>{
const PUNCT=/[\s\p{P}\p{S}]/gu,HAN=/[一-鿿々]/,KANA="[ぁ-ゖー]";
/* ---------- numbers in words ---------- */
const EN1="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "),EN10="  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function en(n){
 if(n<20)return [EN1[n]];if(n<100)return [EN10[Math.floor(n/10)],...(n%10?[EN1[n%10]]:[])];
 if(n>=1100&&n<2100&&n%100)return [...en(Math.floor(n/100)),...(n%100<10?["oh"]:[]),...en(n%100)];/* years: twenty twenty-six */
 if(n<1000)return [EN1[Math.floor(n/100)],"hundred",...(n%100?en(n%100):[])];
 if(n<1e6)return [...en(Math.floor(n/1000)),"thousand",...(n%1000?en(n%1000):[])];return [String(n)];
}
/* Korean (이십육) and Chinese or Japanese (二十六): digits, tens, and whether 1 is said before a ten. */
function count(n,d,t,big,one){
 if(!n)return d[0];let s="";const four=x=>{let r="";for(let i=3;i>=0;i--){const k=Math.floor(x/10**i)%10;if(k)r+=(k===1&&i&&!one?"":d[k])+t[i];}return r;};
 const hi=Math.floor(n/1e4),lo=n%1e4;if(hi)s+=(hi===1&&!one?"":four(hi))+big;return s+(lo?four(lo):"");
}
const KO="영일이삼사오육칠팔구",ZH="零一二三四五六七八九",KN=[["","하나","둘","셋","넷","다섯","여섯","일곱","여덟","아홉"],["","한","두","세","네","다섯","여섯","일곱","여덟","아홉"]],KN10=["","열","스물","서른","마흔","쉰","예순","일흔","여든","아흔"];
const JA=[["れい","ぜろ"],["いち"],["に"],["さん"],["よん","し","よ"],["ご"],["ろく"],["なな","しち"],["はち"],["きゅう","く"]];
const yomi=n=>n<10?JA[n]:n<100?[""].concat(n%10?JA[n%10]:[]).slice(n%10?1:0).map(e=>(n>19?JA[Math.floor(n/10)][0]:"")+"じゅう"+e):[];
function forms(lang,x){
 const n=Number(x);if(!/^\d{1,8}$/.test(x))return [];
 if(lang==="ko")return [count(n,KO,["","십","백","천"],"만"),[...x].map(c=>KO[c]).join(""),[...x].map(c=>c==="0"?"공":KO[c]).join(""),...(n&&n<100?KN.map(k=>KN10[Math.floor(n/10)]+k[n%10]):[]),...(n===20?["스무"]:[])];
 const std=count(n,ZH,["","十","百","千"],"万");
 return [...(lang==="ja"?yomi(n):[]),std,count(n,ZH,["","十","百","千"],"万",true),[...x].map(c=>ZH[c]).join(""),[...x].map(c=>c==="0"?"〇":ZH[c]).join(""),...(lang==="zh"&&n===2?["两"]:[]),...(lang==="zh"?[std.replace(/^二(?=[百千万])/,"两")]:[])];
}
/* ---------- a text as the units that are compared: [what, number of the letter or word it belongs to] ---------- */
const WORD=/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu,SHORT={ok:"okay",mr:"mister",mrs:"missus",dr:"doctor",cannot:["can","not"],"can't":["can","not"],"won't":["will","not"],"shan't":["shall","not"],gonna:["going","to"],wanna:["want","to"],tv:"television",
 "1st":"first","2nd":"second","3rd":"third","4th":"fourth","5th":"fifth",colour:"color",favourite:"favorite",grey:"gray",centre:"center",theatre:"theater",neighbour:"neighbor",programme:"program",travelling:"traveling",cancelled:"canceled",organise:"organize",realise:"realize",kilometre:"kilometer",metre:"meter",licence:"license",practise:"practice",apologise:"apologize",honour:"honor",labour:"labor",flavour:"flavor",jewellery:"jewelry",catalogue:"catalog",cheque:"check"};
const END={"'m":"am","'re":"are","'ll":"will","'ve":"have"};
function words(t){
 const u=[];let k=0;for(const m of t.matchAll(WORD)){const w=m[0].toLowerCase().replace(/’/g,"'"),o=k++;let l;
  if(/^\d{1,6}$/.test(w)){l=en(Number(w));if(t[m.index-1]==="$")l=[...l,"dollars"];if(t[m.index+w.length]==="%")l=[...l,"percent"];}
  else if(SHORT[w])l=[].concat(SHORT[w]);
  else if(/n't$/.test(w))l=[w.slice(0,-3),"not"];
  else{const e=/^(.+)('(?:m|re|ll|ve|s|d))$/.exec(w);l=e?[e[1],END[e[2]]||e[2]]:[w];}
  for(const x of l)u.push([x,o]);}
 return u;
}
const kana=t=>t.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
/* loose: the reading of an entry that covers only a part of a run of kanji is not used (辞書 is not 辞 + the か of 書く). */
function pieces(t,loose){
 /* A word with several readings (何: なに, なん) is left open too. */
 const l=(globalThis.PolyglotReading?.(t)||[t]).map(p=>typeof p!=="string"&&YOMI.get(p[0])?.length>1?p[0]:p);if(!loose)return l;
 const runs=[...t.matchAll(/[一-鿿々]{2,}/g)].map(m=>[m.index,m.index+m[0].length]);let at=0;
 return l.map(p=>{const a=at,b=at+=(typeof p==="string"?p:p[0]).length;return typeof p!=="string"&&runs.some(([x,y])=>a<y&&b>x&&(a>x||b<y))?p[0]:p;});
}
function letters(lang,t,loose){
 const u=[];let k=0;const parts=lang==="ja"?pieces(t,loose):[t];
 for(const p of parts){const src=typeof p==="string"?p:p[0],own=[];
  for(const c of src)if(c.replace(PUNCT,"")){if(typeof p==="string")u.push([lang==="ja"?kana(c.toLowerCase()):c.toLowerCase(),k]);own.push(k++);}
  if(typeof p!=="string")for(const c of kana(p[1]))u.push([c,own]);}
 return u;
}
const units=(lang,t,loose)=>{t=t.normalize("NFKC");if(lang==="zh")t=simple(t);return lang==="en"?words(t):letters(lang,t,loose);};
/* Readings of Japanese words, from the word list of the tapped meanings (tapword.js); fetched when Japanese is practised. */
const YOMI=new Map();let asked=null;
/* Traditional characters count as their simplified form (tap/hant.txt: pairs of both, from OpenCC, Apache License 2.0). */
const HANT=new Map();let hantAsked=null;
const simple=t=>t.replace(/[\u3400-\u9fff]/g,c=>HANT.get(c)||c);
const hant=()=>hantAsked??=fetch("tap/hant.txt").then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>{for(let i=0;i<t.length-1;i+=2)HANT.set(t[i],t[i+1]);}).catch(()=>{hantAsked=null;});
const ready=lang=>lang==="zh"?hant():lang!=="ja"?Promise.resolve():asked??=fetch("tap/ja.txt").then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>{learn(t);}).catch(()=>{asked=null;});
function learn(t){for(const l of t.split("\n")){const [w,y]=l.split("\t");if(w&&y&&HAN.test(w)){const k=kana(y).replace(/\(.*?\)/g,"");YOMI.has(w)?YOMI.get(w).push(k):YOMI.set(w,[k]);}}}
/* Everyday words the textbooks write in kana, so the list above lacks their kanji. */
learn("犬 いぬ|猫 ねこ|鳥 とり|朝 あさ|昼 ひる|夜 よる|晩 ばん|春 はる|夏 なつ|秋 あき|冬 ふゆ|雨 あめ|雪 ゆき|風 かぜ|空 そら|海 うみ|山 やま|川 かわ|花 はな|木 き|森 もり|石 いし|目 め|耳 みみ|口 くち|手 て|足 あし|頭 あたま|顔 かお|体 からだ|父 ちち|母 はは|兄 あに|姉 あね|弟 おとうと|妹 いもうと|男 おとこ|女 おんな|人 ひと|子 こ|友 とも|車 くるま|駅 えき|道 みち|店 みせ|家 いえ|家 うち|部屋 へや|窓 まど|机 つくえ|椅子 いす|傘 かさ|靴 くつ|服 ふく|帽子 ぼうし|時計 とけい|鍵 かぎ|本 ほん|紙 かみ|字 じ|絵 え|歌 うた|色 いろ|赤 あか|青 あお|白 しろ|黒 くろ|水 みず|茶 ちゃ|酒 さけ|肉 にく|魚 さかな|卵 たまご|米 こめ|塩 しお|砂糖 さとう|野菜 やさい|果物 くだもの|国 くに|町 まち|村 むら|外 そと|中 なか|上 うえ|下 した|前 まえ|後 あと|後 うしろ|右 みぎ|左 ひだり|東 ひがし|西 にし|南 みなみ|北 きた|今 いま|今日 きょう|明日 あした|明日 あす|昨日 きのう|私 わたし|私 わたくし|僕 ぼく|彼 かれ|彼女 かのじょ|誰 だれ|何 なに|何 なん|薬 くすり|病気 びょうき|仕事 しごと|休み やすみ|荷物 にもつ|切符 きっぷ|写真 しゃしん|映画 えいが|音楽 おんがく|天気 てんき|元気 げんき|会社 かいしゃ|銀行 ぎんこう|病院 びょういん|公園 こうえん|図書館 としょかん|郵便局 ゆうびんきょく|辞書 じしょ|鉛筆 えんぴつ|手帳 てちょう|眼鏡 めがね|鋏 はさみ|名刺 めいし".replace(/ /g,"\t").replace(/\|/g,"\n"));
/* ---------- the same? ---------- */
const S=new Set(["is","has","us"]),D=new Set(["would","had","did"]),TA=new Set([..."他她它"]),ZHE=new Set([..."着著"]);
const eq=(lang,a,b)=>a===b||lang==="en"&&(a==="'s"&&S.has(b)||b==="'s"&&S.has(a)||a==="'d"&&D.has(b)||b==="'d"&&D.has(a))||lang==="zh"&&(TA.has(a)&&TA.has(b)||ZHE.has(a)&&ZHE.has(b));
/* What stands between two matching places: one word written as two, a number, a kanji without a known reading. */
function alike(lang,x,y){
 if(x===y)return true;if(lang!=="en"&&(forms(lang,x).includes(y)||forms(lang,y).includes(x)))return true;
 if(lang!=="ja"||HAN.test(x)===HAN.test(y))return false;const [h,k]=HAN.test(x)?[x,y]:[y,x];
 return new RegExp("^"+h.replace(/[一-鿿々]+|[^一-鿿々]/g,c=>HAN.test(c)?read(c):c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"))+"$").test(k);
}
/* How a run of kanji may be read: a known word has its readings; a longer run is taken apart into known words of two or more
   letters, and of what is left only the length can be judged. */
function read(run){
 if(YOMI.has(run))return "(?:"+YOMI.get(run).join("|")+")";
 for(let n=run.length-1;n>1;n--)for(let i=0;i+n<=run.length;i++)if(YOMI.has(run.slice(i,i+n)))return (i?read(run.slice(0,i)):"")+read(run.slice(i,i+n))+(i+n<run.length?read(run.slice(i+n)):"");
 return KANA+"{"+run.length+","+4*run.length+"}";
}
/* Longest common subsequence, then the places in between. */
function match(lang,a,b){
 const n=a.length,m=b.length,w=m+1,L=new Uint16Array((n+1)*w);
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i*w+j]=eq(lang,a[i],b[j])?L[(i+1)*w+j+1]+1:Math.max(L[(i+1)*w+j],L[i*w+j+1]);
 const hit=new Array(n).fill(false),extra=[];let i=0,j=0,x=[],y=[];
 const close=()=>{if(x.length&&y.length&&alike(lang,x.map(k=>a[k]).join(""),y.join("")))for(const k of x)hit[k]=true;else extra.push(...y);x=[];y=[];};
 while(i<n&&j<m){if(eq(lang,a[i],b[j])&&L[i*w+j]===L[(i+1)*w+j+1]+1){close();hit[i]=true;i++;j++;}else if(L[(i+1)*w+j]>=L[i*w+j+1])x.push(i++);else y.push(b[j++]);}
 while(i<n)x.push(i++);while(j<m)y.push(b[j++]);close();
 return {hit,ok:hit.filter(Boolean).length,extra};
}
const plainPinyin=s=>s.normalize("NFD").replace(/u\u0308/g,"v").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]/g,"");
const grade=globalThis.PolyglotGrade=(lang,line,answer)=>{
 const r=compare(lang,line,answer);if(lang!=="ja"||r.pct===100)return r;const q=compare(lang,line,answer,true);return q.pct>r.pct?q:r;
};
function compare(lang,line,answer,loose){
 /* Chinese may also be typed in pinyin without tone marks. */
 if(lang==="zh"&&line.p&&/[a-z]/i.test(answer)&&!/[一-鿿]/.test(answer)){const a=[...plainPinyin(line.p)],b=[...plainPinyin(answer.replace(/ü/g,"v"))],r=match("",a,b),pct=Math.round(100*r.ok/Math.max(a.length,b.length,1));return {pct,pinyin:true,hit:null,extra:[]};}
 const a=units(lang,line.t,loose),b=units(lang,answer,loose),r=match(lang,a.map(x=>x[0]),b.map(x=>x[0])),bad=new Set();let last=-1;
 a.forEach(([,o],i)=>{for(const k of [].concat(o)){last=Math.max(last,k);if(!r.hit[i])bad.add(k);}});
 return {pct:a.length?Math.round(100*r.ok/Math.max(a.length,r.ok+r.extra.length)):0,hit:Array.from({length:last+1},(_,k)=>!bad.has(k)),extra:r.extra};
}
grade.ready=ready;grade.learn=learn;
})();
