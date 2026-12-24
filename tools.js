"use strict";
/* Study tools built on the textbooks (no content of their own):
     #dictation/<lang>[/<level>[/<unit>]]  hear a sentence of the unit's dialogue or examples and type it
     #speaking/<lang>[/<level>[/<unit>]]   hear a sentence, say it, and see which parts speech recognition heard
     #grammar/<lang>[/<level>|/compare[/<id>]]  every grammar point of the books, with search and side-by-side comparison
     #words/<lang>[/<level>[/<unit>|/all[/<mode>]]]  word lists of the books: cards, meaning quiz, listening quiz, test
   Levels locked for a learner (lock.js) stay locked here.
   State: state.drill["<tool>/<lang>/<level>/<unit>"] = {s: percent, n: questions, d: "YYYY-MM-DD"} (best result);
          state.vocab["<lang>/<level>/<unit>"] = one digit per word of the unit, 0 (new) to 3 (known). */
(()=>{
const LANG={ja:{attr:"ja",voice:"ja-JP"},ko:{attr:"ko",voice:"ko-KR"},en:{attr:"en",voice:"en-US"},zh:{attr:"zh-CN",voice:"zh-CN"}};
const TOOLS={dictation:["받아쓰기","문장을 듣고 그대로 받아 적습니다. 교재의 대화와 예문을 사용합니다.","pen"],
 speaking:["말하기 연습","문장을 듣고 따라 말하면, 알아들은 부분을 표시해 줍니다.","mic"],
 grammar:["문법 사전","교재에 나온 문법을 급수별로 모았습니다. 찾아보고 비교해 보세요.","search"],
 words:["교재 단어 시험","교재 단어를 카드로 익히고, 뜻 고르기와 듣고 고르기로 확인합니다.","list"]};
const B=()=>globalThis.PolyglotBook,S=t=>'<span>'+esc(t)+'</span>';
const drill=()=>state.drill||(state.drill={}),vocab=()=>state.vocab||(state.vocab={});
const levelIndex=(lang,l)=>B().levels(lang).indexOf(l);
const isOpen=(lang,l)=>!globalThis.PolyglotLock||PolyglotLock.free(lang,levelIndex(lang,l));
const label=(lang,l)=>(lang==="ko"?"TOPIK ":lang==="en"?"TOEIC ":lang==="ja"?"JLPT ":"")+B().label(lang,l);
const say=(lang,text,rate)=>B().say(lang,text,rate);
const sayBtn=(lang,text,cls="round",body=ic("volume",16))=>'<button type="button" class="'+cls+'" data-tl-say="'+attr(text)+'" data-tl-lang="'+lang+'" aria-label="듣기" title="듣기">'+body+'</button>';
const T=(lang,t,cls="")=>'<span lang="'+LANG[lang].attr+'" translate="no"'+(cls?' class="'+cls+'"':'')+'>'+esc(t)+'</span>';
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
/* The level to show: the one in the address, else the one last used here, else that of the book in use. */
function pickLevel(tool,lang,level){
 const all=B().available(lang);if(all.includes(level))return level;
 const last=state.settings.toolLevel?.[lang];if(all.includes(last)&&isOpen(lang,last))return last;
 const cur=state.bookLast?.[lang]?.l;if(all.includes(cur)&&isOpen(lang,cur))return cur;
 return all.filter(l=>isOpen(lang,l)).at(-1)||all[0];
}
function keepLevel(lang,level){const m=state.settings.toolLevel||(state.settings.toolLevel={});if(m[lang]!==level){m[lang]=level;persist();}}
const levelTabs=(tool,lang,cur)=>'<div class="tabbar tl-tabs" role="navigation" aria-label="레벨">'+B().available(lang).map(l=>'<a href="#'+tool+'/'+lang+'/'+l+'" class="'+(l===cur?"on":"")+'"'+(l===cur?' aria-current="page"':'')+'>'+(isOpen(lang,l)?"":PolyglotLock.icon)+esc(B().label(lang,l))+'</a>').join("")+'</div>';
const lockedBox=(lang,l)=>'<section class="panel empty-panel"><h2>'+S(label(lang,l))+' '+S("레벨은 아직 잠겨 있습니다")+'</h2><p>지금 레벨을 마치거나 레벨 테스트에 합격하면 열립니다.</p><a class="btn" href="#book/'+lang+'">교재 보기</a></section>';
const head=(tool,lang,back)=>(back?'<nav class="bk-crumbs"><a href="#'+tool+'/'+lang+'/'+back[0]+'">'+S(TOOLS[tool][0])+'</a><span>›</span><a href="#'+tool+'/'+lang+'/'+back[0]+'">'+S(label(lang,back[0]))+'</a></nav>':'')+pageHead(back?back[1]:LMETA[lang].name+" "+TOOLS[tool][0],back?back[2]||"":TOOLS[tool][1]);
/* The book of a level, or null while it loads (the page renders again when it arrives). */
const book=(lang,level)=>B().data(lang,level)||(B().ensure(lang,level),null);
const loading='<section class="panel"><p class="empty-small">교재를 불러오는 중입니다…</p></section>';
function best(key,pct,n){const d=drill()[key];if(!d||pct>=d.s)drill()[key]={s:pct,n,d:todayKey()};else d.d=todayKey();activity();}

/* ---------- unit list shared by dictation, speaking and words ---------- */
function unitList(tool,lang,level,bk,sub){
 const row=u=>{const r=drill()[tool+"/"+lang+"/"+level+"/"+u.no];
  return '<a class="lesson-row" href="#'+tool+'/'+lang+'/'+level+'/'+u.no+'"><span class="row-num'+(r?" finished":"")+'">'+(r?ic("check",16):u.no)+'</span><span class="grow"><b>'+S(u.no+"과")+' · '+S(u.title)+'</b><small>'+sub(u)+'</small></span>'+(r?'<em class="tl-pct">'+r.s+'%</em>':'')+ic("chev",16)+'</a>';};
 /* The unit last studied in the textbook comes first: in a list of fifty it is the one looked for. */
 const last=state.bookLast?.[lang],now=last?.l===level&&bk.units.find(u=>String(u.no)===String(last.no));
 return (now?'<section class="panel list-panel tl-units tl-now"><h2 class="micro">'+S("지금 배우는 단원")+'</h2>'+row(now)+'</section>':'')+'<section class="panel list-panel tl-units">'+bk.units.map(row).join("")+'</section>';
}

/* ---------- comparing what was typed or said with the sentence ---------- */
const PUNCT=/[\s\p{P}\p{S}]/gu;
const units=(lang,t)=>{t=t.normalize("NFKC");return lang==="en"?(t.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu)||[]).map(w=>w.toLowerCase().replace(/’/g,"'")):[...t.toLowerCase().replace(PUNCT,"")];};
/* Longest common subsequence: which units of the sentence were matched. */
function match(a,b){
 const n=a.length,m=b.length,w=m+1,L=new Uint16Array((n+1)*w);
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i*w+j]=a[i]===b[j]?L[(i+1)*w+j+1]+1:Math.max(L[(i+1)*w+j],L[i*w+j+1]);
 const hit=new Array(n).fill(false),extra=[];let i=0,j=0;
 while(i<n&&j<m){if(a[i]===b[j]){hit[i]=true;i++;j++;}else if(L[(i+1)*w+j]>=L[i*w+j+1])i++;else extra.push(b[j++]);}
 while(j<m)extra.push(b[j++]);
 return {hit,ok:hit.filter(Boolean).length,extra};
}
const plainPinyin=s=>s.normalize("NFD").replace(/u\u0308/g,"v").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z]/g,"");
/* Score of an answer, 0–100. Chinese may also be typed in pinyin without tone marks. */
function grade(lang,line,answer){
 if(lang==="zh"&&line.p&&/[a-z]/i.test(answer)&&!/[一-鿿]/.test(answer)){const a=[...plainPinyin(line.p)],b=[...plainPinyin(answer.replace(/ü/g,"v"))],r=match(a,b),pct=Math.round(100*r.ok/Math.max(a.length,b.length,1));return {pct,pinyin:true,hit:null,extra:[]};}
 const a=units(lang,line.t),b=units(lang,answer),r=match(a,b);
 return {pct:a.length?Math.round(100*r.ok/Math.max(a.length,b.length)):0,hit:r.hit,extra:r.extra};
}
/* The sentence with the parts that were missed marked. */
function marked(lang,line,r){
 if(!r.hit)return T(lang,line.t,"tl-line");
 let k=0;const src=line.t.normalize("NFKC");
 const parts=lang==="en"?src.split(/([\p{L}\p{N}]+(?:['’][\p{L}]+)*)/u):[...src];
 const isUnit=x=>lang==="en"?/^[\p{L}\p{N}]/u.test(x):x.replace(PUNCT,"")!=="";
 return '<span lang="'+LANG[lang].attr+'" translate="no" class="tl-line" data-no-furi>'+parts.map(x=>{if(!x)return "";if(!isUnit(x))return esc(x);const ok=r.hit[k++];return ok?'<i class="tl-ok">'+esc(x)+'</i>':'<i class="tl-miss">'+esc(x)+'</i>';}).join("")+'</span>';
}

/* ---------- dictation and speaking ---------- */
let run=null;/* {key,tool,lang,level,unit,list,i,res:[{pct,text}],now} */
const Rec=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
let rec=null,recorder=null,clip="";
function sentences(u,tool){
 const max=tool==="speaking"?46:60,min=2;
 const d=u.dialogue.lines.map(l=>({t:l.t,k:l.k,p:l.p||"",from:"대화"})),g=u.grammar.flatMap(x=>x.examples.slice(0,2).map(e=>({t:e.t,k:e.k,p:e.p||"",from:"예문"})));
 const seen=new Set();return [...d,...g].filter(x=>{const n=[...x.t].length;if(seen.has(x.t)||n<min||n>max*(LANGLEN[u.lang]||1))return false;seen.add(x.t);return true;});
}
const LANGLEN={en:2.4,ko:1.4};
function startRun(tool,lang,level,u,only){
 const key=tool+"/"+lang+"/"+level+"/"+u.no;
 run={key,tool,lang,level,unit:u.no,title:u.title,list:only||sentences({...u,lang},tool),i:0,res:[],now:null,part:!!only};
}
function sentencePage(tool,lang,level,unit){
 const lv=pickLevel(tool,lang,level);
 if(!isOpen(lang,lv))return head(tool,lang)+levelTabs(tool,lang,lv)+lockedBox(lang,lv);
 keepLevel(lang,lv);const bk=book(lang,lv);
 if(!bk)return head(tool,lang)+levelTabs(tool,lang,lv)+loading;
 const u=/^\d+$/.test(unit||"")&&bk.units.find(x=>x.no===Number(unit));
 if(!u)return head(tool,lang)+levelTabs(tool,lang,lv)+(tool==="speaking"?micNote():"")+unitList(tool,lang,lv,bk,x=>S("문장 "+sentences({...x,lang},tool).length+"개"));
 const key=tool+"/"+lang+"/"+lv+"/"+u.no;if(!run||run.key!==key)startRun(tool,lang,lv,u);
 return head(tool,lang,[lv,u.no+"과 · "+u.title,tool==="dictation"?"듣고 들리는 대로 적어 보세요. 띄어쓰기와 문장 부호는 채점하지 않습니다.":"먼저 듣고, 마이크 버튼을 누른 뒤 따라 말해 보세요."])+(run.i>=run.list.length?summary():step());
}
const micNote=()=>'<p class="muted tl-note">'+(Rec?S("음성 인식은 브라우저의 기능을 사용하며, 말한 음성이 브라우저 회사의 서버로 전송될 수 있습니다."):S("이 브라우저는 음성 인식을 지원하지 않습니다. 대신 내 목소리를 녹음해 원래 문장과 비교해 들을 수 있습니다. 음성 인식은 Chrome, Edge, Safari에서 됩니다."))+'</p>';
function step(){
 const r=run,line=r.list[r.i],now=r.now,dict=r.tool==="dictation";
 const bar='<div class="tl-bar"><div class="bar"><i style="width:'+Math.round(100*r.i/r.list.length)+'%"></i></div><small>'+(r.i+1)+' / '+r.list.length+'</small></div>';
 const listen='<div class="tl-listen">'+sayBtn(r.lang,line.t,"btn primary",ic("volume",18)+'<span>듣기</span>')+'<button type="button" class="btn" data-tl-slow="'+attr(line.t)+'" data-tl-lang="'+r.lang+'">'+S("천천히 듣기")+'</button></div>';
 let body;
 if(dict)body=now?'':'<label class="tl-field"><span class="micro">들은 문장</span><textarea id="tl-input" rows="2" lang="'+LANG[r.lang].attr+'" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+attr(T8(r.lang==="zh"?"한자 또는 성조 없는 병음으로 입력하세요":"들은 문장을 입력하세요"))+'"></textarea></label><div class="group"><button type="button" class="btn primary" data-tl="check">확인</button><button type="button" class="btn" data-tl="giveup">모르겠어요</button></div>';
 else body='<p class="tl-target">'+(now?marked(r.lang,line,now):T(r.lang,line.t,"tl-line"))+'</p>'+(line.p?'<p class="tl-pron" lang="und-Latn" translate="no">'+esc(line.p)+'</p>':'')+
  '<p class="tl-tr">'+esc(line.k||"")+'</p><div class="group">'+(Rec?'<button type="button" class="btn primary tl-mic" data-tl="mic">'+MIC+'<span>'+(now?"다시 말하기":"말하기")+'</span></button>':'<button type="button" class="btn primary tl-mic" data-tl="record">'+MIC+'<span>'+(clip?"다시 녹음":"녹음하기")+'</span></button>'+(clip?'<audio controls src="'+clip+'"></audio>':''))+(now||(!Rec&&clip)?'':'<button type="button" class="btn" data-tl="skip">건너뛰기</button>')+'</div>';
 const verdict=!now?'':'<div class="tl-result '+(now.pct>=80?"good":now.pct>=50?"mid":"bad")+'"><b>'+now.pct+'%</b> '+S(now.pct>=95?"정확합니다.":now.pct>=80?"거의 맞았습니다.":now.pct>=50?"절반 이상 맞았습니다.":"다시 들어 보세요.")+
  (dict?'<p>'+marked(r.lang,line,now)+'</p>'+(line.p?'<p class="tl-pron" lang="und-Latn" translate="no">'+esc(line.p)+'</p>':'')+'<p class="tl-tr">'+esc(line.k||"")+'</p>':'')+
  '<p class="muted">'+S(dict?"내가 쓴 문장":"알아들은 말")+': '+(now.text?T(r.lang,now.text):'-')+'</p></div>';
 const next=now||(!dict&&!Rec&&clip)?'<div class="group tl-next">'+(dict&&now.pct<100&&(r.lang==="ja"||r.lang==="zh")&&now.text?'<button type="button" class="btn" data-tl="right">'+S("표기만 다르고 맞게 썼어요")+'</button>':'')+bookmarkFor(line)+'<button type="button" class="btn primary" data-tl="next">'+S(r.i+1<r.list.length?"다음 문장":"결과 보기")+ic("arrow",15)+'</button></div>':'';
 return '<section class="panel tl-card" data-no-furi>'+bar+'<span class="tag">'+S(line.from)+'</span>'+listen+body+verdict+next+'</section>'+(dict?'':micNote());
}
const MIC='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
function bookmarkFor(line){const on=!!state.cards[wordKeyOf(line.t,run.lang)];return '<button type="button" class="btn" data-tl="save" aria-pressed="'+on+'">'+ic("bookmark",15)+S(on?"복습 노트에 저장됨":"복습 노트에 저장")+'</button>';}
function summary(){
 const r=run,n=r.res.length,avg=n?Math.round(r.res.reduce((a,x)=>a+x.pct,0)/n):0,low=r.list.filter((_,i)=>(r.res[i]?.pct??0)<80);
 return '<section class="panel tl-card tl-done"><h2>'+S(TOOLS[r.tool][0]+" 결과")+'</h2>'+(r.tool==="speaking"&&!Rec?'<p>'+S("문장 "+r.res.filter(x=>x?.pct).length+"개를 연습했습니다.")+'</p>':'<p class="tl-score"><b>'+avg+'%</b></p><p>'+S("문장 "+r.list.length+"개 가운데 "+(r.list.length-low.length)+"개를 80% 이상 맞혔습니다.")+'</p>')+
  '<ol class="tl-list">'+r.list.map((x,i)=>'<li><div class="grow">'+T(r.lang,x.t)+'<small>'+esc(x.k||"")+'</small></div>'+(r.tool==="speaking"&&!Rec?'':'<em class="'+((r.res[i]?.pct??0)>=80?"good":"bad")+'">'+(r.res[i]?.pct??0)+'%</em>')+sayBtn(r.lang,x.t)+'</li>').join("")+'</ol>'+
  '<div class="group">'+(low.length&&low.length<r.list.length&&!(r.tool==="speaking"&&!Rec)?'<button type="button" class="btn primary" data-tl="retry">'+S("틀린 문장 "+low.length+"개 다시 하기")+'</button>':'')+'<button type="button" class="btn" data-tl="again">처음부터 다시</button><a class="btn" href="#book/'+r.lang+'/'+r.level+'/'+r.unit+'">교재에서 보기</a></div></section>';
}
function settle(answer,force){
 const line=run.list[run.i];run.now=force!=null?{pct:force,hit:force===100?units(run.lang,line.t).map(()=>true):null,extra:[],text:answer}:{...grade(run.lang,line,answer),text:answer};
 render(false);setTimeout(()=>document.querySelector('[data-tl="next"]')?.focus(),0);
}
function next(){
 /* Without speech recognition a recorded sentence counts, a skipped one does not. */
 const said=!!clip;stopRec();if(clip){URL.revokeObjectURL(clip);clip="";}
 run.res[run.i]={pct:run.now?.pct??(said&&run.tool==="speaking"&&!Rec?100:0),text:run.now?.text||""};run.i++;run.now=null;
 if(run.i>=run.list.length){const n=run.res.length;if(n&&!run.part)best(run.key,Math.round(run.res.reduce((a,x)=>a+x.pct,0)/n),n);}
 render(false);if(run.i<run.list.length){say(run.lang,run.list[run.i].t);document.querySelector("#tl-input")?.focus();}
}
function stopRec(){try{rec?.abort();}catch{}rec=null;try{if(recorder?.state==="recording")recorder.stop();}catch{}}
function listenMic(btn){
 if(rec){try{rec.stop();}catch{}return;}
 stopSpeech();const me=run,at=run.i,line=run.list[at],r=new Rec();rec=r;r.lang=LANG[run.lang].voice;r.maxAlternatives=5;r.interimResults=false;r.continuous=false;let got=false;
 btn.classList.add("on");btn.querySelector("span").textContent=T8("듣고 있습니다…");
 r.onresult=e=>{got=true;const alts=[...e.results[0]].map(a=>a.transcript);const bestAlt=alts.map(t=>[grade(me.lang,line,t).pct,t]).sort((a,b)=>b[0]-a[0])[0];if(run===me&&run.i===at){rec=null;settle(bestAlt[1]);}};
 r.onerror=e=>{if(e.error==="aborted")return;got=true;toast(T8({"not-allowed":"마이크 사용을 허용해 주세요. 주소창 옆의 자물쇠에서 바꿀 수 있습니다.","service-not-allowed":"이 브라우저에서는 음성 인식을 사용할 수 없습니다.","audio-capture":"마이크를 찾지 못했습니다.","network":"음성 인식 서버에 연결하지 못했습니다."}[e.error]||"말소리를 알아듣지 못했습니다. 다시 말해 보세요."));};
 r.onend=()=>{if(rec===r)rec=null;if(run===me&&run.i===at&&btn.isConnected){btn.classList.remove("on");btn.querySelector("span").textContent=T8("말하기");if(!got)toast(T8("말소리를 알아듣지 못했습니다. 다시 말해 보세요."));}};
 try{r.start();}catch{rec=null;btn.classList.remove("on");}
}
async function recordMic(btn){
 if(recorder?.state==="recording"){recorder.stop();return;}
 if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder){toast(T8("이 브라우저에서는 녹음을 지원하지 않습니다."));return;}
 try{stopSpeech();const st=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];recorder=new MediaRecorder(st);
  recorder.ondataavailable=e=>parts.push(e.data);recorder.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(clip)URL.revokeObjectURL(clip);clip=URL.createObjectURL(new Blob(parts,{type:recorder.mimeType}));render(false);};
  recorder.start();btn.classList.add("on");btn.querySelector("span").textContent=T8("녹음 멈추기");}
 catch{toast(T8("마이크 사용을 허용해 주세요. 주소창 옆의 자물쇠에서 바꿀 수 있습니다."));}
}
const T8=x=>globalThis.PolyglotI18n?.tr(x)??x;

/* ---------- grammar dictionary ---------- */
const gx={q:"",level:"",more:60,pick:[],open:new Set()},gLoading={};
const gram=lang=>(globalThis.PolyglotGrammar||{})[lang];
function ensureGrammar(lang){if(gram(lang)||gLoading[lang])return;gLoading[lang]=1;const s=document.createElement("script");s.src="grammar-"+lang+".js?v="+Object.values(globalThis.PolyglotBookIndex||{}).length;s.onload=()=>render(false);s.onerror=()=>{delete gLoading[lang];toast(T8("문법 사전을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."));};document.head.append(s);}
/* Text in the learner's explanation language (Korean dictionary only; the other languages explain in Korean). */
const G=(lang,v)=>typeof v==="string"?v:v?(v[B().glossLang()]||v.en||v.ko||""):"";
const gMeaning=(lang,r)=>lang==="ko"&&B().glossLang()!=="en"&&r[4]?.[B().glossLang()]||r[3];
const flat=s=>String(s).normalize("NFKC").toLowerCase().replace(/[\s〜~…·・,，.()（）\-\/]/g,"");
function gFind(lang){
 const g=gram(lang),q=flat(gx.q);
 return g.list.map((r,i)=>({r,i})).filter(({r})=>(!gx.level||r[0]===gx.level)&&(!q||flat(r[2]).includes(q)||flat(r[3]).includes(q)||(lang==="ko"&&flat(gMeaning(lang,r)).includes(q))));
}
const gWait='<p class="empty-small">교재를 불러오는 중입니다…</p>';
function gRow(lang,{r,i}){
 const open=isOpen(lang,r[0]),on=gx.pick.includes(i),show=open&&gx.open.has(i);
 return '<li class="tl-g"><div class="tl-g-head"><button type="button" class="tl-g-open" data-tl-g="'+i+'" aria-expanded="'+show+'"'+(open?'':' disabled')+'><span class="tag">'+esc(B().label(lang,r[0]))+'</span><span class="grow"><b>'+T(lang,r[2])+'</b><small>'+esc(gMeaning(lang,r))+'</small></span>'+(open?ic("down",16):PolyglotLock.icon)+'</button>'+
  (open?'<label class="tl-pick"><input type="checkbox" data-tl-pick="'+i+'"'+(on?" checked":"")+'><span>비교</span></label>':'')+'</div><div class="tl-g-body"'+(show?'>'+(gFull(lang,i)||gWait):' hidden>')+'</div></li>';
}
function gList(lang){const f=gFind(lang);return '<p class="muted tl-count">'+S("문법 "+f.length+"개")+'</p>'+(f.length?'<ul class="tl-glist">'+f.slice(0,gx.more).map(x=>gRow(lang,x)).join("")+'</ul>'+(f.length>gx.more?'<button type="button" class="btn tl-more" data-tl="gmore">더 보기</button>':''):'<p class="empty-small">찾는 문법이 없습니다. 다른 말로 검색해 보세요.</p>');}
/* One grammar point in full, from its book. Null while the book loads. */
function gFull(lang,i){
 const r=gram(lang).list[i],bk=B().data(lang,r[0]);if(!bk){B().ensure(lang,r[0]);return null;}
 const u=bk.units.find(x=>x.no===r[1]),nth=gram(lang).list.slice(0,i).filter(x=>x[0]===r[0]&&x[1]===r[1]).length,g=u?.grammar[nth];if(!g)return '<p class="empty-small">교재에서 찾지 못했습니다.</p>';
 return '<p class="tl-g-explain">'+esc(g.explain)+'</p><ul class="bk-examples">'+g.examples.map(x=>'<li><div class="grow">'+T(lang,x.t,"bk-t")+(x.p?'<span class="bk-p" lang="und-Latn">'+esc(x.p)+'</span>':'')+(x.k?'<span class="bk-k">'+esc(x.k)+'</span>':'')+'</div>'+sayBtn(lang,x.t)+'</li>').join("")+'</ul><a class="text-link" href="#book/'+lang+'/'+r[0]+'/'+r[1]+'">'+S(r[1]+"과에서 공부하기")+ic("arrow",14)+'</a>';
}
function grammarPage(lang,a,b){
 const g=gram(lang),tabs='<div class="tabbar"><a href="#grammar/'+lang+'" class="'+(a!=="compare"?"on":"")+'">문법 찾기</a><a href="#grammar/'+lang+'/compare" class="'+(a==="compare"?"on":"")+'">헷갈리는 문형 비교</a></div>';
 const h=head("grammar",lang)+(lang==="ko"&&B().glossPicker?B().glossPicker(""):"")+tabs;
 if(!g){ensureGrammar(lang);return h+'<section class="panel"><p class="empty-small">문법 사전을 불러오는 중입니다…</p></section>';}
 if(a==="compare"&&b==="mine")return h+myCompare(lang);
 if(a==="compare")return h+(g.groups.find(x=>x.id===safe(b))?groupPage(lang,g.groups.find(x=>x.id===safe(b))):groupList(lang));
 if(B().levels(lang).includes(a))gx.level=a;
 return h+'<section class="panel tl-gsearch"><label class="tl-field"><span class="micro">문형이나 뜻으로 찾기</span><input type="search" id="tl-gq" value="'+attr(gx.q)+'" placeholder="'+attr({ja:"예: ために, 이유",ko:"예: -는데, because",en:"예: although, 가정법",zh:"예: 把, 비교"}[lang])+'" autocomplete="off"></label>'+
  '<div class="tl-glevels">'+[["","전체"],...B().available(lang).map(l=>[l,B().label(lang,l)])].map(([v,t])=>'<button type="button" class="'+(v===gx.level?"on":"")+'" data-tl-glevel="'+v+'" aria-pressed="'+(v===gx.level)+'">'+esc(t)+'</button>').join("")+'</div></section><div id="tl-gbar">'+gBar(lang)+'</div><div id="tl-gres">'+gList(lang)+'</div>';
}
const safe=x=>{try{return decodeURIComponent(x||"");}catch{return x||"";}};
const gBar=lang=>gx.pick.length?'<div class="tl-gbar"><span>'+S("비교할 문법 "+gx.pick.length+"개")+'</span><button type="button" class="btn" data-tl="gclear">선택 해제</button><a class="btn primary'+(gx.pick.length<2?" disabled":"")+'" href="#grammar/'+lang+'/compare/mine"'+(gx.pick.length<2?' aria-disabled="true" tabindex="-1"':'')+'>나란히 보기</a></div>':'';
function groupList(lang){
 const gs=gram(lang).groups;if(!gs.length)return '<section class="panel"><p class="empty-small">비교 자료를 준비하고 있습니다.</p></section>';
 return '<div class="tl-groups">'+gs.map(x=>{const open=isOpen(lang,x.level),d=drill()["compare/"+lang+"/"+x.id];return (open?'<a href="#grammar/'+lang+'/compare/'+encodeURIComponent(x.id)+'"':'<div aria-disabled="true"')+' class="panel tl-group'+(open?"":" locked")+'"><span class="tag">'+esc(B().label(lang,x.level))+'</span>'+(open?'':PolyglotLock.icon)+(d?'<span class="tl-pct">'+ic("check",14)+'</span>':'')+'<b>'+x.items.map(i=>T(lang,i.pattern)).join('<i> · </i>')+'</b></'+(open?"a":"div")+'>';}).join("")+'</div>';
}
function groupPage(lang,x){
 if(!isOpen(lang,x.level))return lockedBox(lang,x.level);
 const st=quizState("cmp:"+lang+":"+x.id);
 return '<nav class="bk-crumbs"><a href="#grammar/'+lang+'/compare">헷갈리는 문형 비교</a></nav><section class="panel tl-cmp"><h2>'+(lang==="ko"?T(lang,x.title):esc(x.title))+'</h2><div class="tl-cols" style="--n:'+x.items.length+'">'+x.items.map(i=>'<article><h3>'+T(lang,i.pattern)+'</h3><p>'+esc(G(lang,i.use))+'</p><div class="tl-ex">'+T(lang,i.t)+'<small>'+esc(G(lang,i.k))+'</small>'+sayBtn(lang,i.t)+'</div><a class="text-link" href="#book/'+lang+'/'+i.ref+'">'+S("교재에서 보기")+ic("arrow",14)+'</a></article>').join("")+'</div><div class="tl-point"><b>고르는 요령</b><p>'+esc(G(lang,x.point))+'</p></div></section>'+
  '<section class="panel tl-card"><h2>확인 문제</h2>'+x.quiz.map((q,i)=>choice(lang,q.q,q.options,q.answer,st[i],'data-tl-cq="'+attr(x.id)+':'+i+'"',G(lang,q.explain),i+1)).join("")+'</section>';
}
const qs=new Map(),quizState=k=>{if(!qs.has(k))qs.set(k,{});return qs.get(k);};
/* A multiple-choice question; graded as soon as an option is picked. */
function choice(lang,q,options,answer,picked,data,explain,no,optLang=lang){
 const done=picked!=null;
 return '<div class="tl-q"><p class="bk-qtext" lang="'+LANG[lang].attr+'" translate="no" data-no-furi>'+(no?no+". ":"")+esc(q)+'</p><div class="bk-options">'+options.map((o,j)=>'<button type="button" class="bk-opt'+(done?(j===answer?" right":j===picked?" wrong":""):"")+'"'+(done?" disabled":" "+data)+' data-tl-o="'+j+'"><span class="bk-n">'+(j+1)+'</span><span'+(optLang?' lang="'+LANG[optLang].attr+'" translate="no" data-no-furi':'')+'>'+esc(o)+'</span></button>').join("")+'</div>'+(done&&explain?'<p class="bk-explain"><b>'+(picked===answer?"정답입니다.":"정답은 "+(answer+1)+"번입니다.")+'</b> '+quizWhy("",q,options,answer,explain,picked,"c/"+lang)+'</p>'+(globalThis.PolyglotReport?.button({q,options,answer,explain},picked)||''):'')+'</div>';
}
function myCompare(lang){
 const g=gram(lang),list=gx.pick.filter(i=>g.list[i]);if(list.length<2)return '<section class="panel"><p class="empty-small">문법 찾기에서 비교할 문법을 두 개 이상 고르세요.</p></section>';
 return '<section class="panel tl-cmp"><div class="tl-cols" style="--n:'+list.length+'">'+list.map(i=>{const r=g.list[i],body=gFull(lang,i);return '<article><span class="tag">'+esc(B().label(lang,r[0]))+'</span><h3>'+T(lang,r[2])+'</h3><p class="muted">'+esc(gMeaning(lang,r))+'</p>'+(body||'<p class="empty-small">교재를 불러오는 중입니다…</p>')+'</article>';}).join("")+'</div></section>';
}

/* ---------- words ---------- */
let wrun=null;/* {key,lang,level,scope,mode,list,i,right,wrong:[],pick,show} */
const MODES={cards:["카드로 익히기","단어를 보고 뜻을 떠올린 뒤 확인합니다.","layers"],meaning:["뜻 고르기","단어를 보고 알맞은 뜻을 고릅니다.","target"],listen:["듣고 고르기","발음을 듣고 알맞은 단어를 고릅니다.","headphones"],test:["단어 시험","뜻과 듣기를 섞은 20문제를 풀고 점수를 확인합니다.","clock"]};
const wordsOf=(bk,scope)=>bk.units.filter(u=>scope==="all"||String(u.no)===scope).flatMap(u=>u.vocab.map((v,i)=>({w:v.w,r:v.r||"",k:v.k,u:u.no,i})));
const wState=(lang,level,x)=>Number((vocab()[lang+"/"+level+"/"+x.u]||"")[x.i]||0);
function wMark(lang,level,x,ok){const k=lang+"/"+level+"/"+x.u,s=(vocab()[k]||"").padEnd(20,"0").split("");s[x.i]=String(ok?Math.min(3,Number(s[x.i]||0)+1):0);vocab()[k]=s.join("");}
function wordsPage(lang,level,scope,mode){
 const lv=pickLevel("words",lang,level);
 if(!isOpen(lang,lv))return head("words",lang)+levelTabs("words",lang,lv)+lockedBox(lang,lv);
 keepLevel(lang,lv);const bk=book(lang,lv);if(!bk)return head("words",lang)+levelTabs("words",lang,lv)+loading;
 const known=l=>l.filter(x=>wState(lang,lv,x)>=2).length;
 if(/^x\d*$/.test(scope||"")&&moreCount(lang,lv))return morePage(lang,lv,scope,mode);
 if(!scope||(scope!=="all"&&!bk.units.some(u=>String(u.no)===scope))){const all=wordsOf(bk,"all"),k=known(all);
  return head("words",lang)+levelTabs("words",lang,lv)+'<a class="panel tl-all" href="#words/'+lang+'/'+lv+'/all"><span class="tool-icon">'+ic("layers",20)+'</span><span class="grow"><b>'+S(label(lang,lv)+" 전체 단어 "+all.length+"개")+'</b><small>'+S("외운 단어 "+k+"개")+'</small><span class="bar"><i style="width:'+Math.round(100*k/all.length)+'%"></i></span></span>'+ic("chev",16)+'</a>'+(moreCount(lang,lv)?'<a class="panel tl-all" href="#words/'+lang+'/'+lv+'/x"><span class="tool-icon">'+ic("plusbox",20)+'</span><span class="grow"><b>'+S("시험 보충 단어 "+moreCount(lang,lv)+"개")+'</b><small>'+S("교재에 없는 단어")+' · '+S("외운 단어 "+moreKnown(lang,lv)+"개")+'</small></span>'+ic("chev",16)+'</a>':'')+
  unitList("words",lang,lv,bk,u=>{const l=wordsOf(bk,String(u.no));return S("단어 "+l.length+"개")+' · '+S("외운 단어 "+known(l)+"개");});}
 const list=wordsOf(bk,scope),title=scope==="all"?label(lang,lv)+" 전체 단어":scope+"과 · "+bk.units.find(u=>String(u.no)===scope).title,h=head("words",lang,[lv,title,""]);
 if(MODES[mode]){const key=[lang,lv,scope,mode].join("/");if(!wrun||wrun.key!==key)startWords(lang,lv,scope,mode,list,wordsOf(bk,"all"));return h+wordStep();}
 wrun=null;const weak=list.filter(x=>vocab()[lang+"/"+lv+"/"+x.u]?.[x.i]==="0"&&seenWord(lang,lv,x)).length;
 return h+modeTiles(lang,lv,scope)+
  (scope==="all"?'':'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+S("단어 "+list.length+"개")+'</h2></div><div class="bk-vocab">'+list.map(x=>'<div class="bk-word"><div class="grow"><b lang="'+LANG[lang].attr+'" translate="no" data-no-furi>'+esc(x.w)+'</b>'+(x.r&&x.r!==x.w?'<small translate="no">'+esc(x.r)+'</small>':'')+'<span>'+esc(x.k)+'</span></div><i class="tl-dots s'+wState(lang,lv,x)+'" title="'+attr(["처음","익히는 중","거의 외움","외움"][wState(lang,lv,x)])+'"></i>'+sayBtn(lang,x.w)+'</div>').join("")+'</div></section>');
}
/* Words the exams use and the textbook does not have: plus/words-<lang>-<level>.json [[word, reading, meaning, example, translation]…], given
   twenty at a time as #words/<lang>/<level>/x1, x2 …; the list of the groups is …/x. Progress is kept like a unit's, under "x1". */
const MORE={en:{A1:517,A2:517,B1:517,B2:517,C1:517},zh:{HSK1:60,HSK2:55,HSK3:164,HSK4:319,HSK5:557,HSK6:964}},moreCount=(lang,lv)=>MORE[lang]?.[lv]||0;
const moreKnown=(lang,lv)=>Object.entries(vocab()).filter(([k])=>k.startsWith(lang+"/"+lv+"/x")).reduce((n,[,s])=>n+[...s].filter(c=>c>="2").length,0);
function moreWords(lang,lv){const d=globalThis.PolyglotDrill?.file("plus/words-"+lang+"-"+lv+".json");return d&&d.map((v,i)=>({w:v[0],r:v[1],k:v[2],x:v[3],y:v[4],u:"x"+(Math.floor(i/20)+1),i:i%20}));}
function morePage(lang,lv,scope,mode){
 const all=moreWords(lang,lv),name=label(lang,lv)+" 시험 보충 단어",back=head("words",lang,[lv,name,"교재에는 없지만 시험에 나오는 단어입니다."]);if(!all)return back+loading;
 const known=l=>l.filter(x=>wState(lang,lv,x)>=2).length,groups=Math.ceil(all.length/20),n=Number(scope.slice(1));
 if(!(n>=1&&n<=groups))return back+'<section class="panel list-panel tl-units">'+Array.from({length:groups},(_,g)=>{const l=all.slice(g*20,g*20+20),r=drill()["words/"+lang+"/"+lv+"/x"+(g+1)];return '<a class="lesson-row" href="#words/'+lang+'/'+lv+'/x'+(g+1)+'"><span class="row-num'+(r?" finished":"")+'">'+(r?ic("check",16):g+1)+'</span><span class="grow"><b lang="'+LANG[lang].attr+'" translate="no" data-no-furi>'+l.slice(0,3).map(x=>esc(x.w)).join(", ")+' …</b><small>'+S("단어 "+l.length+"개")+' · '+S("외운 단어 "+known(l)+"개")+'</small></span>'+(r?'<em class="tl-pct">'+r.s+'%</em>':'')+ic("chev",16)+'</a>';}).join("")+'</section>';
 const list=all.filter(x=>x.u===scope),h=head("words",lang,[lv,name+" "+n,""]);
 if(MODES[mode]){const key=[lang,lv,scope,mode].join("/");if(!wrun||wrun.key!==key)startWords(lang,lv,scope,mode,list,all);return h+wordStep();}
 wrun=null;return h+modeTiles(lang,lv,scope)+'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+S("단어 "+list.length+"개")+'</h2></div><ul class="tl-more-words">'+list.map(x=>'<li><div class="grow"><b lang="'+LANG[lang].attr+'" translate="no" data-no-furi>'+esc(x.w)+'</b> <small translate="no">'+esc(x.r)+'</small><i class="tl-dots s'+wState(lang,lv,x)+'"></i><p>'+esc(x.k)+'</p><p class="tl-mw-ex" lang="'+LANG[lang].attr+'" translate="no" data-no-furi>'+esc(x.x)+'</p><p class="muted">'+esc(x.y)+'</p></div>'+sayBtn(lang,x.x)+bookmarkButton(x.w,x.r,x.k,lang)+'</li>').join("")+'</ul></section>';
}
const modeTiles=(lang,lv,scope)=>'<div class="tool-grid tl-modes">'+Object.entries(MODES).map(([m,[t,d,i]])=>'<a class="tool-tile" href="#words/'+lang+'/'+lv+'/'+scope+'/'+m+'"><span class="tool-icon">'+ic(i,20)+'</span><b>'+S(t)+'</b><small>'+S(d)+'</small></a>').join("")+'</div>';
const seenWord=(lang,level,x)=>!!vocab()[lang+"/"+level+"/"+x.u];
/* A round: 20 words at most, the least known first; choices come from the same level. */
function startWords(lang,level,scope,mode,list,pool,only){
 const src=only||shuffle(list).sort((a,b)=>wState(lang,level,a)-wState(lang,level,b)).slice(0,20);
 wrun={key:[lang,level,scope,mode].join("/"),lang,level,scope,mode,i:0,right:0,wrong:[],pick:null,show:false,part:!!only,
  list:shuffle(src).map((x,n)=>{const ask=mode==="test"?(n%2?"listen":"meaning"):mode,field=ask==="listen"?"w":"k";
   const others=shuffle(pool.filter(y=>y.w!==x.w&&y.k!==x.k&&y[field]!==x[field]));
   /* similar length first, so that the answer does not stand out */
   const near=others.slice(0,60).sort((a,b)=>Math.abs(a[field].length-x[field].length)-Math.abs(b[field].length-x[field].length)),opts=[],from=[];
   for(const y of near){if(opts.length===3)break;if(!opts.includes(y[field])){opts.push(y[field]);from.push(y);}}
   const at=Math.floor(Math.random()*4);opts.splice(at,0,x[field]);from.splice(at,0,x);return {...x,ask,opts,at,from};})};
}
function wordStep(){
 const r=wrun;if(r.i>=r.list.length)return wordDone();
 const x=r.list[r.i],bar='<div class="tl-bar"><div class="bar"><i style="width:'+Math.round(100*r.i/r.list.length)+'%"></i></div><small>'+(r.i+1)+' / '+r.list.length+'</small></div>';
 const word='<b class="tl-word" lang="'+LANG[r.lang].attr+'" translate="no" data-no-furi>'+esc(x.w)+'</b>',info=(x.r?'<p class="tl-pron" translate="no">'+esc(x.r)+'</p>':'');
 if(r.mode==="cards")return '<section class="panel tl-card tl-flash">'+bar+word+sayBtn(r.lang,x.w)+(r.show?info+'<p class="tl-mean">'+esc(x.k)+'</p><div class="group"><button type="button" class="btn" data-tl="wno">몰랐어요</button><button type="button" class="btn primary" data-tl="wyes">알았어요</button></div>':'<div class="group"><button type="button" class="btn primary" data-tl="wshow">뜻 보기</button></div>')+'</section>';
 const listen=x.ask==="listen",done=r.pick!=null;
 return '<section class="panel tl-card">'+bar+(listen?'<div class="tl-listen">'+sayBtn(r.lang,x.w,"btn primary",ic("volume",18)+'<span>듣기</span>')+'</div>'+(done?word+info+'<p class="tl-mean">'+esc(x.k)+'</p>':''):word+(done?info:'')+(done?sayBtn(r.lang,x.w):''))+
  '<div class="tl-q"><div class="bk-options">'+x.opts.map((o,j)=>'<button type="button" class="bk-opt'+(done?(j===x.at?" right":j===r.pick?" wrong":""):"")+'"'+(done?" disabled":'')+' data-tl-w="'+j+'"><span class="bk-n">'+(j+1)+'</span><span'+(listen?' lang="'+LANG[r.lang].attr+'" translate="no" data-no-furi':'')+'>'+esc(o)+'</span></button>').join("")+'</div></div>'+
  (done&&r.pick!==x.at&&globalThis.PolyglotWhy?PolyglotWhy.note(x.opts[r.pick],r.pick,listen?"뜻":"이 뜻의 단어",listen?x.from[r.pick].k:x.from[r.pick].w+(x.from[r.pick].r&&x.from[r.pick].r!==x.from[r.pick].w?" ("+x.from[r.pick].r+")":""),listen?'':' translate="no" data-no-furi',sayBtn(r.lang,x.from[r.pick].w)):'')+
  (done?'<div class="group tl-next"><b class="'+(r.pick===x.at?"tl-good":"tl-bad")+'">'+(r.pick===x.at?"정답입니다.":"틀렸습니다.")+'</b><button type="button" class="btn primary" data-tl="wnext">'+S(r.i+1<r.list.length?"다음":"결과 보기")+ic("arrow",15)+'</button></div>':'')+'</section>';
}
function wordDone(){
 const r=wrun,n=r.list.length,pct=Math.round(100*r.right/n);
 return '<section class="panel tl-card tl-done"><h2>'+S(MODES[r.mode][0]+" 결과")+'</h2><p class="tl-score"><b>'+r.right+' / '+n+'</b></p>'+(r.wrong.length?'<h3>'+S(r.mode==="cards"?"다시 볼 단어":"틀린 단어")+'</h3>'+(r.mode==="cards"?'':'<p class="muted">틀린 단어는 복습 노트에 담았습니다.</p>')+'<ol class="tl-list">'+r.wrong.map(x=>'<li><div class="grow">'+T(r.lang,x.w)+(x.r&&x.r!==x.w?' <small translate="no">'+esc(x.r)+'</small>':'')+'<small>'+esc(x.k)+'</small></div>'+sayBtn(r.lang,x.w)+bookmarkButton(x.w,x.r,x.k,r.lang)+'</li>').join("")+'</ol>':'<p>모두 맞혔습니다.</p>')+
  '<div class="group">'+(r.wrong.length?'<button type="button" class="btn primary" data-tl="wretry">'+S("틀린 단어 "+r.wrong.length+"개 다시 하기")+'</button>':'')+'<button type="button" class="btn'+(r.wrong.length?"":" primary")+'" data-tl="wagain">새로 20개 하기</button><a class="btn" href="#words/'+r.lang+'/'+r.level+'/'+r.scope+'">목록으로</a></div></section>';
}
function wordAnswer(ok){const r=wrun,x=r.list[r.i];if(ok)r.right++;else{r.wrong.push(x);
  /* A wrong answer goes into the review notes, as everywhere; cards one turns over oneself are only listed. */
  const k=wordKeyOf(x.w,r.lang);if(r.mode!=="cards"&&!state.cards[k])state.cards[k]={type:"word",front:x.w,reading:x.r||"",back:x.k,stage:0,due:todayKey(),...(r.lang!=="ja"?{lang:r.lang}:{})};}
 wMark(r.lang,r.level,x,ok);persist();}
function wordNext(){const r=wrun;r.i++;r.pick=null;r.show=false;
 if(r.i>=r.list.length){const pct=Math.round(100*r.right/r.list.length);if(!r.part&&r.mode!=="cards")best("words/"+r.lang+"/"+r.level+"/"+r.scope,pct,r.list.length);else activity();}
 render(false);const x=r.list[r.i];if(x?.ask==="listen")say(r.lang,x.w);
}

/* ---------- entry and events ---------- */
function page(tool,lang,a,b,c){
 if(!LANG[lang])lang=LANG_CODES.includes(state.settings.lang)?state.settings.lang:"ja";
 if(tool!=="dictation"&&tool!=="speaking"||run&&!location.hash.startsWith("#"+run.tool+"/"+run.lang+"/"+run.level+"/"+run.unit)){stopRec();run=null;}
 if(tool!=="words")wrun=null;
 if(!B().available(lang).length)return head(tool,lang)+'<section class="panel"><p class="empty-small">교재를 준비하고 있습니다.</p></section>';
 return '<div class="tl" style="--course-color:'+LMETA[lang].color+'">'+(tool==="grammar"?grammarPage(lang,a,b):tool==="words"?wordsPage(lang,a,b,c):sentencePage(tool,lang,a,b))+'</div>';
}
const here=()=>location.hash.slice(1).split("/");
const redrawG=lang=>{const r=document.querySelector("#tl-gres"),b=document.querySelector("#tl-gbar");if(r)r.innerHTML=gList(lang);if(b)b.innerHTML=gBar(lang);};
document.addEventListener("click",e=>{
 const t=e.target;let b;
 if((b=t.closest("[data-tl-say]"))){say(b.dataset.tlLang,b.dataset.tlSay);return;}
 if((b=t.closest("[data-tl-slow]"))){say(b.dataset.tlLang,b.dataset.tlSlow,.6);return;}
 if((b=t.closest("[data-tl-w]"))&&wrun&&wrun.pick==null){const x=wrun.list[wrun.i];wrun.pick=Number(b.dataset.tlW);wordAnswer(wrun.pick===x.at);if(x.ask==="meaning")say(wrun.lang,x.w);render(false);document.querySelector('[data-tl="wnext"]')?.focus();
  /* A right answer goes on by itself; a wrong one waits until it has been read. */
  const r=wrun,i=r.i;if(r.pick===x.at&&i+1<r.list.length)setTimeout(()=>{if(wrun===r&&r.i===i&&r.pick!=null)wordNext();},1200);return;}
 /* A card turns over wherever it is pressed. */
 if(t.closest(".tl-flash")&&!t.closest("button,a")&&wrun&&!wrun.show){document.querySelector('[data-tl="wshow"]')?.click();return;}
 if((b=t.closest("[data-tl-cq]"))){const lang=here()[1],[id,i]=[b.dataset.tlCq.slice(0,b.dataset.tlCq.lastIndexOf(":")),Number(b.dataset.tlCq.split(":").at(-1))],g=gram(lang).groups.find(x=>x.id===id),st=quizState("cmp:"+lang+":"+id);if(st[i]!=null)return;st[i]=Number(b.dataset.tlO);
  if(Object.keys(st).length===g.quiz.length)best("compare/"+lang+"/"+id,Math.round(100*g.quiz.filter((q,n)=>q.answer===st[n]).length/g.quiz.length),g.quiz.length);render(false);return;}
 if((b=t.closest("[data-tl-g]"))){const lang=here()[1],i=Number(b.dataset.tlG),body=b.closest(".tl-g").querySelector(".tl-g-body"),open=body.hidden;b.setAttribute("aria-expanded",open);body.hidden=!open;
  if(open){gx.open.add(i);body.innerHTML=gFull(lang,i)||gWait;}else gx.open.delete(i);return;}
 if((b=t.closest("[data-tl-glevel]"))){gx.level=b.dataset.tlGlevel;gx.more=60;document.querySelectorAll("[data-tl-glevel]").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on);});redrawG(here()[1]);return;}
 if(!(b=t.closest("[data-tl]")))return;
 switch(b.dataset.tl){
  case "check":{const v=document.querySelector("#tl-input").value.trim();if(!v){toast(T8("들은 문장을 입력하세요."));return;}settle(v);break;}
  case "giveup":settle("",0);break;
  case "right":settle(run.now.text,100);break;
  case "next":case "skip":next();break;
  case "mic":listenMic(b);break;
  case "record":recordMic(b);break;
  case "save":{const l=run.list[run.i];toggleWord(l.t,l.p||"",l.k||"",run.lang);break;}
  case "retry":{const r=run,low=r.list.filter((_,i)=>(r.res[i]?.pct??0)<80);run={...r,list:low,i:0,res:[],now:null,part:true};render(false);break;}
  case "again":run=null;render(false);break;
  case "gmore":gx.more+=120;redrawG(here()[1]);break;
  case "gclear":gx.pick=[];document.querySelectorAll("[data-tl-pick]").forEach(x=>x.checked=false);redrawG(here()[1]);break;
  case "wshow":wrun.show=true;say(wrun.lang,wrun.list[wrun.i].w);render(false);break;
  case "wyes":wordAnswer(true);wordNext();break;
  case "wno":wordAnswer(false);wordNext();break;
  case "wnext":wordNext();break;
  case "wagain":wrun=null;render(false);break;
  case "wretry":{const r=wrun,bk=B().data(r.lang,r.level);startWords(r.lang,r.level,r.scope,r.mode,[],wordsOf(bk,"all"),r.wrong);render(false);break;}
 }
});
document.addEventListener("change",e=>{
 const p=e.target.closest("[data-tl-pick]");if(!p)return;const i=Number(p.dataset.tlPick);
 if(p.checked){if(gx.pick.length>=3){p.checked=false;toast(T8("비교는 세 개까지 할 수 있습니다."));return;}gx.pick.push(i);}else gx.pick=gx.pick.filter(x=>x!==i);
 const b=document.querySelector("#tl-gbar");if(b)b.innerHTML=gBar(here()[1]);
});
document.addEventListener("input",e=>{if(e.target.id!=="tl-gq")return;gx.q=e.target.value;gx.more=60;redrawG(here()[1]);});
document.addEventListener("keydown",e=>{
 if(e.target.id==="tl-input"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();document.querySelector('[data-tl="check"]')?.click();return;}
 if(!wrun||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const tap=k=>{const b=document.querySelector('[data-tl="'+k+'"]');if(b){e.preventDefault();b.click();}return !!b;};
 if(wrun.pick==null&&/^[1-4]$/.test(e.key)){const b=document.querySelector('[data-tl-w="'+(Number(e.key)-1)+'"]');if(b)b.click();else if(e.key<3)tap(e.key==="1"?"wno":"wyes");}
 /* Space or Enter goes on: turn the card over, or to the next word. */
 else if((e.key==="Enter"||e.key===" ")&&!e.target.closest?.("a,button:not([data-tl-w])"))tap("wshow")||tap("wnext");
});
/* Picked and opened points belong to one language. */
addEventListener("hashchange",()=>{const lang=here()[1];if(here()[0]!=="grammar"||lang===gx.lang)return;if(gx.lang){gx.pick=[];gx.open.clear();gx.level="";gx.q="";}gx.lang=lang;});
globalThis.PolyglotTools={has:p=>!!TOOLS[p],page,tools:TOOLS,label};
})();
