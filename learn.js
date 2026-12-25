"use strict";
/* The learner's own pages and navigation, shared by every language:
   #home (today's plan and the languages), #review (memory cards), #records (streak, calendar, progress by language),
   the phone's bottom tab bar and the search box (Ctrl/⌘ K). Styles: ux.css. */

/* ---------- small helpers ---------- */
const dueCount=()=>{const day=todayKey();let n=0;for(const k in state.cards)if(state.cards[k].due<=day)n++;return n;};
/* Days in a row up to today (or yesterday, while today is still open), and the longest run so far. */
function streak(){
 const has=d=>!!state.activity[todayKey(d)];let now=0,d=new Date();
 if(!has(d))d=dayShift(-1,d);while(has(d)){now++;d=dayShift(-1,d);}
 let best=0,run=0,prev="";for(const k of Object.keys(state.activity).filter(k=>state.activity[k]).sort()){
  run=prev&&todayKey(dayShift(1,new Date(prev+"T12:00:00")))===k?run+1:1;best=Math.max(best,run);prev=k;}
 return {now,best,today:has(new Date()),days:Object.values(state.activity).filter(Boolean).length};
}
const weekCount=()=>getWeek().filter(d=>state.activity[todayKey(d)]).length;
const FLAME='<svg class="flame" viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="fl-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a45b"/><stop offset="1" stop-color="#b94e38"/></linearGradient><linearGradient id="fl-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a6"/><stop offset="1" stop-color="#f3a75c"/></linearGradient></defs><path fill="url(#fl-a)" d="M25 1c3 11 20 17 20 34 0 12-9 20-21 20S3 47 3 35c0-9 5-14 10-20 1 5 3 8 6 9 5-6 7-13 6-23Z"/><path fill="url(#fl-b)" d="M25 28c1 6 9 8 9 16 0 6-4 10-10 10s-10-4-10-10c0-5 3-7 5-10 1 2 2 3 3 3 2-3 3-5 3-9Z"/></svg>';
const weekDots=()=>'<div class="week-days">'+getWeek().map((d,i)=>'<span class="'+(todayKey(d)===todayKey()?"today ":"")+(state.activity[todayKey(d)]?"yes":"")+'" title="'+todayKey(d)+'">'+"월화수목금토일"[i]+'</span>').join("")+'</div>';
/* The language of a memory card. Cards saved before other languages had bookmarks are Japanese. */
const cardLang=v=>LMETA[v.lang]?v.lang:"ja";
function cardAudio(v){const c=cardLang(v);return c==="ja"?audioButton(v.front):'<button type="button" class="round" data-hub-say="'+attr(v.front)+'" data-hub-lang="'+c+'" aria-label="'+attr(LMETA[c].name+" 듣기")+'" title="'+attr(LMETA[c].name+" 듣기")+'">'+ic("volume",17)+'</button>';}

/* ---------- home: today's plan, then the languages ---------- */
function langCard(c,last){
 const m=LMETA[c],s=langStats(c),bk=globalThis.PolyglotBook?.nextBook(c),pic=sceneById("card-"+c);
 return '<a class="lc'+(c===last?" on":"")+'" href="#'+c+'" style="--lang-color:'+m.color+';--lang-tint:'+m.tint+'"><span class="lc-art" aria-hidden="true">'+pic+'</span>'+
 '<span class="lc-body"><span class="lc-top"><i class="lc-glyph" lang="'+m.attr+'" aria-hidden="true">'+esc(m.glyph)+'</i><span class="lc-name"><b>'+esc(m.name)+'</b><small>'+esc(m.tag)+'</small></span>'+(c===last?'<em>학습 중</em>':'')+'</span>'+
 '<span class="lc-prog">'+(bk?'<span><span>'+esc(bk.exam==="HSK"?bk.label:bk.exam+" "+bk.label)+'</span> <span>교재</span></span><b>'+bk.pct+'%</b>':'<span>전체 진도</span><b>'+s.pct+'%</b>')+'</span><span class="bar"><i style="width:'+(bk?bk.pct:s.pct)+'%"></i></span></span></a>';
}
function home(){
 const last=LANG_CODES.includes(state.settings.lang)?state.settings.lang:"";
 const cards='<div class="lc-grid">'+LANG_CODES.map(c=>langCard(c,"")).join("")+'</div>';
 if(!last)return pageHead("어떤 언어를 공부할까요?",state.settings.name+"님, 배우고 싶은 언어를 골라 주세요. 나중에 언제든 바꿀 수 있습니다.").replace("<p>","<p data-private>")+(globalThis.PolyglotClasses?.banner()||"")+(globalThis.PolyglotHomework?.banner()||"")+cards;
 return today(last);
}
/* One language's day on one screen: what to study next, the cards that are due, today's words and the week. */
function today(code){
 if(code!=="ja")globalThis.KotobaStudio?.ensure(code);
 const st=streak(),nb=nextBadge(),due=dueCount(),goal=state.settings.days,wk=weekCount(),cardsN=Object.keys(state.cards).length,d=new Date();
 const plan=globalThis.PolyglotPlan?.rows(code)||{top:"",end:""},nx=nextCard(code);
 const task=(href,icon,k,t,done)=>'<a class="task'+(done?" done":"")+'" href="'+attr(href)+'"><span class="task-icon">'+ic(done?"check":icon,18)+'</span><span class="grow"><b>'+k+'</b><small>'+t+'</small></span>'+ic("chev",15)+'</a>';
 return '<header class="page-head"><div><h1>오늘의 학습</h1></div><span class="today-date">'+d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일 '+"일월화수목금토"[d.getDay()]+'요일</span></header>'+(globalThis.PolyglotDesk?.place()||"")+(globalThis.PolyglotClasses?.banner()||"")+(globalThis.PolyglotHomework?.banner(nx)||"")+nx+
 '<div class="today-grid"><section class="panel today-tasks">'+(globalThis.PolyglotFix?.row()||"")+(globalThis.PolyglotAsk?.row()||"")+(globalThis.PolyglotReport?.row()||"")+plan.top+(globalThis.PolyglotPlace?.row(code)||"")+
  (cardsN?task("#review","repeat","복습하기",due?"카드 "+due+"장":"오늘 복습을 마쳤습니다",!due):st.best?"":task("#script/"+code,"letters",SCRIPT_NAME[code],"글자부터 처음이라면 여기서 시작하세요",false))+
  task("#studio/"+(code==="ja"?"":code+"/")+"words","list","단어 익히기","오늘의 단어 10개",false)+
  task("#practice/"+code,"headphones","연습하기","회화, 듣기, 읽기",false)+plan.end+'</section>'+
 '<a class="panel hm-week" href="#records" aria-label="나의 성장 보기"><span class="hm-streak">'+FLAME+'<span><small>연속 학습</small><b>'+st.now+'일</b></span></span>'+weekDots()+
  '<span class="hm-goal"><span>이번 주 목표</span><b>'+wk+' / '+goal+'일</b></span>'+(nb?'<span class="hm-badge">'+medal(nb)+'<span><small>다음 배지</small><b>'+nb.name+'</b></span><em>'+nb.n+' / '+nb.need+'</em></span>':'')+'</a></div>'+(globalThis.PolyglotLock?.progress?.(code)||"");
}

/* ---------- memory cards ---------- */
let reviewFilter="all",reviewLang="all",reviewQuery="",reviewLimit=40,reviewRun=null;
/* Memory stages: the card comes back after 3, 7, 14 and 30 days, then more and more rarely (nextGap). */
const STAGES=[["새 카드","#c9a27a"],["익히는 중","#d98b5f"],["기억하는 중","#7fa08a"],["거의 외움","#4f8067"],["외운 카드","#2f5a49"]];
function reviewMatches(){
 const q=reviewQuery.trim().toLowerCase();
 return Object.entries(state.cards).filter(([,v])=>(reviewFilter==="all"||v.type===reviewFilter)&&(reviewLang==="all"||cardLang(v)===reviewLang)&&(!q||[v.front,v.reading,v.back].some(x=>String(x||"").toLowerCase().includes(q)))).sort((a,b)=>String(a[1].due).localeCompare(String(b[1].due)));
}
function reviewList(){
 const list=reviewMatches(),today=todayKey();
 if(!list.length)return '<section class="empty-panel"><span>'+ic(Object.keys(state.cards).length?"search":"bookmarked",34)+'</span>'+(Object.keys(state.cards).length?'<h2>조건에 맞는 카드가 없습니다</h2><p>다른 언어나 종류를 골라 보세요.</p>':'<h2>아직 복습 카드가 없습니다</h2><p>교재와 레슨의 단어 옆 책갈피를 누르면 여기에 저장됩니다. 교재, 시험, 레슨에서 틀린 문제도 자동으로 모입니다.</p>'+link("학습하러 가기",LANG_CODES.includes(state.settings.lang)?state.settings.lang:"home"))+'</section>';
 return '<section class="panel list-panel">'+list.slice(0,reviewLimit).map(([k,v])=>{const c=cardLang(v),st=Math.min(4,v.stage||0);
  return '<div class="review-row"'+(c==="ja"?'':' data-no-furi')+'><i class="stage-dot" style="background:'+STAGES[st][1]+'" title="'+STAGES[st][0]+'"></i><div class="grow"><b'+(v.type==="word"?' lang="'+LMETA[c].attr+'"':'')+'>'+esc(v.front)+'</b><p>'+esc(v.back)+'</p><small><span>'+(v.type==="word"?"표현":"오답")+'</span> · '+(v.due<=today?'<span class="due-now">오늘 복습</span>':'<span>'+esc(v.due)+' 복습 예정</span>')+'</small></div>'+(v.type==="word"?cardAudio(v):"")+'<button class="round" data-remove="'+attr(k)+'" aria-label="카드 삭제">'+ic("close",15)+'</button></div>';}).join("")+'</section>'+
  (list.length>reviewLimit?'<button class="btn more-btn" data-do="review-more">더 보기</button>':'');
}
/* ---------- tests taken: mock tests of the textbooks and level tests, newest first ---------- */
let testLang="all";
function testsTaken(){
 const out=[],B=globalThis.PolyglotBook,LT=globalThis.PolyglotLT,missed=p=>Object.keys(state.cards).filter(k=>k.startsWith("q:"+p+"#")).length;
 for(const [k,r] of Object.entries(state.book||{})){const [l,lv,no]=k.split("/"),info=(globalThis.PolyglotBookIndex||{})[k.slice(0,k.lastIndexOf("/"))];if(!info||!/^t\d+$/.test(no)||!r?.n)continue;
  const prev=(r.h||[]).slice(-1)[0];out.push({lang:l,d:r.d,at:r.d,kind:info.title,name:"모의고사 "+no.slice(1),s:r.s,n:r.n,times:(r.h||[]).length+1,prev:prev?Math.round(100*prev.s/prev.n):null,open:!!r.a,href:"book/"+k,cards:"book/"+k,m:missed("book/"+k)});}
 for(const l of LANG_CODES)for(const t of LT?.tests(l)||[]){const by={};for(const r of LT.results(l,t.id))(by[r.n]??=[]).push(r);
  for(const [n,list] of Object.entries(by)){const r=list[list.length-1],prev=list[list.length-2],p="lt/"+l+"/"+t.id+"/";
   out.push({lang:l,d:r.d,at:r.d+"T"+String(r.t||0).padStart(15,"0"),kind:"레벨 테스트",name:t.name+" 제"+n+"회",s:r.total,n:r.max,times:list.length,prev:prev?Math.round(100*prev.total/prev.max):null,mark:r.pass?"합격":"불합격",pass:!!r.pass,open:!!r.a,href:p+"r"+n,cards:p+n,m:missed(p+n)});}}
 return out.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
}
function testRecords(){
 const all=testsTaken(),langs=LANG_CODES.filter(c=>all.some(x=>x.lang===c));if(testLang!=="all"&&!langs.includes(testLang))testLang="all";
 if(!all.length)return '<section class="empty-panel"><span>'+ic("target",34)+'</span><h2>아직 본 시험이 없습니다</h2><p>교재 모의고사나 레벨 테스트를 제출하면 점수와 틀린 문제가 여기에 정리됩니다.</p>'+link("레벨 테스트 보기","lt/"+currentLang("review"))+'</section>';
 const list=all.filter(x=>testLang==="all"||x.lang===testLang),avg=Math.round(list.reduce((n,x)=>n+100*x.s/x.n,0)/list.length);
 return '<div class="tr-sum"><span><span>본 시험</span> <b>'+list.length+'</b></span><span><span>평균</span> <b>'+avg+'%</b></span>'+(langs.length>1?'<div class="tabbar">'+["all",...langs].map(c=>'<button data-test-lang="'+c+'" class="'+(c===testLang?"on":"")+'" aria-pressed="'+(c===testLang)+'">'+(c==="all"?"모든 언어":LMETA[c].name)+'</button>').join("")+'</div>':'')+'</div>'+
 '<section class="panel tr-list">'+list.map(x=>{const pct=Math.round(100*x.s/x.n),up=x.prev==null?null:pct-x.prev;
  return '<article class="tr-item" style="--lang-color:'+LMETA[x.lang].color+'"><i class="lc-glyph" lang="'+LMETA[x.lang].attr+'" aria-hidden="true">'+esc(LMETA[x.lang].glyph)+'</i><div class="grow"><small>'+esc(x.kind)+'</small><b>'+esc(x.name)+(x.mark?' <span class="tag '+(x.pass?"pass":"fail")+'">'+x.mark+'</span>':'')+'</b><small><span>'+esc(x.d)+'</span>'+(x.times>1?' · <span>응시 '+x.times+'회</span>':'')+(up?' · <span class="'+(up>0?"up":"down")+'">'+(up>0?"지난번보다 "+up+"%p 올랐습니다":"지난번보다 "+(-up)+"%p 낮습니다")+'</span>':'')+'</small></div>'+
  '<div class="tr-score"><b>'+x.s+' <small>/ '+x.n+'</small></b><span class="bar"><i style="width:'+pct+'%"></i></span></div>'+
  '<div class="tr-act">'+(x.m?'<button type="button" class="btn primary" data-test-review="'+attr(x.cards)+'"><span>오답 복습</span> '+x.m+'</button>':'')+'<a class="btn" href="#'+attr(x.href)+'">'+(x.open?"정답과 해설":"다시 풀기")+'</a></div></article>';}).join("")+'</section>';
}
document.addEventListener("click",e=>{
 const l=e.target.closest("[data-test-lang]"),r=e.target.closest("[data-test-review]");
 if(l){testLang=l.dataset.testLang;render(false);}
 /* Every card of this test, whether or not it is due today. */
 if(!r)return;const run=()=>reviewStart(Object.keys(state.cards).filter(k=>k.startsWith("q:"+r.dataset.testReview+"#")));
 if(/^#\/?review/.test(location.hash))run();else{addEventListener("hashchange",()=>setTimeout(run,0),{once:true});location.hash="#review";}
});
function review(tab){globalThis.KotobaLang?.mend?.();
 if(reviewRun)return reviewSession();
 const tabs='<nav class="rv-tabs" aria-label="복습 노트">'+[["review","복습 카드",Object.keys(state.cards).length],["review/tests","시험 기록",testsTaken().length]].map(([h,t,n],i)=>'<a href="#'+h+'"'+((tab==="tests")===!!i?' aria-current="page"':'')+'>'+t+' <em>'+n+'</em></a>').join("")+'</nav>';
 if(tab==="tests")return pageHead("복습 노트","내가 본 시험의 점수와 틀린 문제를 모아 봅니다.")+tabs+testRecords();
 const all=Object.values(state.cards),due=dueCount(),langs=LANG_CODES.filter(c=>all.some(v=>cardLang(v)===c));
 const counts=STAGES.map((s,i)=>all.filter(v=>Math.min(4,v.stage||0)===i).length),week=todayKey(dayShift(7)),soon=all.filter(v=>v.due>todayKey()&&v.due<=week).length;
 if(reviewLang!=="all"&&!langs.includes(reviewLang))reviewLang="all";
 const chip=(k,v,t)=>'<button data-'+k+'="'+v+'" class="'+((k==="review-lang"?reviewLang:reviewFilter)===v?"on":"")+'" aria-pressed="'+((k==="review-lang"?reviewLang:reviewFilter)===v)+'">'+t+'</button>';
 return pageHead("복습 노트","잊을 때쯤 다시 보여 드립니다. 저장한 표현과 틀린 문제를 카드로 복습하세요.")+tabs+
 '<section class="panel rv-top"><div class="rv-due"><span class="quick-icon">'+ic("repeat",25)+'</span><div class="grow"><span class="micro">오늘 복습할 카드</span><h2>'+due+'장</h2><small>'+(due?'<span>'+(inBatches(due)?BATCH+'장씩 나누어 합니다.':'한 장에 10초면 충분합니다.')+'</span>':all.length?'<span>오늘 복습을 마쳤습니다.</span>':'<span>저장한 카드가 없습니다</span>')+(soon?' <span>앞으로 7일 동안 '+soon+'장 예정</span>':'')+'</small></div>'+(due?'<button class="btn primary" data-do="review-start">복습 시작 '+ic("arrow",16)+'</button>':'')+'</div>'+
 (all.length?'<div class="rv-stages"><div class="rv-bar" aria-hidden="true">'+counts.map((n,i)=>n?'<i style="flex:'+n+';background:'+STAGES[i][1]+'"></i>':'').join("")+'</div><ul>'+STAGES.map(([t,c],i)=>counts[i]?'<li><i style="background:'+c+'"></i><span>'+t+'</span> <b>'+counts[i]+'</b></li>':'').join("")+'</ul></div>':'')+'</section>'+
 (all.length?'<div class="rv-tools"><div class="tabbar">'+[["all","전체"],["word","저장한 표현"],["quiz","오답"]].map(([v,t])=>chip("review-filter",v,t)).join("")+'</div>'+
 (langs.length>1?'<div class="tabbar">'+chip("review-lang","all","모든 언어")+langs.map(c=>chip("review-lang",c,LMETA[c].name)).join("")+'</div>':'')+
 '<label class="rv-search">'+ic("search",16)+'<input type="search" id="review-query" placeholder="카드 검색" aria-label="카드 검색" value="'+attr(reviewQuery)+'"></label></div>':'')+
 '<div id="review-list">'+reviewList()+'</div>';
}
/* A long list is done twenty cards at a time, those waiting longest first. */
const BATCH=20,inBatches=n=>n>BATCH+5;
function reviewStart(some){globalThis.KotobaLang?.mend?.();
 let keys=some||Object.keys(state.cards).filter(k=>state.cards[k].due<=todayKey());if(!keys.length)return;
 /* The language being studied comes first, then the others one after the other: no switching from card to card. */
 const now=currentLang(currentRoute),rank=k=>{const c=cardLang(state.cards[k]);return c===now?-1:LANG_CODES.indexOf(c);};
 if(!some&&inBatches(keys.length))keys=keys.sort((a,b)=>rank(a)-rank(b)||(state.cards[a].due<state.cards[b].due?-1:state.cards[a].due>state.cards[b].due?1:0)).slice(0,BATCH);
 for(let i=keys.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[keys[i],keys[j]]=[keys[j],keys[i]];}
 keys.sort((a,b)=>rank(a)-rank(b));
 reviewRun={keys,total:keys.length,index:0,show:false,missed:new Set(),known:0};render();
}
/* again: back to the first stage, due tomorrow, and shown once more at the end of this session.
   hard: same stage, due tomorrow. good: next stage, unless it was missed earlier in this session. */
/* Days until a remembered card comes back: 3, 7, 14, 30 with the stages, then twice as long each time up to half a year.
   With 30 days for ever, ten new words a day made more than 200 reviews a day after a year; this way it is about 100. */
const nextGap=v=>(v.stage||0)<4?[1,3,7,14,30][(v.stage||0)+1]:Math.min(180,(v.gap||30)*2);
function reviewRate(r){
 const run=reviewRun,key=run?.keys[run.index],v=state.cards[key];if(!run||!run.show)return;
 run.last={key,card:v?structuredClone(v):null,index:run.index,length:run.keys.length,missed:run.missed.has(key),known:run.known,pick:run.pick};
 if(v){
  if(r!=="good")delete v.gap;
  if(r==="again"){v.stage=0;v.due=todayKey(dayShift(1));run.missed.add(key);run.keys.push(key);}
  else if(r==="hard"){v.due=todayKey(dayShift(1));if(!run.missed.has(key))run.known++;}
  else if(run.missed.has(key))v.due=todayKey(dayShift(1));
  else{const days=nextGap(v);if((v.stage||0)>=4)v.gap=days;else v.stage=(v.stage||0)+1;v.due=todayKey(dayShift(days));run.known++;}
 }
 run.index++;run.show=false;run.pick=null;activity();render();
}
/* A rating pressed by mistake: the card comes back as it was, to be rated again. */
function reviewUndo(){
 const run=reviewRun,l=run?.last;if(!l)return;run.last=null;if(l.card&&state.cards[l.key])state.cards[l.key]=l.card;
 run.index=l.index;run.keys.length=l.length;run.known=l.known;run.pick=l.pick;run.show=true;if(!l.missed)run.missed.delete(l.key);
 const d=todayKey();if(state.activity[d]>1)state.activity[d]--;persist();render(false);
}
/* The options of a missed question, from the text of its card: {q, o: options, a: right one}; null for other cards. */
function cardChoices(v){
 if(v.type==="word"||!/^[1-9]\. /.test(v.back||""))return null;const l=String(v.front).split("\n");let i=l.length-1;while(i>0&&!l[i].startsWith("1. "))i--;
 const o=[];for(const t of l.slice(i)){const m=/^(\d)\. ?(.*)$/.exec(t);if(m&&Number(m[1])===o.length+1)o.push(m[2]);else if(o.length)o[o.length-1]+="\n"+t;}
 const a=Number(v.back[0])-1;return i>0&&o.length>1&&a<o.length?{q:l.slice(0,i).join("\n"),o,a}:null;
}
function reviewPick(j){const run=reviewRun;if(!run||run.show)return;run.pick=j;run.show=true;render(false);}
function reviewSession(){
 const r=reviewRun;while(r.index<r.keys.length&&!state.cards[r.keys[r.index]])r.index++;
 const left=r.index>=r.keys.length?dueCount():0;
 if(r.index>=r.keys.length)return '<section class="empty-panel rv-end"><span>'+ic("check",34)+'</span><h1>'+(left?r.total+'장을 마쳤습니다':'오늘의 복습을 마쳤습니다')+'</h1><p>카드 '+r.total+'장 가운데 '+r.known+'장을 바로 기억했습니다.</p>'+(r.missed.size?'<p><span>다시 연습한 카드 '+r.missed.size+'장은 내일 또 나옵니다.</span></p>':'')+(left?'<p><span>남은 카드 '+left+'장</span></p><div class="group"><a class="btn" href="#home">여기까지 하기</a><button class="btn primary" data-do="review-start">이어서 하기 '+ic("arrow",15)+'</button></div></section>':
  '<div class="group"><button class="btn" data-do="review-end">복습 노트로</button><a class="btn primary" href="#home">오늘의 학습으로 '+ic("arrow",15)+'</a></div>'+(r.last?'<p><button class="text-link" data-do="review-undo"><span>앞 카드 다시 평가하기</span></button></p>':'')+'</section>');
 const key=r.keys[r.index],card=state.cards[key],c=cardLang(card),word=card.type==="word",ch=cardChoices(card),pick=ch&&r.show?r.pick:null,wrong=pick!=null&&pick!==ch.a,next=nextGap(card),good=r.missed.has(key)?1:next;
 return '<div class="rv-run"><div class="rv-run-top"><button class="round" data-do="review-end" aria-label="복습 그만하기" title="복습 그만하기">'+ic("close",16)+'</button><div class="bar" role="progressbar" aria-label="복습 진행" aria-valuemin="0" aria-valuemax="'+r.keys.length+'" aria-valuenow="'+r.index+'"><i style="width:'+Math.round(100*r.index/r.keys.length)+'%"></i></div>'+(r.last?'<button class="round" data-do="review-undo" aria-label="앞 카드 다시 평가하기" title="앞 카드 다시 평가하기">'+ic("undo",16)+'</button>':'')+'<b>'+(r.index+1)+' / '+r.keys.length+'</b>'+homeButton()+'</div><h1 class="sr-only">카드 복습</h1>'+
 '<section class="panel flash rv-card"'+(c==="ja"?'':' data-no-furi')+'><span class="tag"><span>'+esc(LMETA[c].name)+'</span> · <span>'+(word?"표현":"오답")+'</span></span><h2'+(word?'':' class="rv-q"'+(r.show?'':' data-no-furi'))+(word?' lang="'+LMETA[c].attr+'"'+(r.show?'':' data-no-furi'):'')+'>'+esc(ch?ch.q:card.front)+'</h2>'+(card.photo?'<img class="rv-photo" src="assets/photo/'+attr(card.photo)+'" alt="문제 사진">':'')+(word?cardAudio(card):card.say?cardAudio({...card,front:card.say}):'')+
 (ch?'<div class="bk-options rv-opts" translate="no" data-no-furi>'+ch.o.map((o,j)=>'<button type="button" class="bk-opt'+(r.show&&j===ch.a?" right":wrong&&j===pick?" wrong":"")+'" data-review-pick="'+j+'"'+(r.show?" disabled":"")+'><span class="bk-n">'+(j+1)+'</span><span lang="'+LMETA[c].attr+'">'+esc(o)+'</span></button>').join("")+'</div>':'')+
 (r.show?'<div class="rv-answer">'+(pick!=null?'<p class="'+(wrong?"rv-no":"rv-yes")+'">'+(wrong?"다시 볼 문제입니다":"맞혔습니다")+'</p>':'')+(card.reading&&card.reading!==card.front?'<p>'+esc(card.reading)+'</p>':'')+(card.type==="word"&&globalThis.PolyglotPic?.word(cardLang(card),card.front,card.back,"pic-f")||"")+(ch?'':'<h3>'+esc(card.back)+'</h3>')+(card.reason?'<p>'+esc(card.reason)+'</p>':'')+(globalThis.PolyglotWhy?.ofCard(pick==null?card:wrong?{...card,mine:pick,mt:ch.o[pick],why:pick===card.mine?card.why:""}:{})||'')+(card.src?'<p><a class="text-link" href="#'+attr(card.src)+'">문제 있던 곳 보기'+ic("arrow",14)+'</a></p>':'')+(word?'':globalThis.PolyglotReport?.button({q:card.front,options:[],explain:card.back+(card.reason?"\n"+card.reason:"")})||'')+'</div>':'<p class="rv-hint">'+(ch?"답을 고르세요.":"뜻을 먼저 떠올려 보세요.")+'</p>')+'</section>'+
 (r.show?'<div class="rv-rate"><button class="btn'+(wrong?" primary":"")+'" data-rating="again"><b>다시</b><small>잠시 뒤 또 보기</small></button><button class="btn" data-rating="hard"><b>어려워요</b><small>1일 뒤</small></button><button class="btn'+(wrong?"":" primary")+'" data-rating="good"><b>기억해요</b><small>'+good+'일 뒤</small></button></div>':'<div class="rv-rate one"><button class="btn'+(ch?"":" primary")+'" data-do="review-reveal">'+(ch?"모르겠습니다":"답 확인하기")+'</button></div>')+
 '<p class="rv-keys">'+(ch&&!r.show?"키보드: 숫자로 답 고르기, 스페이스로 답 보기":"키보드: 스페이스로 답 보기, 1·2·3으로 평가")+'</p></div>';
}
document.addEventListener("input",e=>{if(e.target.id!=="review-query")return;reviewQuery=e.target.value;reviewLimit=40;const box=document.querySelector("#review-list");if(box)box.innerHTML=reviewList();});
document.addEventListener("click",e=>{const b=e.target.closest("[data-review-pick]");if(b)reviewPick(Number(b.dataset.reviewPick));});
/* A word card turns over wherever it is pressed. */
document.addEventListener("click",e=>{if(!reviewRun||reviewRun.show||!e.target.closest(".rv-card")||e.target.closest("button,a,img")||document.querySelector("[data-review-pick]")||String(getSelection()||""))return;handleAction("review-reveal");});
document.addEventListener("click",e=>{const b=e.target.closest("[data-review-lang]");if(!b)return;reviewLang=b.dataset.reviewLang;reviewLimit=40;render(false);});
document.addEventListener("keydown",e=>{
 if(!reviewRun||!/^#\/?review/.test(location.hash)||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.("input,textarea,select,dialog"))return;
 if((e.key===" "||e.key==="Enter")&&!reviewRun.show&&reviewRun.index<reviewRun.keys.length){if(e.target.closest?.("button,a")&&!e.target.closest('[data-do="review-reveal"]'))return;e.preventDefault();handleAction("review-reveal");}
 else if(!reviewRun.show&&/^[1-9]$/.test(e.key)){const b=document.querySelector('[data-review-pick="'+(e.key-1)+'"]');if(b){e.preventDefault();b.click();}}
 else if(reviewRun.show&&["1","2","3"].includes(e.key)){e.preventDefault();reviewRate(["again","hard","good"][e.key-1]);}
});

/* ---------- badges ---------- */
/* Each badge: id, name, what it takes, the number in the medal, its metal, and [so far, needed]. */
const TONE={bronze:["#e8b48c","#a8643a"],silver:["#dfe5e8","#8695a0"],gold:["#f6d98a","#c08a2c"],green:["#a9cdb8","#3f7560"]};
function badgeList(){
 const st=streak(),book=Object.entries(state.book||{}),units=book.filter(([k])=>/\/\d+$/.test(k)).length,perfect=book.filter(([k,r])=>r?.n>=5&&r.s===r.n).length,known=Object.values(state.cards).filter(v=>(v.stage||0)>=4).length;
 const items=finishedLangs(),pass=Object.values(state.lt||{}).flat().filter(r=>r?.pass).length,B=globalThis.PolyglotBook,books=B?LANG_CODES.reduce((n,c)=>n+B.available(c).filter(l=>B.progress(c,l).pct>=100).length,0):0;
 const langs=LANG_CODES.filter(c=>items.includes(c)).length,best=Math.max(st.now,st.best);
 return [["first","첫걸음","첫 학습 완료","1","bronze",items.length,1],["s3","3일 연속","3일 연속 학습","3","bronze",best,3],["s7","일주일 연속","7일 연속 학습","7","silver",best,7],["s30","한 달 연속","30일 연속 학습","30","gold",best,30],
  ["u10","열 과 완주","교재 10개 단원 완료","10","bronze",units,10],["u50","쉰 과 완주","교재 50개 단원 완료","50","silver",units,50],["u100","백 과 완주","교재 100개 단원 완료","100","gold",units,100],
  ["p1","만점","단원 문제 만점","★","green",perfect,1],["k20","단단한 기억","카드 20장 외우기","20","silver",known,20],["t1","레벨 합격","레벨 테스트 합격","✓","green",pass,1],["b1","책 한 권","교재 한 권 모두 완료","1","gold",books,1],["l2","두 언어","두 언어로 학습","2","green",langs,2]
 ].map(([id,name,how,mark,tone,n,need])=>({id,name,how,mark,tone,n:Math.min(n,need),need,got:n>=need}));
}
function medal(b){const [a,z]=b.got?TONE[b.tone]:["#efede8","#cfccc4"],g="md-"+(b.got?b.tone:"off");
 return '<svg class="medal" viewBox="0 0 80 92" aria-hidden="true"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+z+'"/></linearGradient></defs><path d="m25 56-9 32 13-6 8 9 7-28zM55 56l9 32-13-6-8 9-7-28z" fill="'+(b.got?"#b94e38":"#dedbd3")+'"/><path d="m40 3 8 5 9-2 5 8 9 3v9l6 7-6 7v9l-9 3-5 8-9-2-8 5-8-5-9 2-5-8-9-3v-9l-6-7 6-7v-9l9-3 5-8 9 2z" fill="url(#'+g+')"/><circle cx="40" cy="33" r="21" fill="'+(b.got?"#fffdf8":"#f8f7f4")+'"/><circle cx="40" cy="33" r="17.5" fill="none" stroke="'+z+'" stroke-opacity=".45"/><text x="40" y="'+(b.mark.length>2?38.5:40)+'" text-anchor="middle" font-size="'+(b.mark.length>2?15:20)+'" font-weight="750" fill="'+(b.got?z:"#b9b6ad")+'">'+b.mark+'</text></svg>';}
/* The unearned badge closest to done. */
const nextBadge=()=>badgeList().filter(b=>!b.got).sort((a,b)=>b.n/b.need-a.n/a.need)[0];
/* New badges are noted with their day and shown once. What was earned before badges existed is noted without a card. */
let waiting=null;/* a badge earned in the middle of a unit or test waits for the next menu page, so it covers nothing being read */
function checkBadges(){
 if(!viewer)return;const first=!state.badges,got=state.badges||(state.badges={}),fresh=badgeList().filter(b=>b.got&&!got[b.id]);
 if(!fresh.length&&!first)return;fresh.forEach(b=>got[b.id]=todayKey());persist();if(first&&fresh.length>1)return;
 const b=fresh[fresh.length-1];if(!b)return;if(studyOf(currentRoute))waiting=b;else cheer(b);
}
addEventListener("hashchange",()=>{if(waiting)setTimeout(()=>{if(waiting&&!studyOf(currentRoute)){cheer(waiting);waiting=null;}},500);});
function cheer(b){
 document.querySelector(".cheer")?.remove();
 const n=document.createElement("div");n.className="cheer";n.setAttribute("role","status");
 n.innerHTML=medal(b)+'<div><small>새 배지를 받았습니다</small><b>'+b.name+'</b><span>'+b.how+'</span></div><a href="#records">보기</a>';document.body.append(n);n.addEventListener("click",()=>n.remove());setTimeout(()=>n.remove(),4200);
}

/* ---------- growth (#records) ---------- */
/* The road through the levels of one language: finished levels, the open one with its progress, and those ahead. */
function journey(c){
 const L=globalThis.PolyglotLock,B=globalThis.PolyglotBook,lv=L?.levels(c)||[];if(!lv.length)return "";
 const at=viewer.role==="member"?L.open(c):L.auto(c,state),b=L.book(c,at),cs=b?null:L.course(c,at),done=b?b.units+b.reviews+Math.min(b.tests,b.testsTotal):cs?.done||0,total=b?b.unitsTotal+b.reviewsTotal+b.testsTotal:cs?.total||0,pct=total?Math.min(100,Math.round(100*done/total)):0,last=at===lv.length-1,n=nextStudy(c);
 return '<section class="panel jr" style="--course-color:'+LMETA[c].color+'"><div class="jr-top"><div><small>'+esc(LMETA[c].name)+'</small><h2><span>'+esc(L.name(c,at))+'</span> <span>도전 중</span></h2><p>'+(last?'<span>마지막 레벨입니다. '+(total-done)+'개를 더 마치면 완주합니다.</span>':'<span>'+(total-done)+'개를 더 마치면 다음 레벨이 열립니다.</span>')+'</p></div><div class="jr-ring" style="--p:'+pct+'"><b>'+pct+'%</b></div></div>'+
 '<ol class="jr-road">'+lv.map((x,i)=>'<li class="'+(i<at?"done":i===at?"now":"")+'"><i>'+(i<at?ic("check",15):"")+'</i><span>'+esc(L.name(c,i))+'</span></li>').join("")+'</ol>'+(n?'<div class="jr-act">'+primary(n.btn,n.href.slice(1))+'</div>':'')+'</section>';
}
function weekCompare(items){
 const mon=todayKey(getWeek()[0]),prev=todayKey(dayShift(-7,getWeek()[0])),now=items.filter(x=>x.d>=mon).length,before=items.filter(x=>x.d>=prev&&x.d<mon).length;
 return [now,before,now>before?"지난주보다 "+(now-before)+"개 더 했습니다":now&&now===before?"지난주와 같습니다":before?"지난주 기록까지 "+(before-now)+"개":"이번 주 첫 학습을 시작해 보세요"];
}
/* What has been earned and what comes next; the rest unfolds. */
const wallOf=(l,n)=>'<ul>'+l.slice(0,n).join("")+'</ul>'+(l.length>n?'<details class="bw-more"><summary>'+"<span>배지 모두 보기</span>"+ic("down",15)+'</summary><ul>'+l.slice(n).join("")+'</ul></details>':'');
function badgeWall(){
 const all=badgeList(),got=all.filter(b=>b.got).length;
 return '<section class="panel bw"><div class="bw-head"><h2>배지</h2><b>'+got+' / '+all.length+'</b></div>'+wallOf(all.sort((a,b)=>b.got-a.got||b.n/b.need-a.n/a.need).map(b=>'<li class="'+(b.got?"got":"")+'">'+medal(b)+'<b>'+b.name+'</b><small>'+b.how+'</small>'+(b.got?'<em>'+esc(state.badges?.[b.id]||"")+'</em>':'<span class="bar"><i style="width:'+Math.round(100*b.n/b.need)+'%"></i></span><em>'+b.n+' / '+b.need+'</em>')+'</li>'),Math.max(6,Math.ceil(got/3)*3))+'</section>';
}

const recordOpen=new Set();
function heatmap(){
 const weeks=18,off=(new Date().getDay()+6)%7,start=dayShift(-off-7*(weeks-1)),today=todayKey();let cells="",n=0;
 for(let i=0;i<weeks*7;i++){const k=todayKey(dayShift(i,start)),v=state.activity[k]||0;if(v)n++;
  cells+=k>today?'<i class="off"></i>':'<i class="h'+(v>=16?4:v>=8?3:v>=3?2:v?1:0)+(k===today?" now":"")+'" title="'+k+'"></i>';}
 return '<section class="panel record-panel">'+titleBlock("학습 달력","최근 18주 동안 학습한 날입니다. 색이 진할수록 많이 공부한 날입니다.")+
  '<div class="heat" role="img" aria-label="최근 18주 동안 '+n+'일 학습">'+cells+'</div><div class="heat-key" aria-hidden="true"><span>적게</span><i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>많이</span></div></section>';
}
/* The language of each finished piece of work; needs no lesson data, unlike the list below. */
function finishedLangs(){
 return [...Object.keys(state.done).map(()=>"ja"),...Object.entries(state.book||{}).filter(([,r])=>r?.d).map(([k])=>k.split("/")[0]),...Object.entries(state.lang||{}).filter(([,s])=>s?.done).map(([k])=>k.split(":")[0]),
  ...Object.entries(state.studio||{}).filter(([k,d])=>d&&k.startsWith("done:")).map(([k])=>/^(ko|en|zh)-/.exec(k.slice(5))?.[1]||"ja")];
}
/* Finished work of every kind, newest first. */
function finishedItems(){
 const out=[],day=x=>String(x||"").slice(0,10);
 for(const [k,d] of Object.entries(state.done))if(itemFor(k))out.push({lang:"ja",d:day(d),t:itemFor(k).title,k:badge(k.split("-")[0]),href:"#"+lessonRoute(k)});
 for(const [k,r] of Object.entries(state.book||{})){const [l,lv,no]=k.split("/"),info=(globalThis.PolyglotBookIndex||{})[l+"/"+lv];if(!info||!r?.d)continue;
  const unit=/^\d+$/.test(no);out.push({lang:l,d:day(r.d),t:unit?no+"과 · "+(info.titles?.[no-1]||""):(no[0]==="r"?"복습 ":"모의고사 ")+no.slice(1),k:info.title,href:"#book/"+k,s:r.n?r.s+" / "+r.n:""});}
 for(const [k,s] of Object.entries(state.lang||{})){const [l,t,i]=k.split(":"),x=(globalThis.KOTOBA_LANG||{})[l]?.[t]?.[i];if(x&&s?.done)out.push({lang:l,d:day(s.done),t:x.title,k:LMETA[l]?.name||"",href:"#"+l+"/"+t+"/"+i});}
 for(const [k,d] of Object.entries(state.studio||{}))if(k.startsWith("done:")&&d){const id=k.slice(5),l=/^(ko|en|zh)-/.exec(id)?.[1]||"ja",x=globalThis.KotobaStudio?.lessonInfo?.(l,id);if(x?.title)out.push({lang:l,d:day(d),t:x.title,k:LMETA[l].name,href:"#studio/"+(l==="ja"?"":l+"/")+"lesson/"+encodeURIComponent(id)});}
 return out.sort((a,b)=>b.d.localeCompare(a.d));
}
function recordLang(c){
 const m=LMETA[c],s=langStats(c),B=globalThis.PolyglotBook,LT=globalThis.PolyglotLT,books=B?B.available(c):[],bk=B?.nextBook(c);
 const row=(href,t,done,total)=>'<div class="progress-row"><a href="'+href+'">'+t+'</a><div class="bar"><i style="width:'+(total?100*done/total:0)+'%"></i></div><small>'+done+' / '+total+'</small></div>';
 return '<details class="panel rec-lang" data-rec="'+c+'" style="--course-color:'+m.color+';--lang-color:'+m.color+'"'+(recordOpen.has(c)?" open":"")+'><summary><i class="lc-glyph" lang="'+m.attr+'" aria-hidden="true">'+esc(m.glyph)+'</i><span class="grow"><b>'+esc(m.name)+'</b><small>'+(bk?'<span>'+esc(bk.exam==="HSK"?bk.label:bk.exam+" "+bk.label)+'</span> <span>교재</span> '+bk.pct+'% · ':'')+'<span>'+s.done+' / '+s.total+' 레슨 완료</span></small></span><span class="bar"><i style="width:'+s.pct+'%"></i></span>'+ic("down",17)+'</summary><div class="rec-body">'+
  (books.length?'<h3>교재 진도</h3>'+books.map(l=>{const p=B.progress(c,l);return row("#book/"+c+"/"+l,esc(B.label(c,l)),p.done,p.total);}).join(""):'')+
  '<h3>레슨 진도</h3>'+(c==="ja"?Object.keys(COURSES).map(k=>row("#"+(LEVELS.includes(k)?"courses/"+k:k),badge(k),courseDone(k),DATABASE[k]?.length||0)).join(""):'')+s.parts.filter(p=>c!=="ja"||p.label==="장면 레슨").map(p=>row("#"+c,esc(p.label),p.done,p.total)).join("")+
  (LT?.has(c)?'<h3>레벨 테스트</h3>'+LT.table(c):'')+'</div></details>';
}
function records(){
 const st=streak(),list=finishedItems(),wk=weekCount(),[now,,versus]=weekCompare(list);
 return pageHead("나의 성장","")+journey(currentLang(currentRoute))+
 '<div class="stat-grid rec-stats">'+[[FLAME,"연속 학습",st.now+"일","최고 기록 "+st.best+"일"],[ic("target",22),"이번 주 완료",now+"개",versus],[ic("book",22),"지금까지 완료",list.length+"개","누적 학습일 "+st.days+"일"],...(globalThis.PolyglotTime?[[ic("clock",22),"이번 주 공부 시간",PolyglotTime.text(PolyglotTime.week(state.time,true)),"오늘 "+PolyglotTime.text(PolyglotTime.sum(state.time,d=>d===todayKey(),true))]]:[])].map(a=>'<div class="panel stat">'+a[0]+'<p>'+a[1]+'</p><h2>'+a[2]+'</h2><small>'+a[3]+'</small></div>').join("")+'</div>'+badgeWall()+heatmap()+
 '<section class="rec-langs">'+titleBlock("언어별 진도","언어를 누르면 교재, 레슨, 레벨 테스트 결과를 자세히 볼 수 있습니다.")+LANG_CODES.map(recordLang).join("")+'</section>'+(globalThis.PolyglotMonthly?.row()||"")+(globalThis.PolyglotCert?.wall()||"")+
 '<section class="panel list-panel"><div class="table-head"><h2>최근 완료한 학습</h2></div>'+(list.length?list.slice(0,10).map(x=>'<a class="lesson-row" href="'+attr(x.href)+'"><span class="row-num finished">'+ic("check",16)+'</span><span class="grow"><small>'+esc(x.k)+'</small><b>'+esc(x.t)+'</b></span>'+(x.s?'<em class="rec-score">'+x.s+'</em>':'')+'<span class="duration">'+esc(x.d)+'</span>'+ic("chev",16)+'</a>').join(""):'<p class="empty-small">첫 학습을 완료하면 여기에 기록됩니다.</p>')+'</section>';
}
document.addEventListener("toggle",e=>{const c=e.target.dataset?.rec;if(c)recordOpen[e.target.open?"add":"delete"](c);},true);

/* ---------- navigation on the phone and in study mode ---------- */
function tabbar(route){
 const code=currentLang(route),due=dueCount(),place=menuPlace(route),on=["home","book","practice","review"].includes(place)?place:"menu";
 const a=(k,href,icon,t,extra="")=>'<a href="#'+href+'" class="'+(on===k?"on":"")+'"'+(on===k?' aria-current="page"':'')+'>'+ic(icon,22)+'<span>'+t+'</span>'+extra+'</a>';
 return '<nav class="tabs-bottom" aria-label="빠른 메뉴">'+a("home",code,"home","홈")+a("book","book/"+code,"textbook","교재")+a("practice","practice/"+code,"headphones","연습")+a("review","review","repeat","복습",'<em class="nav-badge"'+(due?'':' hidden')+'>'+(due>99?"99+":due)+'</em>')+
 '<button type="button" data-do="menu" class="'+(on==="menu"?"on":"")+'" aria-controls="sidebar" aria-expanded="false">'+ic("menu",22)+'<span>전체</span></button></nav>';
}
/* Study mode: units, lessons and tests hide the menu; a slim bar leads back to the list they belong to.
   Returns [where back goes, its name], or null for ordinary pages. */
function studyOf(route){
 const [p,a,b,c,d]=route.split("/"),B=globalThis.PolyglotBook;
 if(p==="review")return reviewRun?["review","복습 노트"]:null;
 if(p==="book"&&b&&c)return ["book/"+a+"/"+b,(a==="zh"?"":({ja:"JLPT",ko:"TOPIK",en:"TOEIC"}[a]||"")+" ")+(B?.label(a,b)||b)+" 교재"];
 if(p==="lesson"&&b)return LEVELS.includes(a)?["courses/"+a,"JLPT "+a]:[a,COURSES[a]?.[0]||""];
 if((p==="en"||p==="zh"||p==="ko")&&a&&b!=null&&/^\d+$/.test(b))return [p+"/"+a,LMETA[p].name+" 코스"];
 if(p==="lt"&&b&&c)return ["lt/"+a,"레벨 테스트"];
 if(p==="place")return ["lt/"+a,"레벨 테스트"];
 if(p==="bank"&&b&&c)return ["bank/"+a+(b==="-"?"":"/"+b),"유형별 문제"];
 if(p==="hear"&&c&&globalThis.PolyglotPlus)return [p+"/"+a+"/"+b,PolyglotPlus.kinds.hear[0]];
 if(globalThis.PolyglotPlus?.has(p)&&(["oral","life","photo","real","msg","branch","job","comic","hear"].includes(p)?b:c))return [["read","write","trap","near","onom"].includes(p)?p+"/"+a+"/"+b:p+"/"+a,PolyglotPlus.kinds[p][0]];
 if(b&&c&&globalThis.PolyglotTools?.has(p)&&p!=="grammar")return [p==="words"&&d?p+"/"+a+"/"+b+"/"+c:p+"/"+a+"/"+b,PolyglotTools.tools[p][0]];
 if(p==="studio"){const x=["ko","en","zh"].includes(a)?[a+"/",b]:["",a];if(x[1]==="lesson")return ["studio/"+x[0]+"courses","장면 레슨"];}
 return null;
}
/* Study mode has no menu, so its bar and a running review carry a way home (the home of the language being studied). */
const homeButton=()=>'<a href="#'+currentLang(currentRoute)+'" class="study-home" aria-label="홈으로" title="홈으로">'+ic("home",18)+'</a>';
const studyBar=s=>'<header class="study-bar"><a href="#'+attr(s[0])+'" class="study-back">'+ic("left",18)+'<span>'+esc(s[1])+'</span></a><span class="study-side">'+homeButton()+'<button class="spd-chip" data-do="speed" aria-label="듣기 속도" aria-expanded="false" aria-controls="spd-pop">'+ic("volume",16)+'<span class="spd-chip-val">'+speechRate().toFixed(1)+'×</span></button></span></header>';
/* Only one language menu or none is open; a click elsewhere closes it. */
document.addEventListener("click",e=>{document.querySelectorAll(".lang-pick[open]").forEach(x=>{if(!x.contains(e.target)||e.target.closest("a"))x.open=false;});});

/* ---------- handing in a test ---------- */
/* Asks once before a test is handed in, with the numbers of the questions still open; a number leads to its question. */
let handIn=null;
function askSubmit(done){
 const open=[...document.querySelectorAll("#main .bk-qs>li")].map((li,i)=>[li,i+1]).filter(([li])=>li.querySelector(".bk-opt")&&!li.querySelector(".bk-opt.chosen"));handIn={done,open};
 openDialog('<div class="sb"><div class="modal-top"><h2>'+(open.length?"풀지 않은 문제가 있습니다":"제출할까요?")+'</h2><button type="button" class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div>'+(open.length?'<p>'+'<span>'+open.length+'문제가 남았습니다. 번호를 누르면 그 문제로 갑니다.</span></p><div class="sb-nos">'+open.map(([,n],i)=>'<button type="button" data-sb="'+i+'">'+n+'</button>').join("")+'</div>':'<p>모든 문제에 답했습니다. 제출하면 채점하고 해설을 보여 드립니다.</p>')+'<div class="group"><button type="button" class="btn" data-dismiss>계속 풀기</button><button type="button" class="btn primary" data-sb="go">제출하기</button></div></div>');
}
/* Every question number of the test on the page; a number goes to its question, the answered ones are filled in. */
document.addEventListener("click",e=>{
 if(!e.target.closest?.("[data-exam-nos]"))return;
 const open=[...document.querySelectorAll("#main .bk-qs>li")].filter(li=>li.querySelector(".bk-opt")).map((li,i)=>[li,i+1]);handIn={done(){},open};
 openDialog('<div class="sb"><div class="modal-top"><h2>문제 번호판</h2><button type="button" class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div><p>번호를 누르면 그 문제로 갑니다. 색이 칠해진 번호는 답을 고른 문제입니다.</p><div class="sb-nos sb-all">'+open.map(([li,n],i)=>'<button type="button" data-sb="'+i+'"'+(li.querySelector(".bk-opt.chosen")?' class="on"':'')+'>'+n+'</button>').join("")+'</div></div>');
});
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-sb]");if(!b||!handIn)return;const h=handIn;handIn=null;closeDialog();if(b.dataset.sb==="go"){h.done();return;}
 const li=h.open[b.dataset.sb]?.[0];if(!li)return;li.scrollIntoView({block:"center"});li.classList.add("sb-here");setTimeout(()=>li.classList.remove("sb-here"),1800);li.querySelector(".bk-opt")?.focus({preventScroll:true});
});
/* ---------- search ---------- */
const flat=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[\s·.,!?~()\-]/g,"");
const CODES_READY=()=>LANG_CODES.every(PolyglotPacks.has);
let searchItems=[],searchShown=[],searchAt=0;
/* What people type when they look for a function rather than a lesson: [route, icon, name, other words for it]. */
const FUNCTIONS=[["homework","pen","숙제","과제 homework assignment 宿題 课题 作业"],["!settings","settings","학습 설정","설정|settings|환경설정|화면 언어|언어 바꾸기|language|이름|로그아웃|log out|logout|sign out|비밀번호|password|다크모드|다크 모드|dark mode|라이트|알림|학습 알림|reminder|notification|해설 언어|속도|speed|設定|设置"],
 ["display","brush","화면 꾸미기","글자 크기|글꼴|폰트|테마|줄 간격|font|text size|theme|appearance|文字サイズ|字号"],["review","bookmarked","복습 노트","틀린 문제|오답|오답 노트|저장한 단어|복습 카드|mistakes|wrong answers|missed questions|saved words|flashcards|間違えた問題|错题"],
 ["review/tests","target","시험 기록","성적|점수|시험 결과|결과|score|results|grades|成績|成绩"],["records","chart","나의 성장","배지|뱃지|연속 학습|통계|공부 시간|진도|badges|streak|progress|statistics|バッジ|徽章"],
 ["monthly/me","chart","월간 학습 보고서","보고서|리포트|report"],["asks","chat","내 질문","질문|질문하기|선생님께 질문|답변|ask|question|質問|提问"],["download","download","앱 설치","설치|어플|install|app|アプリ|安装"],["help","info","사용 방법","도움말|문의|질문|신고|사용법|help|faq|how to|ヘルプ|帮助"]],
 STAFF=[["admin","list","회원 관리","학생 관리|승인|가입 신청|members|students"],["homework","pen","숙제 관리","숙제 내기|give homework"],["fixes","pen","쓰기 첨삭","첨삭|corrections"],["asks","chat","학생 질문","질문|답변|questions"],["classes","list","반과 공지","공지|반|notice|classes"],["reports","flag","신고된 문제","신고|reports"]];
function searchIndex(){
 const out=[],tr=t=>globalThis.PolyglotI18n?.tr?.(t)||t,add=(lang,k,t,route,icon,extra="",more)=>out.push({lang,k,t,route,icon,key:flat([lang?LMETA[lang].name+LMETA[lang].eng:"",k,t,tr(t),extra].join(" ")),head:flat(t),...more});
 for(const [r,i,t] of [["home","home","홈"],["review","bookmarked","복습 노트"],["records","chart","나의 성장"],["monthly/me","chart","월간 학습 보고서"],["download","download","앱 설치"],["help","info","사용 방법"]])add("","메뉴",t,r,i,"",{plain:1});
 for(const [r,i,t,w] of [...FUNCTIONS.filter(x=>!["homework","asks"].includes(x[0])||viewer?.role==="member"),...(viewer?.role==="owner"?STAFF:viewer?.role==="teacher"?STAFF.slice(0,4):[])])add("","메뉴",t,r,i,w,{fn:1,alias:[...w.split("|"),tr(t)].map(flat)});
 for(const c of LANG_CODES)if(globalThis.PolyglotLT?.has(c)){add(c,"메뉴","레벨 테스트","lt/"+c,"target","실력 시험|level test",{fn:1,alias:["leveltest","시험"]});if(globalThis.PolyglotPlace)add(c,"메뉴","진단 테스트","place/"+c,"target","placement",{fn:1,alias:["진단","placement","placementtest"]});}
 for(const c of LANG_CODES){for(const [r,i,t] of LANG_MENU[c])add(c,"메뉴",t,r,i);add(c,"연습","이어 듣기","listen/"+c,"play");add(c,"연습","그림으로 배우기","view/"+c,"image");if(globalThis.PolyglotLT?.has(c))for(const [k,v] of Object.entries(globalThis.PolyglotTools?.tools||{}))add(c,"연습",v[0],k+"/"+c,v[2]);for(const [k,v] of Object.entries(globalThis.PolyglotPlus?.kinds||{}))if(PolyglotPlus.of(k,c))add(c,"연습",v[0],k+"/"+c,v[2],{oral:"오픽 토익 스피킹 HSKK",life:"EPS-TOPIK 사회통합프로그램",write:"작문 라이팅",kanji:"칸지 훈음 획순",idiom:"사자성어 숙어",story:"소설 연재",real:"메뉴판 안내문 영수증 계약서",msg:"카톡 문자 이메일 존댓말",branch:"상황극 롤플레이",job:"업무 직장 알바",trap:"콩글리시 가짜 동족어 오류",near:"유의어 뉘앙스 차이",onom:"의성어 의태어 양사 조수사 단위",note:"핵심 정리 시험 직전 인쇄"}[k]||"");if(globalThis.PolyglotBank)add(c,"연습","유형별 문제","bank/"+c,"list","문제은행");if(globalThis.PolyglotLT?.has(c))for(const t of PolyglotLT.tests(c))add(c,"레벨 테스트",t.name+" 레벨 테스트","lt/"+c+"/"+t.id,"target");}
 for(const [k,b] of Object.entries(globalThis.PolyglotBookIndex||{})){
  add(b.lang,"교재",b.title,"book/"+k,"textbook");(b.titles||[]).forEach((t,i)=>add(b.lang,b.title,(i+1)+"과 · "+t,"book/"+k+"/"+(i+1),"textbook"));
  for(let i=1;i<=b.tests;i++)add(b.lang,b.title,"모의고사 "+i,"book/"+k+"/t"+i,"clock");}
 for(const [c,list] of Object.entries(DATABASE))list.forEach((l,i)=>add("ja",badge(c),l.title,lessonRoute(keyFor(c,i)),"map",l.goal));
 for(const [c,sets] of Object.entries(globalThis.KOTOBA_LANG||{}))for(const [t,list] of Object.entries(sets||{}))if(Array.isArray(list))list.forEach((l,i)=>add(c,(LMETA[c]?.name||"")+" 코스",l.title,c+"/"+t+"/"+i,"map",l.goal));
 for(const c of LANG_CODES)for(const l of globalThis.KotobaStudio?.lessonList?.(c)||[])add(c,"장면 레슨",l.title,"studio/"+(c==="ja"?"":c+"/")+"lesson/"+encodeURIComponent(l.id),"layers",l.level+" "+l.track);
 return out;
}
function searchRows(q){
 /* 토픽, 토익: the names of the exams as they are said */
 q=q.replace(/토픽/g,"TOPIK").replace(/토익/g,"TOEIC");
 const words=q.trim().split(/\s+/).map(flat).filter(Boolean),code=currentLang(currentRoute);
 if(!words.length)return searchItems.filter(x=>x.k==="메뉴"&&!x.fn&&(x.lang===code||!x.lang)).slice(0,14);
 const all=flat(q);
 /* A function found by another word for it comes first; its plain menu line would say the same again. */
 const hit=x=>x.alias?.some(w=>w===all||all.length>1&&w.startsWith(all)),fns=new Set(searchItems.filter(x=>x.fn&&(hit(x)||words.every(w=>x.key.includes(w)))).map(x=>x.route));
 return searchItems.filter(x=>(hit(x)||words.every(w=>x.key.includes(w)))&&!(x.plain&&fns.has(x.route))).map(x=>({x,s:(x.head===all||hit(x)?0:x.head.startsWith(all)?1:x.head.includes(all)?2:3)+(x.lang===code?0:.5)+(x.k==="메뉴"?-.2:0)})).sort((a,b)=>a.s-b.s).slice(0,30).map(r=>r.x);
}
function searchPaint(){
 const box=document.querySelector("#sr-list"),q=document.querySelector("#sr-input")?.value||"";if(!box)return;
 searchShown=searchRows(q);searchAt=0;
 const locked=x=>viewer?.role==="member"&&globalThis.PolyglotLock?.check(x.route);
 box.innerHTML=searchShown.length?(q.trim()?'':'<p class="sr-title">바로 가기</p>')+searchShown.map((x,i)=>'<a class="sr-item'+(i?'':' at')+'" id="sr-'+i+'" role="option" aria-selected="'+!i+'" '+(x.route[0]==="!"?'href="#" data-do="'+x.route.slice(1)+'"':'href="#'+attr(x.route)+'" data-dismiss')+(x.lang?' style="--lang-color:'+LMETA[x.lang].color+'"':'')+'><span class="sr-icon">'+ic(x.icon,17)+'</span><span class="grow"><b>'+x.t.split(" · ").map(t=>'<span>'+esc(t)+'</span>').join(" · ")+'</b><small>'+(x.lang?'<span>'+esc(LMETA[x.lang].name)+'</span> · ':'')+'<span>'+esc(x.k)+'</span></small></span>'+(locked(x)?PolyglotLock.icon:'')+'</a>').join(""):'';
 const code=currentLang(currentRoute);if(q.trim())box.innerHTML+=[["list","단어장에서 찾기","words"],["search","문법 사전에서 찾기","grammar"]].map(([i,t,k])=>'<button type="button" class="sr-item sr-more" data-find="'+k+'"><span class="sr-icon">'+ic(i,17)+'</span><span class="grow"><b translate="no">'+esc(q.trim())+'</b><small><span>'+esc(LMETA[code].name)+'</span> · <span>'+t+'</span></small></span></button>').join("");
}
/* The word book or the grammar pages, already filled in with what was typed. */
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-find]");if(!b)return;const q=document.querySelector("#sr-input").value.trim();closeDialog();lookUp(b.dataset.find,q,currentLang(currentRoute));
});
function lookUp(kind,q,c){
 const words=kind==="words",id=words?"#ks-word-search":"#tl-gq",to=words?"studio/"+(c==="ja"?"":c+"/")+"words":"grammar/"+c;go(to);
 let n=0;const t=setInterval(()=>{const i=document.querySelector(id);if(i&&location.hash==="#"+to){clearInterval(t);i.value=q;i.dispatchEvent(new Event("input",{bubbles:true}));}else if(++n>80)clearInterval(t);},150);
}
async function openSearch(){
 if(!viewer||document.querySelector("#modal").open)return;
 globalThis.KotobaStudio?.ensure?.(currentLang(currentRoute));searchItems=searchIndex();
 openDialog('<div class="sr"><div class="sr-box">'+ic("search",19)+'<input id="sr-input" type="search" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="sr-list" placeholder="단어, 단원, 메뉴 검색" aria-label="단어, 단원, 메뉴 검색"><button class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div><div id="sr-dict" class="sr-dict" aria-live="polite"></div><div id="sr-list" role="listbox" aria-label="검색 결과"></div></div>');
 const d=document.querySelector("#modal");d.classList.add("search-modal");d.addEventListener("close",()=>d.classList.remove("search-modal"),{once:true});
 searchPaint();document.querySelector("#sr-input").focus();
 /* Languages that are not loaded yet join the results when they come. */
 if(!CODES_READY())PolyglotPacks.all().then(()=>{if(document.querySelector("#sr-input")){searchItems=searchIndex();searchPaint();}});
}
/* The dictionary answers above the other results: the language being studied, or Japanese when kana was typed. */
let dictTurn=0;
async function searchDict(){const q=document.querySelector("#sr-input").value.trim(),n=++dictTurn,c=currentLang(currentRoute)||"ko",out=globalThis.PolyglotTap?await PolyglotTap.look(/[ぁ-んァ-ヶ]/.test(q)?"ja":c,q):"",box=document.querySelector("#sr-dict");if(n===dictTurn&&box)box.innerHTML=out;}
document.addEventListener("input",e=>{if(e.target.id==="sr-input"){searchPaint();searchDict();}});
document.addEventListener("keydown",e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){if(viewer){e.preventDefault();openSearch();}return;}
 if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.("input,textarea,select,[contenteditable]")){if(viewer&&!document.querySelector("#modal").open){e.preventDefault();openSearch();}return;}
 if(e.target.id!=="sr-input"||e.isComposing)return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!searchShown.length)return;const all=document.querySelectorAll(".sr-item");
  all[searchAt]?.classList.remove("at");all[searchAt]?.setAttribute("aria-selected","false");searchAt=(searchAt+(e.key==="ArrowDown"?1:-1)+all.length)%all.length;all[searchAt].classList.add("at");all[searchAt].setAttribute("aria-selected","true");all[searchAt].scrollIntoView({block:"nearest"});e.target.setAttribute("aria-activedescendant","sr-"+searchAt);}
 else if(e.key==="Enter"){e.preventDefault();document.querySelectorAll(".sr-item")[searchAt]?.click();}
});

/* The small lecture window's "back" button returns to the lecture step of the unit (lecture.js, book.js). */
document.addEventListener("click",e=>{if(e.target.closest(".lec-back"))globalThis.PolyglotBook?.step("lecture");});
