"use strict";
/* Homework: a teacher (or the admin) assigns units, mock tests, level tests or practice to learners.
   #homework            a learner's own homework; for teachers and the admin, the homework of their learners
   Stored in the learner's member document: members/{uid}.homework["<id>"] =
     {items:["book/zh/HSK3/5","lt/ko/L2","dictation/ja/N5/3",…], at:"YYYY-MM-DD", due:"YYYY-MM-DD", note:""}.
   An item is a route of this site. Whether it is done, and the score, comes from the learner's own state
   (state.book, state.lt, state.drill, state.plus), so nothing is written twice. */
(()=>{
const A=()=>globalThis.PolyglotAccount,B=()=>globalThis.PolyglotBook,LT=()=>globalThis.PolyglotLT;
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x;
const KINDS=[["unit","교재 단원"],["review","교재 복습"],["test","교재 모의고사"],["lt","레벨 테스트"],["words","단어 시험"],["dictation","받아쓰기"],["speaking","말하기 연습"],["record","녹음 보내기"],["write","쓰기"],["bank","유형별 문제"],["kanji","한자 퀴즈"],["sound","발음 구별"],["idiom","관용구와 속담"],["story","이야기"]];
/* The practices of plus.js: their routes are also the keys of state.plus. What they hold comes from plus-index.js. */
const PLUS=["kanji","sound","idiom","story"],X=k=>globalThis.PolyglotPlusIndex?.[k]||{},GROUP=20;
const kindsOf=lang=>KINDS.filter(([k])=>k!=="record"||globalThis.PolyglotRecord?.ready()).filter(([k])=>!PLUS.includes(k)||k==="idiom"||X(k)[lang]);
const tasksOf=(lang,level)=>(X("write")[lang]||[]).filter(w=>w[0]===level);
const storyOf=(lang,id)=>(X("story")[lang]||[]).find(s=>s[1]===id);
/* Characters 21~40 of a level are group 2 of its quiz. */
const span=(lang,level,a,b=a)=>((a-1)*GROUP+1)+"~"+Math.min(b*GROUP,X("kanji")[lang]?.[level]||b*GROUP);
const staff=()=>viewer.role==="owner"||viewer.role==="teacher";
const list=hw=>Object.entries(hw||{}).filter(([,h])=>h&&Array.isArray(h.items)).map(([id,h])=>({id,...h})).sort((a,b)=>String(a.due||"9").localeCompare(String(b.due||"9")));
const EXAM=lang=>lang==="ja"?"JLPT ":lang==="ko"?"TOPIK ":lang==="en"?"TOEIC ":"";
/* What an item is called: [language, title]. */
function itemName(route){
 const [k,lang,level,no]=route.split("/"),L=LMETA[lang]?.name||"";
 if(k==="sound")return {lang:L,name:"발음 구별",part:X("sound")[lang]?.[level-1]||level,kind:""};
 if(k==="idiom")return {lang:L,name:"관용구와 속담",part:"퀴즈 10문제",kind:""};
 if(k==="story"){const s=storyOf(lang,level);return {lang:L,name:s?EXAM(lang)+B().label(lang,s[0]):"이어지는 이야기",part:no+"화",kind:"이야기"};}
 const lv=k==="lt"?LT()?.tests(lang).find(t=>t.id===level)?.name||level:EXAM(lang)+B().label(lang,level);
 const part=k==="write"?(X("write")[lang]||[]).find(w=>w[1]===no)?.[2]||"":k==="kanji"?span(lang,level,Number(no.slice(1))):k==="bank"?globalThis.PolyglotBank?.nameOf(lang,no)||"":k==="lt"?"레벨 테스트":k==="book"?(/^r/.test(no)?"복습 "+no.slice(1):/^t/.test(no)?"모의고사 "+no.slice(1):no+"과"):no==="all"?"전체 단어":no+"과";
 return {lang:L,name:lv,part,kind:k==="book"?"교재":k==="lt"||k==="write"&&part.endsWith("쓰기")?"":KINDS.find(x=>x[0]===k)?.[1]||""};
}
/* {done, pct, text, d} of one item for a learner's state. Tests count only when taken on or after the day they were given. */
function progress(route,at,st){
 const [k,lang,level,no]=route.split("/");
 if(k==="lt"){const r=(st.lt?.[lang+"/"+level]||[]).filter(x=>x.d>=at).sort((a,b)=>b.total-a.total)[0];return r?{done:true,pct:Math.round(100*r.total/r.max),text:r.total+" / "+r.max,d:r.d}:{done:false};}
 if(k==="book"){const r=st.book?.[lang+"/"+level+"/"+no];return r&&(!/^t/.test(no)||r.d>=at)?{done:true,pct:Math.round(100*r.s/(r.n||1)),text:r.s+" / "+r.n,d:r.d}:{done:false};}
 /* The idiom quiz is the same page every time, so only one taken since that day counts, with the best score of its last day. */
 if(PLUS.includes(k)){const r=st.plus?.[route],s=k==="idiom"?r?.b??r?.s:r?.s;return r&&(k!=="idiom"||r.d>=at)?{done:true,pct:s,text:s+"%",d:r.d}:{done:false};}
 /* A writing task is done when the text was sent to the teacher (fix.js). It has no score. */
 if(k==="write"||k==="record"){const s=st.sent?.[k==="write"?lang+"/"+no:lang+"/rec-"+level+"-"+no],d=s&&dayOf(s.at,zone(st));return s&&d>=at?{done:true,pct:null,text:T8("보냄"),d}:{done:false};}
 const r=st.drill?.[route];return r&&(k!=="bank"||r.d>=at)?{done:true,pct:r.s,text:r.s+"%",d:r.d}:{done:false};
}
/* The day homework was given, as the learner's own calendar had it: a teacher in Seoul is often a day ahead of a learner
   abroad. The time is in the homework's id (give), the learner's time zone in their settings (core.js, activity). */
const zone=st=>st===state?new Date().getTimezoneOffset():st.settings?.tz??new Date().getTimezoneOffset(),dayOf=(t,off)=>new Date(t-off*6e4).toISOString().slice(0,10);
const givenOn=(h,st)=>{const t=parseInt(String(h.id||"").slice(0,8),36);return String(h.id).length>9&&t>17e11&&t<4e12?dayOf(t,zone(st)):h.at;};
const status=(h,st)=>{const from=givenOn(h,st),p=h.items.map(i=>progress(i,from,st)),done=p.filter(x=>x.done).length,scored=p.filter(x=>x.done&&x.pct!=null);return {p,done,all:h.items.length,avg:scored.length?Math.round(scored.reduce((n,x)=>n+x.pct,0)/scored.length):null,late:done<h.items.length&&h.due&&h.due<todayKey()};};
/* Homework still to do, for the menu and the home page. */
const open=()=>viewer.role==="member"?list(viewer.homework).filter(h=>{const s=status(h,state);return s.done<s.all;}):[];

/* ---------- learner ---------- */
function dueText(h,s){
 if(s.done===s.all)return '<em class="hw-tag done">완료</em>';
 if(!h.due)return "";const n=Math.round((new Date(h.due+"T00:00")-new Date(todayKey()+"T00:00"))/864e5);
 return '<em class="hw-tag'+(n<0?" late":n<=1?" soon":"")+'">'+(n<0?S("기한이 "+(-n)+"일 지났습니다"):n===0?S("오늘까지"):n===1?S("내일까지"):S(n+"일 남음"))+'</em>';
}
function card(h,st,links){
 const s=status(h,st);
 return '<section class="panel hw-card'+(s.done===s.all?" done":"")+'"><header><div><h2>'+S("숙제 "+h.items.length+"개")+'</h2><p class="muted">'+S("낸 날")+' '+esc(givenOn(h,st))+(h.due?' · '+S("기한")+' '+esc(h.due):'')+'</p></div>'+dueText(h,s)+'</header>'+(h.note?'<p class="hw-note" translate="no">'+esc(h.note)+'</p>':'')+
  '<div class="bar"><i style="width:'+Math.round(100*s.done/s.all)+'%"></i></div><ul class="hw-items">'+h.items.map((r,i)=>{const n=itemName(r),x=s.p[i],inner='<span class="row-num'+(x.done?" finished":"")+'">'+(x.done?ic("check",15):i+1)+'</span><span class="grow"><b>'+S(n.name)+' · '+S(n.part)+'</b><small>'+S(n.lang)+(n.kind?' · '+S(n.kind):'')+(x.done?' · '+esc(x.d):'')+'</small></span>'+(x.done?'<em class="hw-score">'+esc(x.text)+'</em>':links?'<span class="btn">'+S("하러 가기")+'</span>':'<em class="hw-score none">'+S("안 함")+'</em>');
   return '<li>'+(links?'<a href="#'+attr(r)+'">'+inner+'</a>':'<div>'+inner+'</div>')+'</li>';}).join("")+'</ul>'+(links&&h.due&&s.done<s.all&&h.due>=todayKey()?'<button type="button" class="text-link hw-cal" data-rm-hw="'+attr(h.id)+'">'+ic("clock",14)+'<span>마감을 캘린더에 넣기</span></button>':'')+'</section>';
}
function mine(){
 const all=list(viewer.homework),todo=all.filter(h=>{const s=status(h,state);return s.done<s.all;}),done=all.filter(h=>!todo.includes(h)).reverse();
 return pageHead("숙제","선생님이 낸 숙제를 풀면 완료 여부와 점수가 자동으로 전달됩니다.")+
 (all.length?'<div class="hw">'+todo.map(h=>card(h,state,true)).join("")+(todo.length?'':'<section class="panel empty-panel"><span>'+ic("check",32)+'</span><h2>숙제를 모두 마쳤습니다</h2></section>')+(done.length?'<details class="hw-old"><summary>'+S("마친 숙제 "+done.length+"개")+'</summary>'+done.map(h=>card(h,state,true)).join("")+'</details>':'')+'</div>'
 :'<section class="panel empty-panel"><span>'+ic("pen",32)+'</span><h2>아직 숙제가 없습니다</h2><p>선생님이 숙제를 내면 여기에 나타납니다.</p></section>');
}

/* On the home page: the homework due first, with its next item one tap away. */
/* next: the card below for going on with the textbook. When it leads to the same unit, one button is enough. */
function banner(next=""){
 const l=open();if(!l.length)return "";const h=l[0],s=status(h,state),i=s.p.findIndex(x=>!x.done),n=itemName(h.items[i]),more=l.reduce((k,h)=>{const s=status(h,state);return k+s.all-s.done;},0)-1;
 return '<section class="panel hw-now"><a href="#homework" class="grow"><small>'+S("숙제")+dueText(h,s)+'</small><b>'+S(n.name)+' · '+S(n.part)+(n.kind&&n.kind!=="교재"?' '+S(n.kind):'')+'</b>'+(more?'<span class="muted">'+S("그 밖에 "+more+"개")+'</span>':'')+'</a>'+(next.includes('href="#'+attr(h.items[i])+'"')?'':'<a class="btn primary" href="#'+attr(h.items[i])+'">'+S("숙제 하기")+ic("arrow",15)+'</a>')+'</section>';
}
/* ---------- teacher ---------- */
let people=null,failed="",busy=false;
const form={lang:"",level:"",kind:"unit",type:"",from:1,to:1,items:[],due:"",note:"",who:new Set(),q:""};
async function loadPeople(){
 try{const all=await A().members();people=all.filter(m=>m.status==="approved"&&!m.teacher&&m.id!==viewer.id).sort((a,b)=>a.name.localeCompare(b.name));failed="";oldTests();}
 catch(e){console.warn(e);people=[];failed=e?.code==="permission-denied"?"perm":"net";}
 if(location.hash.startsWith("#homework"))render(false);
}
const maxOf=()=>{const n=globalThis.PolyglotBookIndex?.[form.lang+"/"+form.level]||{};return form.kind==="review"?n.reviews||0:form.kind==="test"?n.tests||0:form.kind==="kanji"?Math.ceil((X("kanji")[form.lang]?.[form.level]||0)/GROUP):form.kind==="sound"?(X("sound")[form.lang]||[]).length:form.kind==="story"?story()?.[2]||0:["lt","bank","idiom","write"].includes(form.kind)?0:n.units||0;};
const story=()=>(X("story")[form.lang]||[]).find(s=>s[0]===form.level);
const types=()=>globalThis.PolyglotBank?.TYPES[form.lang]||[];
function routes(){
 if(form.kind==="lt")return form.level?["lt/"+form.lang+"/"+form.level]:[];
 if(form.kind==="bank")return form.level&&form.type?["bank/"+form.lang+"/"+form.level+"/"+form.type]:[];
 if(form.kind==="write")return form.task?["write/"+form.lang+"/"+form.level+"/"+form.task]:[];
 if(form.kind==="idiom")return ["idiom/"+form.lang+"/quiz"];
 const a=Math.min(form.from,form.to),b=Math.min(Math.max(form.from,form.to),maxOf()),pre=form.kind==="unit"||form.kind==="review"||form.kind==="test"?"book":form.kind,mark={review:"r",test:"t",kanji:"q"}[form.kind]||"",mid=form.kind==="sound"?"":form.kind==="story"?story()?.[1]+"/":form.level+"/";
 return Array.from({length:Math.max(0,b-a+1)},(_,i)=>pre+"/"+form.lang+"/"+mid+mark+(a+i));
}
const opt=(v,t,cur)=>'<option value="'+attr(v)+'"'+(String(v)===String(cur)?" selected":"")+'>'+esc(t)+'</option>';
function levels(){return form.kind==="lt"?(LT()?.tests(form.lang)||[]).map(t=>[t.id,t.name]):form.kind==="sound"||form.kind==="idiom"?[]:form.kind==="story"?(X("story")[form.lang]||[]).map(s=>[s[0],B().label(form.lang,s[0])+" · "+s[3]]):form.kind==="kanji"||form.kind==="write"?B().levels(form.lang).filter(l=>form.kind==="write"?tasksOf(form.lang,l).length:X("kanji")[form.lang]?.[l]).map(l=>[l,B().label(form.lang,l)]):B().available(form.lang).map(l=>[l,B().label(form.lang,l)]);}
/* One tap chooses or leaves out a whole class (classes.js). */
function classChips(){
 const gs=[...new Set(people.flatMap(m=>m.groups||[]))].sort((a,b)=>a.localeCompare(b,"ko"));if(!gs.length)return "";
 return '<div class="hw-classes">'+gs.map(g=>{const m=people.filter(m=>m.groups?.includes(g)),on=m.every(m=>form.who.has(m.id));return '<button type="button" class="btn'+(on?" on":"")+'" aria-pressed="'+on+'" data-hw-class="'+attr(g)+'"><span translate="no">'+esc(g)+'</span> '+S(m.length+"명")+'</button>';}).join("")+'</div>';
}
/* With one learner chosen: the next units of the textbook they are in, one tap away. */
function suggest(){
 if(form.who.size!==1)return "";const m=people.find(m=>form.who.has(m.id)),out=[];if(!m)return "";
 for(const c of LANG_CODES){const l=m.study.bookLast?.[c]?.l,x=l&&globalThis.PolyglotBookIndex[c+"/"+l];if(!x)continue;for(let n=1;n<=x.units&&out.length<4;n++){const r="book/"+c+"/"+l+"/"+n;if(!m.study.book?.[r.slice(5)]&&!form.items.includes(r)){out.push(r);break;}}}
 return out.length?'<div class="hw-next"><span>'+S("다음 단원")+'</span>'+out.map(r=>{const n=itemName(r);return '<button type="button" class="btn" data-hw-next="'+attr(r)+'">'+ic("plusbox",15)+S(n.name)+' '+S(n.part)+'</button>';}).join("")+'</div>':"";
}
/* Selections kept under a name, in the teacher's own record: state.sets[id] = {n: name, i: items, m: note}. */
const SETS=30,sets=()=>Object.entries(state.sets||{}).filter(([,s])=>s&&Array.isArray(s.i)).sort((a,b)=>String(a[1].n).localeCompare(String(b[1].n),"ko"));
function kept(){
 const l=sets();return l.length?'<div class="hw-next hw-sets"><span>저장한 묶음</span>'+l.map(([id,s])=>'<span class="hw-set"><button type="button" class="btn" data-hw-set="'+attr(id)+'"><span translate="no">'+esc(s.n)+'</span> '+S(s.i.length+"개")+'</button><button type="button" class="hw-set-x" data-hw-unset="'+attr(id)+'" aria-label="묶음 지우기">'+ic("close",12)+'</button></span>').join("")+'</div>':"";
}
function keepSet(){
 openDialog('<div class="modal-top"><h2>묶음으로 저장</h2><button class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div><form class="hw-setform"><label class="field"><span>묶음 이름</span><input type="text" name="n" maxlength="40" required autocomplete="off"></label><p class="muted">고른 과제와 전할 말이 함께 저장됩니다. 같은 이름으로 저장하면 바뀝니다.</p><button class="btn primary">저장</button></form>');
 document.querySelector(".hw-setform input").focus();
}
document.addEventListener("submit",e=>{
 if(!e.target.matches(".hw-setform"))return;e.preventDefault();const n=e.target.n.value.trim();if(!n)return;
 const same=sets().find(([,s])=>s.n===n);if(!same&&sets().length>=SETS){toast(T8("묶음은 "+SETS+"개까지 저장할 수 있습니다."));return;}
 (state.sets||(state.sets={}))[same?.[0]||Date.now().toString(36)]={n,i:[...form.items],m:form.note.trim().slice(0,200)};persist();closeDialog();render(false);toast(T8("묶음을 저장했습니다."));
});
/* What "숙제 내기" sends: the list, or simply what is chosen above when nothing was put in the list. */
const chosen=()=>form.items.length?form.items:routes();
function now(){const r=routes();if(!r.length)return "";const a=itemName(r[0]),b=itemName(r.at(-1));return '<p class="hw-pick">'+ic("pen",15)+'<span>'+S(a.lang)+' '+S(a.name)+' · '+(form.kind==="kanji"?S(a.part.split("~")[0]+"~"+b.part.split("~")[1]):S(a.part)+(r.length>1?' ~ '+S(b.part):''))+(a.kind&&a.kind!=="교재"?' '+S(a.kind):'')+'</span></p>';}
function maker(){
 if(!form.lang)form.lang=currentLang(currentRoute);
 if(!kindsOf(form.lang).some(([k])=>k===form.kind))form.kind="unit";
 const lv=levels();if(lv.length&&!lv.some(([v])=>v===form.level))form.level=lv[0][0];
 if(form.kind==="bank"&&!types().some(t=>t[0]===form.type))form.type=types()[0]?.[0]||"";
 const tasks=form.kind==="write"?tasksOf(form.lang,form.level):[];if(!tasks.some(w=>w[1]===form.task))form.task=tasks[0]?.[1]||"";
 const max=maxOf();form.from=Math.min(form.from,max||1);form.to=Math.min(form.to,max||1);
 const nums=Array.from({length:max},(_,i)=>i+1),unit={review:"복습 ",test:"모의고사 "}[form.kind]||"",tail=unit?"":form.kind==="story"?"화":"과",num=n=>form.kind==="kanji"?span(form.lang,form.level,n):form.kind==="sound"?X("sound")[form.lang][n-1]:unit+n+tail;
 const shown=people.filter(m=>!form.q||m.name.toLowerCase().includes(form.q.toLowerCase())||m.email.toLowerCase().includes(form.q.toLowerCase()));
 return '<section class="panel hw-make"><h2>숙제 내기</h2>'+kept()+'<div class="hw-grid">'+
  '<label class="field"><span>언어</span><select data-hw="lang">'+LANG_CODES.map(c=>opt(c,LMETA[c].name,form.lang)).join("")+'</select></label>'+
  '<label class="field"><span>종류</span><select data-hw="kind">'+kindsOf(form.lang).map(([v,t])=>opt(v,t,form.kind)).join("")+'</select></label>'+
  (lv.length?'<label class="field"><span>레벨</span><select data-hw="level">'+lv.map(([v,t])=>opt(v,t,form.level)).join("")+'</select></label>':'')+
  (form.kind==="bank"?'<label class="field"><span>유형</span><select data-hw="type">'+types().map(([v,t])=>opt(v,t,form.type)).join("")+'</select></label>':'')+
  (tasks.length?'<label class="field"><span>과제</span><select data-hw="task">'+tasks.map(w=>opt(w[1],w[2],form.task)).join("")+'</select></label>':'')+
  (max?'<label class="field"><span>시작</span><select data-hw="from">'+nums.map(n=>opt(n,num(n),form.from)).join("")+'</select></label><label class="field"><span>끝</span><select data-hw="to">'+nums.map(n=>opt(n,num(n),form.to)).join("")+'</select></label>':'')+
  '<button type="button" class="btn" data-hw-do="add"'+(routes().length?"":" disabled")+'>'+ic("plusbox",16)+'<span>목록에 넣기</span></button></div>'+
  (form.items.length?'<ul class="hw-chips">'+form.items.map((r,i)=>{const n=itemName(r);return '<li>'+S(n.lang)+' '+S(n.name)+' · '+S(n.part)+(n.kind&&n.kind!=="교재"?' '+S(n.kind):'')+'<button type="button" data-hw-del="'+i+'" aria-label="빼기">'+ic("close",12)+'</button></li>';}).join("")+'</ul><button type="button" class="text-link hw-keep" data-hw-do="keep">'+ic("bookmark",14)+'<span>묶음으로 저장</span></button>':now()+'<p class="muted hw-hint">여러 가지를 함께 내려면 고를 때마다 목록에 넣으세요.</p>')+
  '<div class="hw-grid"><label class="field"><span>기한</span><input type="date" data-hw="due" min="'+todayKey()+'" value="'+attr(form.due)+'"><span class="hw-days">'+[[1,"내일"],[3,"3일 뒤"],[7,"일주일 뒤"]].map(([n,t])=>{const d=todayKey(dayShift(n));return '<button type="button" data-hw-due="'+d+'" class="'+(form.due===d?"on":"")+'" aria-pressed="'+(form.due===d)+'">'+t+'</button>';}).join("")+'</span></label><label class="field hw-wide"><span>전할 말 (선택)</span><input type="text" data-hw="note" maxlength="200" value="'+attr(form.note)+'"></label></div>'+
  suggest()+'<fieldset class="hw-who"><legend>'+S("학생 "+form.who.size+"명 선택")+'</legend>'+(people.length>8?'<input type="search" data-hw="q" placeholder="이름 또는 이메일" aria-label="이름 또는 이메일" value="'+attr(form.q)+'">':'')+
  classChips()+'<div class="hw-people">'+(shown.length?shown.map(m=>'<label><input type="checkbox" data-hw-who="'+attr(m.id)+'"'+(form.who.has(m.id)?" checked":"")+'><span translate="no">'+esc(m.name)+'</span></label>').join(""):'<p class="empty-small">학생이 없습니다.</p>')+'</div>'+(shown.length>1?'<button type="button" class="plain" data-hw-do="all">모두 선택</button>':'')+'</fieldset>'+
  '<button type="button" class="btn primary" data-hw-do="give"'+(chosen().length&&form.who.size&&!busy?"":" disabled")+'>'+S(busy?"저장하는 중입니다…":"숙제 내기")+'</button></section>';
}
function overview(){
 const rows=people.map(m=>({m,hw:list(m.homework)})).filter(x=>x.hw.length);
 return '<section class="panel hw-over"><h2>학생별 숙제</h2>'+(rows.length?rows.map(({m,hw})=>{const st=hw.map(h=>status(h,m.study)),todo=st.filter(s=>s.done<s.all).length,late=st.filter(s=>s.late).length;
  return '<details class="hw-row"'+(openRows.has(m.id)?" open":"")+' data-hw-row="'+attr(m.id)+'"><summary><b translate="no">'+esc(m.name)+'</b><span>'+S("숙제 "+hw.length+"개")+' · '+S("남은 숙제 "+todo+"개")+(late?' · <em class="hw-tag late">'+S("기한 지남 "+late+"개")+'</em>':'')+'</span></summary>'+
   hw.slice().reverse().map(h=>{const s=status(h,m.study);return card(h,m.study,false).replace('</header>','<button type="button" class="btn" data-hw-drop="'+attr(m.id)+'" data-hw-id="'+attr(h.id)+'">숙제 지우기</button></header>').replace('<ul class="hw-items">','<p class="muted hw-sum">'+S("완료 "+s.done+" / "+s.all)+(s.avg!=null?' · '+S("평균 "+s.avg+"점"):'')+'</p><ul class="hw-items">');}).join("")+'</details>';}).join(""):'<p class="empty-small">아직 낸 숙제가 없습니다.</p>')+'</section>';
}
const openRows=new Set();
/* ---------- what each learner misses often ---------- */
/* Level tests taken before answers were counted by type (bank.js) are counted here, from the answers kept with their results. */
const files={};
const ltFile=id=>files[id]??=new Promise(ok=>{if((globalThis.PolyglotLTData||{})[id])return ok();const s=document.createElement("script");s.src="lt-"+id.replace("/","-")+".js?v="+((globalThis.PolyglotLTIndex||{})[id]||0);s.onload=s.onerror=()=>ok();document.head.append(s);});
async function oldTests(){
 const BK=globalThis.PolyglotBank;if(!BK)return;let any=false;
 for(const m of people){const T=m.study.types;
  for(const [id,rs] of Object.entries(m.study.lt||{})){const [lang,t]=id.split("/");if(Object.keys(T).some(k=>k.startsWith(lang+"/"))||!BK.TYPES[lang])continue;
   const level=lang==="ko"?/^L\d$/.test(t)?"TOPIK"+t[1]:"":B().available(lang).includes(t)?t:"",lv=level||m.study.bookLast?.[lang]?.l||B().available(lang)[lang==="ko"&&t==="II"?2:0];
   for(const r of (rs||[]).filter(r=>r.a).slice(-2)){await ltFile(id);const ex=(globalThis.PolyglotLTData||{})[id]?.[r.n-1];if(!ex)continue;const o=(m.old||(m.old={}))[lang+"/"+lv]||(m.old[lang+"/"+lv]={});any=true;
    ex.sections.forEach((s,si)=>s.exercises.forEach((x,qi)=>{const p=r.a[si+"-"+qi],k=BK.kind(lang,x,s.name);if(p!=null)o[k]=((o[k]||"")+(p===x.answer?1:0)).slice(-20);}));}}}
 if(any&&location.hash.startsWith("#homework"))render(false);
}
function weakness(){
 const BK=globalThis.PolyglotBank;if(!BK||!people.length)return "";
 const rows=people.map(m=>{const t={...m.old,...m.study.types};return {m,any:Object.keys(t).length>0,w:BK.weakTypes(t).slice(0,3)};}).filter(r=>r.any);
 return '<section class="panel hw-over hw-weak"><h2>자주 틀리는 유형</h2><p class="muted">최근에 푼 문제에서 정답률이 70%보다 낮은 유형입니다. 누르면 숙제 목록에 들어가고 그 학생이 선택됩니다.</p>'+(rows.length?rows.map(({m,w})=>'<div class="hw-wk"><b translate="no">'+esc(m.name)+'</b><div>'+(w.length?w.map(x=>{const r="bank/"+x.lang+"/"+x.level+"/"+x.type,on=form.items.includes(r)&&form.who.has(m.id);return '<button type="button" class="btn'+(on?" on":"")+'" aria-pressed="'+on+'" data-hw-weak="'+attr(r)+'" data-id="'+attr(m.id)+'">'+S(itemName(r).name)+' · '+S(BK.nameOf(x.lang,x.type))+' <em>'+Math.round(100*x.ok/x.n)+'%</em></button>';}).join(""):'<span class="muted">자주 틀리는 유형이 없습니다</span>')+'</div></div>').join(""):'<p class="empty-small">아직 푼 문제 기록이 없습니다.</p>')+'</section>';
}
function board(){
 if(!people){loadPeople();return '<section class="panel"><p class="empty-small">학생 목록을 불러오는 중입니다…</p></section>';}
 if(failed)return '<section class="panel"><p class="empty-small">'+(failed==="perm"?'학생 기록을 볼 권한이 아직 설정되지 않았습니다. 관리자에게 문의하세요.':'학생 목록을 불러오지 못했습니다.')+'</p><button type="button" class="btn" data-hw-do="reload">다시 시도</button></section>';
 return '<div class="hw">'+'<div class="hw-inbox">'+(globalThis.PolyglotFix?.notice(people)||"")+(globalThis.PolyglotAsk?.notice(people)||"")+'</div>'+maker()+weakness()+overview()+'</div>';
}
function page(){return '<div class="hw-page">'+(staff()?pageHead("숙제 관리","교재 단원, 시험, 연습을 숙제로 내고 학생별 완료 여부와 점수를 확인하세요.",'<button type="button" class="btn" data-hw-do="reload">'+ic("repeat",15)+'<span>새로 고침</span></button>')+board():mine())+'</div>';}

async function give(){
 const items=chosen().slice(0,60);if(busy||!items.length||!form.who.size)return;busy=true;render(false);
 const id=Date.now().toString(36)+Math.random().toString(36).slice(2,5),h={items,at:todayKey(),due:form.due||"",note:form.note.trim().slice(0,200)};
 let ok=0,denied=false;for(const uid of form.who){try{await A().setHomework(uid,id,h);const m=people.find(x=>x.id===uid);if(m)(m.homework||(m.homework={}))[id]=h;ok++;}catch(e){console.warn(e);denied=e?.code==="permission-denied";}}
 busy=false;const n=form.who.size;if(ok===n){form.items=[];form.note="";form.who.clear();toast(T8("숙제를 냈습니다."));}else toast(T8(denied?"숙제를 낼 권한이 아직 설정되지 않았습니다. 관리자에게 문의하세요.":"일부 학생에게 숙제를 내지 못했습니다. 다시 시도해 주세요."));
 render(false);
}
document.addEventListener("click",async e=>{
 const d=e.target.closest("[data-hw-do]"),x=e.target.closest("[data-hw-del]"),r=e.target.closest("[data-hw-drop]");
 const wk=e.target.closest("[data-hw-weak]");
 if(wk){const r=wk.dataset.hwWeak;if(!form.items.includes(r)&&form.items.length<60)form.items.push(r);form.who.add(wk.dataset.id);render(false);toast(T8("숙제 목록에 넣었습니다. 위에서 숙제 내기를 누르세요."));return;}
 const nx=e.target.closest("[data-hw-next]"),du=e.target.closest("[data-hw-due]");
 if(nx){if(form.items.length<60)form.items.push(nx.dataset.hwNext);render(false);return;}
 const st=e.target.closest("[data-hw-set]"),un=e.target.closest("[data-hw-unset]");
 if(st){const s=state.sets?.[st.dataset.hwSet];if(!s)return;for(const i of s.i)if(!form.items.includes(i)&&form.items.length<60)form.items.push(i);if(!form.note)form.note=s.m||"";render(false);return;}
 if(un){if(confirm(T8("이 묶음을 지울까요? 이미 낸 숙제는 그대로 남습니다."))){delete state.sets?.[un.dataset.hwUnset];persist();render(false);}return;}
 if(du){e.preventDefault();form.due=form.due===du.dataset.hwDue?"":du.dataset.hwDue;render(false);return;}
 const cl=e.target.closest("[data-hw-class]");if(cl){const m=people.filter(m=>m.groups?.includes(cl.dataset.hwClass)),on=m.every(m=>form.who.has(m.id));m.forEach(m=>on?form.who.delete(m.id):form.who.add(m.id));render(false);return;}
 if(x){form.items.splice(Number(x.dataset.hwDel),1);render(false);return;}
 if(r){if(!confirm(T8("이 숙제를 지울까요? 학생의 학습 기록은 남습니다.")))return;r.disabled=true;const m=people.find(p=>p.id===r.dataset.hwDrop);
  try{await A().setHomework(m.id,r.dataset.hwId,null);delete m.homework[r.dataset.hwId];toast(T8("숙제를 지웠습니다."));}catch{toast(T8("숙제를 지우지 못했습니다. 다시 시도해 주세요."));}render(false);return;}
 if(!d)return;
 if(d.dataset.hwDo==="add"){for(const i of routes())if(!form.items.includes(i)&&form.items.length<60)form.items.push(i);render(false);}
 if(d.dataset.hwDo==="all"){people.forEach(m=>{if(!form.q||m.name.toLowerCase().includes(form.q.toLowerCase())||m.email.toLowerCase().includes(form.q.toLowerCase()))form.who.add(m.id);});render(false);}
 if(d.dataset.hwDo==="keep")keepSet();
 if(d.dataset.hwDo==="give")give();
 if(d.dataset.hwDo==="reload"){people=null;A().again();render(false);}
});
document.addEventListener("change",e=>{
 const w=e.target.closest("[data-hw-who]");if(w){w.checked?form.who.add(w.dataset.hwWho):form.who.delete(w.dataset.hwWho);render(false);return;}
 const f=e.target.closest("[data-hw]");if(!f||f.dataset.hw==="q")return;const k=f.dataset.hw,v=f.value;
 if(k==="note"||k==="due"){form[k]=v;return;}
 form[k]=k==="from"||k==="to"?Number(v):v;if(k==="from"&&form.to<form.from)form.to=form.from;if(k==="to"&&form.from>form.to)form.from=form.to;render(false);
});
document.addEventListener("input",e=>{const f=e.target;if(f.dataset?.hw==="note")form.note=f.value;if(f.dataset?.hw==="q"&&!e.isComposing){form.q=f.value;const at=f.selectionStart;render(false);const n=document.querySelector('[data-hw="q"]');n?.focus();n?.setSelectionRange(at,at);}});
document.addEventListener("toggle",e=>{const r=e.target.dataset?.hwRow;if(r)e.target.open?openRows.add(r):openRows.delete(r);},true);
addEventListener("hashchange",()=>{if(location.hash.startsWith("#homework")&&staff())people=null;});
globalThis.PolyglotHomework={draft:()=>!!(form.items.length||form.note),banner,page,open,any:()=>list(viewer?.homework).length>0,status,list};
})();
