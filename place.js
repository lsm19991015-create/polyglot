"use strict";
/* Placement test: a few textbook questions that move up or down a level with the answers, then the level to start from.
     #place/<lang>   start, the running test and the result
   A level gets three questions; one or two right are not clear, so it gets two more, and three of five two more again.
   All three, four of five or five of seven pass the level (guessing alone reached three of five too often: in a simulation of
   learners of a known level this finds the right one in 88 of 100 cases, before it was 79).
   The test ends where a passed level meets one that is not passed; under ten questions, those two levels are asked
   further (five each) to be sure. It never has more than 15 questions.
   Questions: place/<lang>.json (place/build.cjs). A running test is not kept; the last result is:
   state.place["<lang>"] = {l: level to start from, d: date, r: {"<level>": [right, asked]}}. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},MAX=15,EXAM={ja:"JLPT ",ko:"TOPIK ",en:"TOEIC ",zh:""};
const NT=lang=>lang==="ko"?' translate="no"':"",ui=()=>globalThis.PolyglotI18n?.lang||"ko";
/* Korean questions carry their instruction and explanation in every language of the site. */
const say=v=>v&&typeof v==="object"&&!Array.isArray(v)?v[ui()]||v.en:v;
const B=()=>globalThis.PolyglotBook,L=()=>globalThis.PolyglotLock,name=(lang,l)=>EXAM[lang]+B().label(lang,l);
const H=(t,sub)=>'<header class="page-head"><div><h1>'+t+'</h1><p>'+sub+'</p></div></header>';
const DATA={};let failed="",run=null,shown=null;
document.addEventListener("polyglot:retry",()=>{failed="";});
function load(lang){
 if(DATA[lang])return;DATA[lang]="…";failed="";
 fetch("place/"+lang+".json").then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{DATA[lang]=d;},e=>{console.warn(e);delete DATA[lang];failed=lang;}).then(()=>{if(location.hash==="#place/"+lang)render(false);});
}
const ready=lang=>Array.isArray(DATA[lang]);
/* ---------- the test ---------- */
const passed=([ok,n])=>ok/n>.6,settled=r=>r&&(r[1]>=7||r[1]>=5&&r[0]!==3||r[1]===3&&(r[0]===3||r[0]===0));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function begin(lang,from){shown=null;run={lang,at:Math.min(from,DATA[lang].length-1),r:{},log:[],pick:null,left:DATA[lang].map(v=>mix(v.q))};ask();}
function ask(){run.pick=null;run.x=run.left[run.at].pop();}
function answer(p){
 const r=run.r[run.at]||(run.r[run.at]=[0,0]);r[1]++;if(p===run.x.a)r[0]++;run.log.push({x:run.x,p,at:run.at});
 if(run.log.length>=MAX)return finish();
 const to=next();if(to<0)return finish();run.at=to;
 ask();
}
/* The level to ask next, or -1 at the end. */
function next(){
 const r=run.r,last=run.left.length-1,known=Object.keys(r).map(Number);if(!settled(r[run.at]))return run.at;
 const ok=known.filter(i=>passed(r[i])),hi=ok.length?Math.max(...ok):-1,low=Math.min(...known);
 if(hi<0&&low>0)return low-1;if(hi>=0&&hi<last&&!r[hi+1])return hi+1;
 const more=run.log.length<10?[hi+1,hi].find(i=>r[i]&&r[i][1]<5):undefined;return more??-1;
}
/* The level to start from: the one above the highest passed level. */
function finish(){
 const {lang,r,log}=run,d=DATA[lang],ok=Object.keys(r).map(Number).filter(i=>passed(r[i])),at=Math.min(ok.length?Math.max(...ok)+1:0,d.length-1);
 (state.place||(state.place={}))[lang]={l:d[at].l,d:todayKey(),r:Object.fromEntries(Object.entries(r).map(([i,v])=>[d[i].l,v]))};persist();
 shown={lang,log};run=null;
}
/* ---------- pages ---------- */
const STARTS=[["처음 배웁니다","글자와 인사부터 시작합니다"],["조금 배웠습니다","기본 문장을 읽고 말할 수 있습니다"],["어느 정도 합니다","일상 대화와 짧은 글을 이해합니다"]];
function start(lang){
 const n=DATA[lang].length;
 return H(S(LMETA[lang].name)+" "+S("진단 테스트"),"짧은 문제로 어느 급수부터 시작하면 좋을지 알아봅니다.")+
  '<section class="panel pl-box"><h2>지금 실력을 골라 주세요</h2><div class="lv-list">'+STARTS.map(([t,s],i)=>'<button type="button" class="lv-row" data-pl="'+(i?"go":"new")+'" data-at="'+(i===1?1:Math.ceil(n/2))+'"><span class="grow"><b>'+t+'</b><small>'+s+'</small></span>'+ic("chev",15)+'</button>').join("")+'</div>'+
  '<p class="muted">'+S("문법과 어휘 문제가 많아야 "+MAX+"개 나오고, 답에 따라 난도가 바뀝니다.")+'</p></section>';
}
function question(){
 const {lang,x,pick,log}=run,no=log.length+1;
 return '<h1 class="sr-only">'+S(LMETA[lang].name)+" "+S("진단 테스트")+'</h1><section class="panel pl-box pl-q" data-no-furi><div class="pl-top"><b>'+S(no+"번째 문제")+'</b><span>'+S("최대 "+MAX+"문제")+'</span></div><span class="bar"><i style="width:'+Math.round(100*log.length/MAX)+'%"></i></span>'+
  '<p class="bk-qtext" lang="'+ATTR[lang]+'"'+NT(lang)+'>'+esc(say(x.q))+'</p><div class="bk-options"'+NT(lang)+'>'+x.o.map((o,i)=>'<button type="button" class="bk-opt'+(i===pick?" chosen":"")+'" data-pl="pick" data-at="'+i+'" aria-pressed="'+(i===pick)+'"><span class="bk-n">'+(i+1)+'</span><span lang="'+ATTR[lang]+'">'+esc(o)+'</span></button>').join("")+'</div>'+
  '<div class="pl-act"><button type="button" class="text-link" data-pl="skip">모르겠습니다</button><button type="button" class="btn primary" data-pl="next"'+(pick==null?" disabled":"")+'>다음'+ic("arrow",15)+'</button></div></section>';
}
function result(lang){
 const res=state.place[lang],all=L().levels(lang),i=all.indexOf(res.l),r=res.r||{},open=L().open(lang),lock=viewer.role==="member"&&i>open,top=i===all.length-1&&r[res.l]&&passed(r[res.l]);
 const bars=all.filter(l=>r[l]).map(l=>'<div class="pl-row"><span>'+esc(name(lang,l))+'</span><span class="bar"><i style="width:'+Math.round(100*r[l][0]/r[l][1])+'%"></i></span><b>'+r[l][0]+' / '+r[l][1]+'</b></div>').join("");
 const go=lock?open:i,first=!Object.keys(r).length;
 return H(S(LMETA[lang].name)+" "+S("진단 결과"),S(res.d))+
  '<section class="panel pl-box pl-res"><small>추천 급수</small><h2>'+esc(name(lang,res.l))+'</h2><p>'+(first?"첫 급수부터 차근차근 시작하세요.":top?"가장 높은 급수까지 풀 수 있습니다. 이 급수의 교재와 모의고사로 마무리하세요.":"이 급수의 교재부터 시작하면 알맞습니다.")+'</p>'+(bars?'<div class="pl-rows">'+bars+'</div>':'')+
  (first?'<p class="pl-lock">'+ic("letters",17)+'<span><span>글자를 아직 모르면 여기부터 시작하세요.</span> <a class="text-link" href="#script/'+lang+'">'+SCRIPT_NAME[lang]+'</a></span></p>':'')+
  (lock?'<p class="pl-lock">'+L().icon+'<span>'+S("지금 열린 급수는 "+name(lang,all[open])+"입니다.")+' <span>이 결과는 관리자에게 전달되며, 관리자가 추천 급수를 열어 줄 수 있습니다.</span></span></p>':'')+
  '<div class="pl-act"><button type="button" class="text-link" data-pl="again">다시 하기</button><span class="group"><button type="button" class="btn" data-pn="open">시험일 정하기</button>'+primary(lock?"열린 급수 공부하기":"교재 시작하기","book/"+lang+"/"+all[go])+'</span></div></section>'+
  (shown?.lang===lang?review(lang):"");
}
function review(lang){
 const N=NT(lang),at=lang==="ko"?' lang="'+ui()+'"':'';
 return '<h2 class="lt-review-head">정답과 해설</h2><section class="panel bk-sec"><ol class="bk-qs">'+shown.log.map(({x,p,at:lv},n)=>{
  const q={q:say(x.q),options:x.o,answer:x.a,explain:say(x.e)||"",from:"book/"+x.from},ok=p===x.a,W=globalThis.PolyglotWhy;let why=null;
  if(!ok&&p>=0&&W){const w=say(x.w)?.[p];why=w?{main:q.explain,why:w,word:""}:{...W.split(q,q.explain,p),word:""};}
  return '<li class="bk-q '+(ok?"good":"bad")+'" value="'+(n+1)+'" data-no-furi><small class="muted">'+esc(name(lang,DATA[lang][lv].l))+'</small><p class="bk-qtext" lang="'+ATTR[lang]+'"'+N+'>'+esc(q.q)+'</p><div class="bk-options"'+N+'>'+x.o.map((o,i)=>'<button type="button" class="bk-opt'+(i===x.a?" right":i===p?" wrong":"")+'" disabled><span class="bk-n">'+(i+1)+'</span><span lang="'+ATTR[lang]+'">'+esc(o)+'</span></button>').join("")+'</div>'+
   '<p class="bk-explain"><b>'+(ok?"정답입니다.":"정답은 "+(x.a+1)+"번입니다.")+'</b> <span'+at+'>'+esc(why?why.main:q.explain)+'</span>'+(why?W.box(x.o[p],p,why,at):"")+'</p>'+(globalThis.PolyglotReport?.button(q,p)||"")+'</li>';}).join("")+'</ol></section>';
}
function page(lang){
 if(!LANG_CODES.includes(lang)||!L()||!B())return home();
 if(!ready(lang)){if(failed===lang)return pageHead("진단 테스트","")+'<section class="panel pl-box"><p>문제를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</p><button type="button" class="btn" data-pl="load">다시 시도</button></section>';load(lang);return pageHead("진단 테스트","문제를 불러오는 중입니다…");}
 if(run?.lang===lang)return question();run=null;
 return state.place?.[lang]?.l&&shown!==false?result(lang):start(lang);
}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-pl]");if(!b||!location.hash.startsWith("#place/"))return;const k=b.dataset.pl,lang=location.hash.split("/")[1],n=Number(b.dataset.at);
 if(k==="pick"){run.pick=n;render(false);document.querySelectorAll("[data-pl=pick]")[n]?.focus();return;}
 if(k==="new"){(state.place||(state.place={}))[lang]={l:DATA[lang][0].l,d:todayKey(),r:{}};persist();shown=null;}
 else if(k==="go")begin(lang,n);
 else if(k==="skip")answer(-1);
 else if(k==="next"){if(run?.pick==null)return;answer(run.pick);}
 else if(k==="again")shown=false;
 render();
});
addEventListener("hashchange",()=>{if(!location.hash.startsWith("#place/")){run=null;shown=null;}});
/* Number keys choose, Enter goes on. */
document.addEventListener("keydown",e=>{
 if(!run||!location.hash.startsWith("#place/")||e.ctrlKey||e.metaKey||e.altKey||document.querySelector("dialog[open]"))return;
 const i=Number(e.key)-1;if(i>=0&&i<run.x.o.length){run.pick=i;render(false);}
 else if(e.key==="Enter"&&run.pick!=null&&!e.target.closest?.("a,button:not([data-pl=pick])")){e.preventDefault();answer(run.pick);render();}
});
/* ---------- where it is offered ---------- */
/* The language home shows it until the learner has begun: no textbook unit done, no level test, no result yet. */
function row(lang){
 const has=k=>Object.keys(state[k]||{}).some(x=>x.startsWith(lang+"/"));if(!L()||!B()||state.place?.[lang]||has("book")||has("lt"))return "";
 return '<a class="task" href="#place/'+lang+'"><span class="task-icon">'+ic("target",18)+'</span><span class="grow"><b>진단 테스트</b><small>어느 급수부터 시작할지 알아보기</small></span>'+ic("chev",15)+'</a>';
}
function entry(lang){
 if(!L()||!B())return "";const r=state.place?.[lang];
 return '<section class="panel lt-panel"><h2>진단 테스트</h2><div class="lv-list"><a class="lv-row" href="#place/'+lang+'"><span class="lv-row-icon">'+ic("target",18)+'</span><span class="grow"><b>어느 급수부터 시작할지 알아보기</b><small>'+(r?'<span>추천 급수</span>: '+esc(name(lang,r.l))+' · '+S(r.d):S("짧은 문제 "+MAX+"개 이내"))+'</small></span>'+ic("chev",15)+'</a></div></section>';
}
/* For the admin's level dialog: "추천 급수: TOPIK 3급 (2026-12-23)". */
const told=(lang,r)=>r?.l&&B()?'<p class="muted"><span>진단 테스트 추천</span>: '+esc(name(lang,r.l))+' ('+esc(r.d)+')</p>':"";
globalThis.PolyglotPlace={page,row,entry,told};
})();
