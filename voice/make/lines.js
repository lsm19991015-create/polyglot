/* node voice/make/lines.js <out.jsonl> [ja/N5 …]: every text of these books that is read aloud (all books when none is named), with
   its voice; p says which part of the unit: d dialogue, r reading (sentence by sentence, as voice.js divides it), e examples of the
   grammar, w words. id is made from what is said and by whom, so a text that has not changed keeps its sound.
   kana.json (kana.py) = Japanese words that a dictionary would read differently from the book: these are said from their kana. */
const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto'),{voiceOf,sex}=require('./voices.js'),{numbers,figures,phones}=require('./numbers.js'),root=path.join(__dirname,'../..');
globalThis.window=globalThis;globalThis.document={addEventListener(){}};globalThis.localStorage={getItem:()=>null};const want=process.argv.slice(3);
for(const g of fs.readdirSync(root).filter(x=>/^book-(ja|ko|en|zh)-/.test(x)&&x.endsWith('.js')))try{vm.runInThisContext(fs.readFileSync(path.join(root,g),'utf8'));}catch{}
vm.runInThisContext(fs.readFileSync(path.join(root,'voice.js'),'utf8'));const {sentences,plain}=PolyglotVoice,KANA=JSON.parse(fs.readFileSync(path.join(__dirname,'kana.json'),'utf8'));
/* Written for learners, said as usual: words half in kana are misread. */
const SAY={ja:[[/ |　/g,''],[/([月火水木金土日])よう日/g,'$1曜日'],[/([月火水木金土])よう(?=[とにもはの、。])/g,'$1曜'],['1かいです','一階です'],['三かいか四かいのかいぎしつ','三階か四階の会議室'],['一日じゅう','一日中'],[/（.*?）|\(.*?\)/g,'']],
 zh:[[/\s/g,''],[/，读[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/i,'，读医院'],[/（.*?）|\(.*?\)/g,'']],ko:[[/\(.*?\)/g,'']],en:[]};
const ORDER={ja:['N5','N4','N3','N2','N1'],ko:['TOPIK1','TOPIK2','TOPIK3','TOPIK4','TOPIK5','TOPIK6'],en:['A1','A2','B1','B2','C1','C2'],zh:['HSK1','HSK2','HSK3','HSK4','HSK5','HSK6']};
const books=[];for(let i=0;i<6;i++)for(const l of ['ko','ja','en','zh'])if(ORDER[l][i]&&PolyglotBooks[l+'/'+ORDER[l][i]])books.push(l+'/'+ORDER[l][i]);
/* Notices, menus and mails of the readings: signs are not said. */
const NOTE={ko:[[/(\d[^\s~]*)\s*[~～–]\s*(?=\S)/g,'$1에서 '],[/\s*\/\s*/g,', '],[/[■※★☆○☎→·•]/g,' '],[/ㅋ+/g,'크크']],ja:[[/([0-9０-９一二三四五六七八九十時分月日])\s*[〜～]\s*(?=[0-9０-９一二三四五六七八九十午])/g,'$1から'],[/^\s*[・\-●○■★]+\s*/,''],[/[■●○★]/g,''],[/→/g,'、'],[/[―-]{2,}/g,'']],
 en:[[/([.!?])\s*[—–-]\s+/g,'$1 '],[/@/g,' at '],[/(\w)\.(com|org|net|edu)\b/g,'$1 dot $2'],[/#(?=\d)/g,'number '],[/\s*[(（][^)）]*[가-힣][^)）]*[)）]/g,''],[/\s*\|\s*/g,', '],[/[★☆•*]+/g,''],[/_{2,}/g,'blank'],[/^\s*-+\s*/,''],[/\s*[—–]\s*(?=[A-Za-z])/g,', '],[/(\d)\s*[–-]\s*(?=[\d$])/g,'$1 to '],[/[\[\]]/g,''],[/\s*-{2,}\s*/g,' ']],zh:[[/[·•■★]/g,'']]};
const PAREN=[[/^\s*-+\s*/,''],[/\([^)]*\)(?=[가-힣ㄱ-ㅎ])/g,''],[/\s*\(/g,', '],[/\)(?=\s*(?:[:.,!?]|$))/g,''],[/\)/g,',']];
/* Characters with two readings that the book uses as two words: which one is meant can not be heard from the word alone. */
const TWO=new Set(['长','还','过']),NAR={ko:['Sohee','Ryan'],ja:['Ono_Anna','Aiden'],en:['Serena','Aiden'],zh:['Serena','Dylan']};
/* Words and signs that are not said as they are written. */
NOTE.ko.unshift([/TOPIK/g,'토픽'],[/(\w)@(\w+)\.com/g,'$1 골뱅이 $2 닷컴'],[/=(?=[가-힣])/g,', '],[/±\s*/g,'플러스마이너스 ']);SAY.ko.push([/±\s*/g,'플러스마이너스 '],[/·/g,'아래아']);
NOTE.ja.unshift([/「[〜～](?=[^\d])/g,'「なになに']);NOTE.en.unshift([/\s*→\s*/g,' '],[/\s*×\s*/g,' times '],[/(\d)\s*=\s*(?=[A-Z])/g,'$1 means '],[/([.!?])\s*=\s/g,'$1 '],[/\s=\s/g,' equals '],[/#(?=[a-z])/g,''],[/\s+·\s+/g,', '],[/([A-Za-z])_(?=[A-Za-z])/g,'$1 ']);
/* Who speaks in a small dialogue, and the numbers of a list. */
for(const l in NOTE)NOTE[l].unshift([/(^|\s)[AB]\s*[:：]\s*/g,'$1'],[/[①-⑳]/g,''],[/[【】]/g,' ']);
const put=(t,rules)=>rules.reduce((x,[a,b])=>x.replace(a,b),t),out=[];
/* A reading in which someone introduces himself or herself is read by a man or a woman accordingly (names known from the dialogues). */
const CAST={};for(const k of books)for(const u of PolyglotBooks[k].units)for(const l of u.dialogue?.lines||[])(CAST[k.slice(0,2)]??=new Set()).add(l.s);
const SELF={ko:/(?:저는|제 이름은|나는|내 이름은)\s*(?:[가-힣]+\s+){0,3}?([가-힣]{1,6}?)\s*(?:예요|이에요|입니다|라고|이라고)/g,ja:/(?:わたしは|私は|ぼくは|僕は|はじめまして。)\s*(?:[^。、]{0,12}の)?\s*([^\s。、の]{1,8}?)(?:と|です|といいます)/g,en:/(?:[Mm]y name is|I am|I'm|[Tt]his is)\s+([A-Z][\w-]+)/g,zh:/我(?:叫|是)([\u4e00-\u9fff]{2,3})/g};
const MORE={'카를라':'f','김미경':'f','바야르':'m','노바크':'f','リン・メイ':'f','つま':'m'};
const who=(lang,t)=>{for(const m of t.matchAll(SELF[lang])){const n=m[1];if(MORE[n])return MORE[n];if([...CAST[lang]].some(x=>x===n||lang==='en'&&x.split(' ')[0]===n))return sex(lang,n);}return '';};
/* Headings in capitals are spelled out letter by letter: only real abbreviations stay so. (A1 was made without this rule and is right.) */
const ABBR=/^(AMS|BW|CDG|CEO|CFO|COO|FM|HR|ID|I+|IT|JFK|LHR|LLP|MBA|MD|OH|OK|PR|RSVP|SQL|VPN|AM|PM|TV|UK|US|USA|USB|PDF|GPS|ATM|DIY|FAQ|HVAC|PIN)$/;
const lower=t=>t.replace(/\b[A-Z]{2,}(?:'[A-Z]+)?\b/g,m=>ABBR.test(m)||m.length===2&&!/^(AS|AT|BY|CO|IN|OF|ON|TO|RE|OR|IS|NO|WE|MY)$/.test(m)||m==='INV'?m:m[0]+m.slice(1).toLowerCase());
const add=(k,u,lang,p,v,t,f)=>{const n=figures(lang,f(t)),x=phones(lang,t);let say=f(x);if(lang==='en'&&k!=='en/A1')say=lower(say);say=numbers(lang,say).replace(/\s+/g,' ').replace(/^[\s,、，]+/,'').replace(/오오오/g,'오 오 오').replace('주택 삼천가구','주택 삼천 가구').replace('safety 골뱅이 example','세이프티 골뱅이 이그잼플').replace(/^記$/,'き。').replace('月吉日','月きちじつ').trim();if(/[\p{L}\p{N}]/u.test(say))out.push({k,u,lang,p,v,t,say,...(n.length?{n}:{}),id:crypto.createHash('sha1').update(lang+'|'+v+'|'+say).digest('hex').slice(0,12)});};
for(const k of want.length?want:books){const lang=k.slice(0,2),U=PolyglotBooks[k].units;
 for(const u of U){const L=u.dialogue?.lines||[],v=voiceOf(lang,L.map(l=>l.s));for(const l of L)add(k,u.no,lang,'d',v.get(l.s),l.t,x=>put(x,SAY[lang]));}
 for(const u of U){const text=u.reading?.text||'',g=who(lang,text),v=NAR[lang][g?'fm'.indexOf(g):u.no%2];for(const t of new Set(sentences(text)))add(k,u.no,lang,'r',v,t,x=>put(put(x,NOTE[lang]),lang==='ko'?PAREN:SAY[lang]));}
 for(const u of U)for(const t of new Set((u.grammar||[]).flatMap(g=>(g.examples||[]).map(e=>e.t))))add(k,u.no,lang,'e',NAR[lang][(u.no+1)%2],t,x=>put(put(x,NOTE[lang]),SAY[lang]));
 for(const u of U)for(const w of u.vocab||[]){const t=plain(w.w);if(lang==='zh'&&TWO.has(t))continue;add(k,u.no,lang,'w',NAR[lang][0],t,x=>lang==='ja'&&KANA[t+'|'+(w.r||'')]||x.replace(/&/g,' and '));}}
/* Level by level: the dialogues of the four languages first, then the other parts, one book after the other. */
const rank=x=>books.indexOf(x.k),lv=x=>ORDER[x.lang].indexOf(x.k.slice(3));out.sort((a,b)=>lv(a)-lv(b)||(a.p!=='d')-(b.p!=='d')||rank(a)-rank(b));
fs.writeFileSync(process.argv[2],out.map(x=>JSON.stringify(x)).join('\n'));console.log(out.length,'texts',new Set(out.map(x=>x.id)).size,'different',JSON.stringify(out.reduce((n,x)=>(n[x.p]=(n[x.p]||0)+1,n),{})));
