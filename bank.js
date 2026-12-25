"use strict";
/* Practice by question type: the questions of the textbooks and level tests, sorted by type ("TOEIC Part 5", "JLPT ★ order",
   "HSK wrong sentence" …) and given ten or twenty at a time. It has no questions of its own.
     #bank/<lang>[/<level>]                 the types of a level, with the learner's score in each
     #bank/<lang>/<level>/<type>[/wrong]    a round of questions (wrong: only those missed before)
     #bank/<lang>/-/<type>                  the same at the level last used
   Mock tests and level tests join in only after the learner has taken them, so no exam is given away.
   State: state.bank["<lang>/<level>"] = {"12":"0212…"}: one digit per question of a source (a unit, r3, t2, or e4 = level
   test round 4), 0 not seen, 1 missed, 2 right the last time; state.settings.bankN = questions a round.
   state.types["<lang>/<level>"] = {grammar:"1101…"}: the last 20 answers of each type anywhere (units, tests, practice),
   1 right, 0 missed; teachers see from it what a learner misses often (homework.js). */
(()=>{
const B=()=>globalThis.PolyglotBook,LT=()=>globalThis.PolyglotLT,S=t=>'<span>'+esc(t)+'</span>';
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"};
const NT=lang=>lang==="ko"?' translate="no"':"";
const store=()=>state.bank||(state.bank={});

/* ---------- types ---------- */
/* [id, name, what it asks], in the order they are listed. */
const TYPES={
 en:[["p1","Part 1 · 사진 묘사","사진을 가장 잘 묘사한 문장 듣고 고르기"],["p2","Part 2 · 질의응답","질문을 듣고 알맞은 응답 고르기"],["p3","Part 3 · 대화","대화를 듣고 질문에 답하기"],["p4","Part 4 · 담화","안내, 발표, 음성 메시지를 듣고 답하기"],["p5","Part 5 · 단문 빈칸","문장의 빈칸에 들어갈 문법과 어휘"],["p6","Part 6 · 장문 빈칸","글의 빈칸에 들어갈 말과 문장"],["p7","Part 7 · 독해","글을 읽고 질문에 답하기"]],
 ja:[["kread","한자 읽기","한자를 바르게 읽은 것 고르기"],["kwrite","한자 표기","말을 한자로 바르게 쓴 것 고르기"],["vocab","문맥에 맞는 말","빈칸에 들어갈 낱말 고르기"],["syn","비슷한 말","뜻이 가장 가까운 것 고르기"],["usage","낱말의 쓰임","낱말을 바르게 쓴 문장 고르기"],["grammar","문법 형식","빈칸에 들어갈 문형 고르기"],["order","문장 배열 ★","★ 자리에 들어갈 말 고르기"],["cloze","글의 문법","글의 빈칸에 들어갈 말 고르기"],["reading","독해","글을 읽고 질문에 답하기"],["reply","즉시 응답","짧은 말을 듣고 알맞은 대답 고르기"],["listen","청해","대화나 이야기를 듣고 질문에 답하기"]],
 ko:[["vocab","어휘","빈칸에 들어갈 낱말 고르기"],["syn","비슷한 표현","뜻이 가장 비슷한 것 고르기"],["grammar","문법","빈칸에 들어갈 문법 고르기"],["sentence","바른 문장","바르게 쓴 문장 고르기"],["topic","무엇에 대한 글","글이나 광고가 무엇에 대한 것인지 고르기"],["order","문장 순서","문장을 순서에 맞게 배열하기"],["headline","신문 제목","신문 기사 제목의 뜻 고르기"],["gap","글의 빈칸","글의 빈칸에 들어갈 말과 문장의 자리"],["reading","내용 이해","글의 내용과 같은 것 고르기"],["main","중심 생각","주제, 목적, 태도와 심정 고르기"],["reply","이어지는 말","듣고 알맞은 대답 고르기"],["listen","듣기","듣고 질문에 답하기"]],
 zh:[["listen","듣기","듣고 질문에 답하기"],["vocab","어휘 빈칸","빈칸에 들어갈 낱말 고르기"],["grammar","문법","빈칸에 들어갈 문법 고르기"],["order","어순과 문장 배열","순서에 맞게 배열하기"],["usage","바른 문장","낱말이나 문형을 바르게 쓴 문장 고르기"],["wrong","틀린 문장","잘못 쓴 문장(병구) 찾기"],["gap","글의 빈칸","글의 빈칸에 들어갈 구절 고르기"],["reading","독해","글을 읽고 질문에 답하기"],["summary","요약","글을 가장 잘 요약한 것 고르기"]]
};
/* The type of a question. sec: the section's name in a test; ko questions are read with their English instruction. */
function kind(lang,x,sec=""){
 const q=x.q,first=q.split("\n")[0],inText=x.passage!=null;
 if(lang==="en"){const m=/Part ([1-7])/.exec(first);return m?"p"+m[1]:x.script?"p3":x.type==="reading"?"p7":"p5";}
 if(lang==="ja"){
  if(x.script)return /返事|へんじ|こたえますか|言いますか|答えを選んで|答えは ?どれ|대답을 고르/.test(q)?"reply":"listen";
  if(x.type==="order"||/★/.test(q))return "order";
  if(/読み方|よみかた|읽습니까|읽는/.test(first))return "kread";
  if(/書き方|かきかた|한자로/.test(first))return "kwrite";
  if(!inText&&x.type!=="reading"&&/最も近い|おなじ いみ|가까운|뜻이 같은/.test(first))return "syn";
  if(x.type==="usage"||/使い方|つかいかた|사용법|쓰임/.test(first))return "usage";
  if(inText&&(x.type==="grammar"||sec==="문법"))return "cloze";
  if(x.type==="reading"||sec==="독해")return "reading";
  if(x.type==="kanji")return /[一-鿿]/.test(x.options[0])?"kwrite":"kread";
  return x.type==="grammar"||sec==="문법"?"grammar":"vocab";
 }
 if(lang==="zh"){
  if(x.script)return "listen";
  if(x.type==="order"||/순서에|순서를|순서대로 배열|어순|语序|排成句子|배열/.test(first))return "order";
  if(/病句|틀린|잘못 쓴|不对|错误的/.test(first))return "wrong";
  if(/요약/.test(first))return "summary";
  if(!inText&&x.type!=="reading"&&/뜻이 가장 가까운|'의 뜻|’의 뜻/.test(first))return "vocab";
  if(x.type==="usage"&&/（　+）/.test(q))return "grammar";
  if(x.type==="usage"||/바르게 사용|자연스럽게 쓴/.test(first)||sec==="쓰기")return "usage";
  if(/구절|빈칸 \(\d\)/.test(first)||inText&&/빈칸|（　*[)）]|_{3}/.test(first))return "gap";
  if(x.type==="reading"||inText)return "reading";
  return x.type==="grammar"?"grammar":x.type||/빈칸|_{3}|（ *　* *）/.test(q)?"vocab":"reading";
 }
 if(x.script)return /이어지는|대답|best reply/.test(first)?"reply":"listen";
 if(x.type==="order"||/correct order|순서/.test(first))return "order";
 if(/headline|신문/.test(first))return "headline";
 if(!inText&&/What is this about|무엇에 대한/.test(first))return "topic";
 if(/closest in meaning|same meaning|비슷한/.test(first))return "syn";
 if(/main idea|purpose|attitude|feeling|title|about\?|Why was this|중심|목적|태도|심정|주제/.test(first))return "main";
 if(/sentence is|correct sentence|grammatically/.test(first))return "sentence";
 if(/fits best|들어갈 곳/.test(first)||(inText||x.type==="reading")&&/for the blank|for .{1,4} in the text|들어갈/.test(first))return "gap";
 if(x.type==="reading"||inText||/내용과/.test(first))return "reading";
 return x.type==="usage"?"sentence":x.type==="vocab"?"vocab":"grammar";
}
/* A question that asks about the unit's dialogue cannot stand alone; one about its text gets the text. */
const aboutDialogue=x=>!x.script&&/^대화에서|matches the dialogue/.test(x.q);
const aboutText=(lang,x)=>x.type==="reading"||lang==="zh"&&/^본문/.test(x.q);

/* ---------- questions of a level ---------- */
const ltId=(lang,level)=>lang==="ko"?"L"+level.replace("TOPIK",""):level;
/* Rounds of the level's test the learner has finished. */
const taken=(lang,level)=>[...new Set((LT()?.results(lang,ltId(lang,level))||[]).map(r=>r.n))];
const ltTried=new Set();
/* Everything needed is here (null: still loading; the page is drawn again when it arrives). */
function sources(lang,level){
 const bk=B().data(lang,level);if(!bk){B().ensure(lang,level);return null;}
 const id=lang+"/"+ltId(lang,level),rounds=taken(lang,level);let lt=[];
 if(rounds.length){lt=(globalThis.PolyglotLTData||{})[id];
  if(!lt){if(!ltTried.has(id)){ltTried.add(id);const s=document.createElement("script");s.src="lt-"+id.replace("/","-")+".js?v="+((globalThis.PolyglotLTIndex||{})[id]||0);const go=()=>{ltTried.add(id+"!");if(location.hash.startsWith("#bank/"))render(false);};s.onload=go;s.onerror=go;document.head.append(s);}
   if(!ltTried.has(id+"!"))return null;lt=[];}}
 return {bk,raw:(globalThis.PolyglotBooks||{})[lang+"/"+level]||bk,lt,rounds};
}
/* Groups by type. A group is one question, or those that share a text or a recording and stay together:
   {type, text:{title,t,k}|null, items:[{x, src, no}]}. */
const cache=new Map();
function groups(lang,level){
 const s=sources(lang,level);if(!s)return null;
 const mocks=s.bk.tests.filter(t=>state.book?.[lang+"/"+level+"/"+t.no]),sig=[mocks.map(t=>t.no),s.rounds,!!s.lt.length].join("|"),key=lang+"/"+level,old=cache.get(key);
 if(old&&old.sig===sig&&old.bk===s.bk)return old.list;
 const list=[];
 const take=(src,items,texts,sec="")=>{const open=new Map();let last=null;
  for(const {x,raw,no} of items){if(aboutDialogue(raw))continue;
   const type=kind(lang,raw,sec),text=texts(x,raw),sound=x.script?x.script.map(l=>l.t).join("\n"):"";
   const id=text?type+"|"+text.t:sound&&last?.sound===sound&&last.type===type?null:undefined;
   let g=id===null?last:id&&open.get(id);
   if(!g){g={type,text:text||null,sound,items:[]};list.push(g);if(id)open.set(id,g);}
   g.items.push({x,src,no});last=g;}};
 const unit=(u,r,src)=>take(src,u.exercises.map((x,i)=>({x,raw:r.exercises[i]||x,no:i+1})),(x,raw)=>u.reading&&aboutText(lang,raw)?{title:u.reading.title,t:u.reading.text,k:u.reading.k}:null);
 s.bk.units.forEach((u,i)=>unit(u,s.raw.units[i],String(u.no)));
 s.bk.reviews.forEach((r,i)=>unit(r,s.raw.reviews[i],r.no));
 const test=(t,r,src)=>{let no=0;t.sections.forEach((sec,si)=>take(src,sec.exercises.map((x,i)=>({x,raw:r.sections[si].exercises[i],no:++no})),x=>{const p=sec.passages?.[x.passage];return p?{title:"",t:p.text,k:p.k}:null;},sec.name));};
 mocks.forEach(t=>test(t,s.raw.tests.find(r=>r.no===t.no),t.no));
 for(const n of s.rounds)if(s.lt[n-1])test(s.lt[n-1],s.lt[n-1],"e"+n);
 cache.set(key,{sig,bk:s.bk,list});return list;
}

/* ---------- the learner's record ---------- */
const mark=(lang,level,it)=>Number(store()[lang+"/"+level]?.[it.src]?.[it.no-1]||0);
function keep(lang,level,it,ok){
 const m=store()[lang+"/"+level]||(store()[lang+"/"+level]={}),a=[...(m[it.src]||"")];while(a.length<it.no)a.push("0");a[it.no-1]=ok?"2":"1";m[it.src]=a.join("");
}
/* One answered question, for the learner's record by type. raw: the question as written (ko: with its English instruction). */
function note(lang,level,raw,sec,ok){
 if(!TYPES[lang]||!raw)return;const lv=B().available(lang).includes(level)?level:levelFor(lang,"");if(lv)count(lang,lv,kind(lang,raw,sec),ok);
}
function count(lang,level,type,ok){const all=state.types||(state.types={}),t=all[lang+"/"+level]||(all[lang+"/"+level]={});t[type]=((t[type]||"")+(ok?1:0)).slice(-20);}
/* The types a learner often misses: [{lang, level, type, n, ok}] under 70% of at least five answers, weakest first. */
function weakTypes(types){
 const out=[];for(const [key,t] of Object.entries(types||{})){const [lang,level]=key.split("/");for(const [type,a] of Object.entries(t)){const n=a.length,ok=[...a].filter(c=>c==="1").length;if(n>=5&&ok/n<.7&&nameOf(lang,type))out.push({lang,level,type,n,ok});}}
 return out.sort((a,b)=>a.ok/a.n-b.ok/b.n);
}
function tally(lang,level,list){const o={};for(const g of list){const t=o[g.type]||(o[g.type]={n:0,seen:0,right:0,wrong:0});for(const it of g.items){t.n++;const v=mark(lang,level,it);if(v)t.seen++;if(v===2)t.right++;if(v===1)t.wrong++;}}return o;}
const pct=t=>t.seen?Math.round(100*t.right/t.seen):null;
const size=()=>state.settings.bankN===20?20:10;

/* ---------- a round ---------- */
/* Kept in memory, so leaving the page and coming back finds it as it was. */
const runs=new Map();
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
/* A little of everything, about twelve questions in the order of the exam: one group of each type in turn, those not yet answered right first. */
function mixed(lang,list,of){
 const by=TYPES[lang].map(([t])=>{const p=shuffle(list.filter(g=>g.type===t&&g.items.length<5));return [...p.filter(g=>of(g).some(v=>v<2)),...p.filter(g=>!of(g).some(v=>v<2))];}),out=new Set();let c=0;
 for(let turn=0;turn<6&&c<12;turn++)for(const i of shuffle(by.map((_,i)=>i))){const g=by[i][turn];if(!g||c>=12||c&&c+g.items.length>14)continue;out.add(g);c+=g.items.length;}
 return by.flat().filter(g=>out.has(g));
}
/* Questions not seen or missed come first, in random order; those answered right fill up the rest. */
function pick(lang,level,list,type,wrong){
 const of=g=>g.items.map(it=>mark(lang,level,it));
 if(type==="mix")return mixed(lang,list,of);const n=size();
 let pool=shuffle(list.filter(g=>g.type===type&&(!wrong||of(g).includes(1))));
 if(!wrong)pool=[...pool.filter(g=>of(g).some(v=>v<2)),...pool.filter(g=>!of(g).some(v=>v<2))];
 const out=[];let c=0;for(const g of pool){if(c>=n)break;if(c&&c+g.items.length>n+2)continue;out.push(g);c+=g.items.length;}
 return out;
}

/* ---------- pages ---------- */
const nameOf=(lang,type)=>type==="mix"?"10분 모의고사":TYPES[lang].find(t=>t[0]===type)?.[1]||"";
const levelName=(lang,l)=>(lang==="ko"?"TOPIK ":lang==="en"?"TOEIC ":lang==="ja"?"JLPT ":"")+B().label(lang,l);
const isOpen=(lang,l)=>!globalThis.PolyglotLock||PolyglotLock.free(lang,B().levels(lang).indexOf(l));
function levelFor(lang,level){
 const all=B().available(lang);if(all.includes(level))return level;
 for(const l of [state.settings.toolLevel?.[lang],state.bookLast?.[lang]?.l])if(all.includes(l)&&isOpen(lang,l))return l;
 return all.filter(l=>isOpen(lang,l)).at(-1)||all[0];
}
const wait='<section class="panel"><p class="empty-small">문제를 불러오는 중입니다…</p></section>';
function home(lang,level){
 const tabs='<div class="tabbar tl-tabs" role="navigation" aria-label="레벨">'+B().available(lang).map(l=>'<a href="#bank/'+lang+'/'+l+'" class="'+(l===level?"on":"")+'"'+(l===level?' aria-current="page"':'')+'>'+(isOpen(lang,l)?"":PolyglotLock.icon)+esc(B().label(lang,l))+'</a>').join("")+'</div>';
 const list=groups(lang,level),head=pageHead(LMETA[lang].name+" 유형별 문제","약한 유형만 골라 짧게 풉니다. 아직 풀지 않은 문제와 틀린 문제가 먼저 나옵니다.");
 if(!list)return '<div class="tl">'+head+tabs+wait+'</div>';
 const T=tally(lang,level,list),rows=TYPES[lang].filter(([id])=>T[id]?.n>=10),low=rows.filter(([id])=>T[id].seen>=5&&pct(T[id])<70).sort((a,b)=>pct(T[a[0]])-pct(T[b[0]]))[0]?.[0];
 return '<div class="tl">'+head+tabs+'<div class="bank-size" role="group" aria-label="한 번에 풀 문제 수"><span>한 번에</span>'+[10,20].map(n=>'<button type="button" class="btn'+(n===size()?' on':'')+'" data-bank-size="'+n+'" aria-pressed="'+(n===size())+'">'+n+'문제</button>').join("")+'</div>'+
 '<section class="panel list-panel tl-units">'+rows.map(([id,name,note])=>{const t=T[id],p=pct(t);
  return '<div class="lesson-row bank-row"><a class="grow" href="#bank/'+lang+'/'+level+'/'+id+'" data-bank-new="'+lang+'/'+level+'/'+id+'"><b>'+S(name)+(id===low?' <em class="tag bank-low">약한 유형</em>':'')+'</b><small>'+S(note)+'</small><small>'+S("전체 "+t.n+"문제")+(t.seen?' · '+S("푼 문제 "+t.seen+"개"):'')+'</small></a>'+
   (t.wrong?'<a class="btn" href="#bank/'+lang+'/'+level+'/'+id+'/wrong" data-bank-new="'+lang+'/'+level+'/'+id+'/wrong">'+S("틀린 문제 "+t.wrong+"개")+'</a>':'')+(p!=null?'<em class="tl-pct" title="정답률">'+p+'%</em>':'')+ic("chev",16)+'</div>';}).join("")+'</section>'+
 '<p class="muted lt-note">교재의 연습 문제와 복습 문제에서 나옵니다. 모의고사와 레벨 테스트의 문제는 그 시험을 본 뒤에 더해집니다.</p></div>';
}
const glossAttr=lang=>lang==="ko"?' lang="'+({zh:"zh-CN"}[B().glossLang()]||B().glossLang())+'"':'';
const explainOf=(lang,x)=>lang==="ko"?x["explain_"+B().glossLang()]||x.explain||"":x.explain||"";
function question(lang,level,g,it,no,run){
 const x=it.x,a=run.a[no-1],done=a!=null,ok=a===x.answer,L=ATTR[lang],all=g.items.every((_,i)=>run.a[no-1-g.items.indexOf(it)+i]!=null);
 const why=done&&!ok?globalThis.PolyglotWhy?.about((it.src[0]==="e"?"lt/"+lang+"/"+ltId(lang,level):lang+"/"+level),x,explainOf(lang,x),a):null;
 /* A recording shared by several questions is shown in writing once all of them are answered. */
 const first=it===g.items[0],last=it===g.items.at(-1);
 const listen=g.sound&&first?'<div class="bk-listen"><button type="button" class="round bk-say" data-bank-say="'+(no-1)+'" aria-label="듣기" title="듣기">'+ic("volume",15)+'</button><span class="micro">'+(g.items.length>1?S(g.items.length+"문제가 이어지는 듣기입니다"):S("버튼을 눌러 들으세요"))+'</span></div>':'';
 const script=g.sound&&last&&all?'<div class="bk-script" lang="'+L+'"'+NT(lang)+'>'+x.script.map(l=>'<p>'+(l.s?'<b>'+esc(l.s)+'</b> ':'')+esc(l.t)+'</p>').join("")+(x.k?'<p class="bk-k" lang="ko">'+esc(x.k)+'</p>':'')+'</div>':'';
 return '<li class="bk-q'+(done?(ok?" good":" bad"):"")+'" value="'+no+'" data-no-furi>'+listen+''+(globalThis.PolyglotPic?.asked||((l,x,f)=>f(x.q)))(lang,x,t=>'<p class="bk-qtext" lang="'+L+'"'+NT(lang)+'>'+esc(t)+'</p>')+'<div class="bk-options'+(globalThis.PolyglotPic?.box(lang,x)||"")+'"'+NT(lang)+'>'+
  x.options.map((o,j)=>'<button type="button" class="bk-opt'+(done&&j===x.answer?" right":"")+(done&&j===a&&!ok?" wrong":"")+'" data-bank-pick="'+(no-1)+'" data-bank-opt="'+j+'"'+(done?" disabled":"")+'><span class="bk-n">'+(j+1)+'</span>'+(globalThis.PolyglotPic?.option(lang,x,o)||"")+'<span lang="'+L+'">'+esc(o)+'</span></button>').join("")+'</div>'+
  (done?'<p class="bk-explain"><b>'+(ok?"정답입니다.":"정답은 "+(x.answer+1)+"번입니다.")+'</b> <span'+glossAttr(lang)+'>'+esc(why?why.main:explainOf(lang,x))+'</span>'+(why?PolyglotWhy.box(x.options[a],a,why,glossAttr(lang)):'')+'</p>'+(globalThis.PolyglotReport?.button({...x,explain:explainOf(lang,x)},a)||''):'')+script+'</li>';
}
function round(lang,level,type,wrong){
 const key=[lang,level,type,...(wrong?["wrong"]:[])].join("/"),title=levelName(lang,level)+" · "+nameOf(lang,type);
 const list=groups(lang,level);if(!list)return pageHead(title,"")+wait;
 const bk=cache.get(lang+"/"+level).bk;let run=runs.get(key);
 /* The book is another object after the explanation language changes: the same questions are taken from it. */
 if(run&&run.bk!==bk){const at=new Map();for(const g of list)for(const it of g.items)at.set(g.type+"|"+it.src+"#"+it.no,g);run.gs=run.gs.map(g=>at.get(g.type+"|"+g.items[0].src+"#"+g.items[0].no)||g);run.bk=bk;}
 if(!run){run={gs:pick(lang,level,list,type,wrong),a:[],bk};runs.set(key,run);}
 const items=run.gs.flatMap(g=>g.items);
 if(!items.length)return pageHead(title,"")+'<section class="empty-panel"><span>'+ic("check",34)+'</span><h2>'+(wrong?"다시 풀 틀린 문제가 없습니다":"이 유형의 문제가 없습니다")+'</h2><a class="btn" href="#bank/'+lang+'/'+level+'">유형 목록</a></section>';
 const count=run.a.filter(v=>v!=null).length,right=items.filter((it,i)=>run.a[i]===it.x.answer).length,end=count===items.length;
 let no=0;
 const body=run.gs.map(g=>{const from=no,done=g.items.every((_,i)=>run.a[from+i]!=null);
  return (g.text?'<li class="bk-passage-box bank-text"'+NT(lang)+'>'+(g.text.title?'<h3 class="bk-rtitle" lang="'+ATTR[lang]+'">'+esc(g.text.title)+'</h3>':'')+'<div class="bk-passage">'+g.text.t.split(/\n+/).map(p=>'<p lang="'+ATTR[lang]+'">'+esc(p)+'</p>').join("")+'</div>'+
   (done&&g.text.k?'<details class="bk-trans"><summary>해석 보기</summary>'+g.text.k.split(/\n+/).map(p=>'<p'+glossAttr(lang)+' translate="yes">'+esc(p)+'</p>').join("")+'</details>':'')+'</li>':'')+g.items.map(it=>question(lang,level,g,it,++no,run)).join("");}).join("");
 return pageHead(title,wrong?"전에 틀린 문제만 다시 풉니다.":type==="mix"?"듣기, 문법, 단어, 읽기를 섞어 짧게 풉니다.":TYPES[lang].find(t=>t[0]===type)[2])+""+
  '<section class="panel bk-sec bk-quiz"><div class="bk-sec-head"><h2>'+ic("pen",18)+S(wrong?"틀린 문제":"문제")+'</h2><span class="bk-score">'+(end?right+' / '+items.length+'점':count+' / '+items.length+' 풀이')+'</span></div><ol class="bk-qs">'+body+'</ol>'+
  (end?'<div class="bk-result"><b>'+items.length+'문제 중 '+right+'개를 맞혔습니다.</b><span class="bank-end"><a class="btn" href="#bank/'+lang+'/'+level+'">유형 목록</a><button type="button" class="btn primary" data-bank-next="'+attr(key)+'">'+S(wrong?"남은 틀린 문제 풀기":"다음 문제 풀기")+ic("arrow",15)+'</button></span></div>':'')+'</section>';
}
function page(lang,level,type,sub){
 if(!TYPES[lang]||!B())return pageHead("유형별 문제","");
 const lv=levelFor(lang,level),lock=viewer?.role==="member"&&globalThis.PolyglotLock&&!PolyglotLock.given()?PolyglotLock.check("book/"+lang+"/"+lv):null;
 if(lock)return lock;
 const m=state.settings.toolLevel||(state.settings.toolLevel={});if(m[lang]!==lv){m[lang]=lv;persist();}
 return type==="mix"||type&&TYPES[lang].some(t=>t[0]===type)?round(lang,lv,type,sub==="wrong"):home(lang,lv);
}

/* ---------- weak types of a test just taken ---------- */
/* sections with their answers a(si,qi); level "" when the test covers several. Up to three types under 70%, weakest first. */
function weak(lang,level,sections,a,raw=sections){
 if(!TYPES[lang])return "";const T={};
 sections.forEach((s,si)=>s.exercises.forEach((x,qi)=>{const k=kind(lang,raw[si]?.exercises[qi]||x,s.name),t=T[k]||(T[k]={n:0,ok:0});t.n++;if(a(si,qi)===x.answer)t.ok++;}));
 const list=Object.entries(T).filter(([,t])=>t.n>=3&&t.ok/t.n<.7).sort((x,y)=>x[1].ok/x[1].n-y[1].ok/y[1].n).slice(0,3);
 return list.length?'<div class="bank-weak"><b>약한 유형</b>'+list.map(([k,t])=>'<a class="btn" href="#bank/'+lang+'/'+(level||"-")+'/'+k+'">'+S(nameOf(lang,k))+' <em>'+t.ok+' / '+t.n+'</em></a>').join("")+'</div>':"";
}
/* The way in from the level test page. */
const entry=lang=>TYPES[lang]&&B()?.available(lang).length?'<section class="panel lt-panel"><h2>유형별 연습</h2><div class="lv-list"><a class="lv-row" href="#bank/'+lang+'"><span class="lv-row-icon">'+ic("list",18)+'</span><span class="grow"><b>유형별 문제</b><small>약한 유형만 골라 10문제씩 풉니다.</small></span>'+ic("chev",15)+'</a><a class="lv-row" href="#bank/'+lang+'/-/mix"><span class="lv-row-icon">'+ic("clock",18)+'</span><span class="grow"><b>10분 모의고사</b><small>듣기, 문법, 단어, 읽기를 섞은 짧은 시험입니다.</small></span>'+ic("chev",15)+'</a>'+(globalThis.PolyglotMore?.has("note",lang)?'<a class="lv-row" href="#note/'+lang+'"><span class="lv-row-icon">'+ic("book",18)+'</span><span class="grow"><b>시험 직전 요약 노트</b><small>핵심 문형, 함정, 시간 배분을 인쇄용으로 모았습니다.</small></span>'+ic("chev",15)+'</a>':'')+'</div></section>':"";

/* ---------- actions ---------- */
function current(){const [p,lang,level,type,sub]=location.hash.slice(1).split("/");if(p!=="bank")return null;const lv=levelFor(lang,level),key=[lang,lv,type,...(sub==="wrong"?["wrong"]:[])].join("/");return {lang,level:lv,key,run:runs.get(key)};}
document.addEventListener("click",e=>{
 const hit=k=>e.target.closest?.("[data-bank-"+k+"]"),p=hit("pick"),say=hit("say"),n=hit("size"),fresh=hit("new"),next=hit("next");
 if(n){state.settings.bankN=Number(n.dataset.bankSize);persist();render(false);return;}
 /* A finished round is not shown again when its type is opened from the list. */
 if(fresh){const r=runs.get(fresh.dataset.bankNew);if(r&&r.gs.flatMap(g=>g.items).length===r.a.filter(v=>v!=null).length)runs.delete(fresh.dataset.bankNew);return;}
 if(next){runs.delete(next.dataset.bankNext);stopSpeech();render(false);window.scrollTo(0,0);return;}
 if(!p&&!say)return;const c=current();if(!c?.run)return;
 const flat=c.run.gs.flatMap(g=>g.items.map(it=>({g,it})));
 if(say){const x=flat[Number(say.dataset.bankSay)]?.it.x;if(x)LT().say(c.lang,x.script);return;}
 const i=Number(p.dataset.bankPick),{g,it}=flat[i]||{};if(!it||c.run.a[i]!=null)return;
 const j=Number(p.dataset.bankOpt),ok=j===it.x.answer,lt=it.src[0]==="e";c.run.a[i]=j;keep(c.lang,c.level,it,ok);count(c.lang,c.level,g.type,ok);
 if(!ok)globalThis.PolyglotWrong?.add(c.lang,lt?"lt/"+c.lang+"/"+ltId(c.lang,c.level)+"/r"+it.src.slice(1):"book/"+c.lang+"/"+c.level+"/"+it.src,it.no,it.x,g.text?.t||"",j);
 if(flat.every((_,k)=>c.run.a[k]!=null)){const key="bank/"+c.lang+"/"+c.level+"/"+c.key.split("/")[2],s=Math.round(100*flat.filter(({it},k)=>c.run.a[k]===it.x.answer).length/flat.length);(state.drill||(state.drill={}))[key]={s,d:todayKey()};activity();}else persist();
 render(false);
});
globalThis.PolyglotBank={page,entry,weak,note,weakTypes,nameOf,kind,groups,TYPES};
})();
