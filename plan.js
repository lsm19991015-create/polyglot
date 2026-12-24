"use strict";
/* Study plan up to an exam: the learner sets an exam date and a target level for a language, and the language home
   shows what to do today. Kept in state.plan["<lang>"] = {d: "YYYY-MM-DD", l: "TOPIK2", f: "TOPIK1"} (date, target, level to start from).
   The plan is worked out anew from what is really done (state.book, state.lt), so a missed day is spread over the
   days that are left. Order: every textbook unit and review from the learner's level up to the target, with the level
   test at the end of each level below the target; then, in the last days, the target's mock tests. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x;
const B=()=>globalThis.PolyglotBook,L=()=>globalThis.PolyglotLock,EXAM={ja:"JLPT ",ko:"TOPIK ",en:"TOEIC ",zh:""},DAY=864e5;
const levels=lang=>(L()?.levels(lang)||[]).filter(l=>B()?.available(lang).includes(l));
const levelName=(lang,l)=>EXAM[lang]+B().label(lang,l);
const daysTo=d=>Math.round((new Date(d+"T00:00")-new Date(todayKey()+"T00:00"))/DAY);
/* The level the learner is at: the textbook they have open, else the level open to them. */
function from(lang,all){const rec=all.indexOf(state.place?.[lang]?.l);const last=all.indexOf(state.bookLast?.[lang]?.l);if(last>=0)return last;const max=Math.min(L().open(lang),all.length-1);return rec>=0?Math.min(rec,max):viewer.role==="member"?max:0;}
/* The form of the real exam that ends the plan. */
const examTest=(lang,l)=>lang==="ko"?(+l.slice(5)<3?"I":"II"):lang==="en"?"F":l;
const gateTest=(lang,l)=>lang==="ko"?"L"+l.slice(5):l;
function items(lang,target,first){
 const all=levels(lang),to=all.indexOf(target),at=all.indexOf(first),start=Math.min(at<0?from(lang,all):at,to),study=[],mock=[];if(to<0)return null;
 const bk=k=>(state.book||{})[k],lt=id=>(state.lt||{})[lang+"/"+id]||[],rounds=id=>(globalThis.PolyglotLTIndex||{})[lang+"/"+id]||0;
 const add=(list,l,no,name,sub)=>{const r=bk(lang+"/"+l+"/"+no);list.push({href:"book/"+lang+"/"+l+"/"+no,name,sub,l,done:!!r,d:r?.d||""});};
 for(let i=start;i<=to;i++){const l=all[i],x=globalThis.PolyglotBookIndex[lang+"/"+l],each=Math.ceil(x.units/(x.reviews||1));
  for(let u=1;u<=x.units;u++){add(study,l,String(u),u+"과",x.titles?.[u-1]||"");if(x.reviews&&(u%each===0||u===x.units)&&Math.ceil(u/each)<=x.reviews)add(study,l,"r"+Math.ceil(u/each),"복습 "+Math.ceil(u/each),"");}
  if(i<to){const id=gateTest(lang,l);if(rounds(id)){const r=lt(id).filter(x=>x.pass);study.push({href:"lt/"+lang+"/"+id,name:"레벨 테스트",sub:"합격하면 다음 급수가 열립니다",l,done:!!r.length,d:r.at(-1)?.d||""});}}
  else{for(let t=1;t<=x.tests;t++)add(mock,l,"t"+t,"모의고사 "+t,"");
   const id=examTest(lang,l);for(let n=1;n<=rounds(id);n++){const r=lt(id).filter(x=>x.n===n).at(-1);mock.push({href:"lt/"+lang+"/"+id+"/"+n,name:"실전 테스트 "+n+"회",sub:"",l,done:!!r,d:r?.d||""});}}}
 return {study,mock};
}
/* {left, done, total, today: [items], perDay, mockDays, late} for a plan. */
function work(lang,plan){
 const left=daysTo(plan.d),it=items(lang,plan.l,plan.f);if(!it)return null;
 const {study,mock}=it,day=todayKey(),off=l=>l.filter(x=>!x.done).length,now=l=>l.filter(x=>x.done&&x.d===day);
 const sTodo=off(study),sNow=now(study),mTodo=off(mock),mNow=now(mock),pace=Math.min(7,state.settings.days||7)/7;
 const keep=sTodo+sNow.length?Math.min(14,Math.max(1,Math.round(left*.2)),Math.max(0,left-1)):left;
 const sessions=Math.max(1,Math.ceil((left-keep)*pace)),perDay=Math.ceil((sTodo+sNow.length)/sessions);
 const pick=(l,did,n)=>[...did,...l.filter(x=>!x.done).slice(0,Math.max(0,n-did.length))];
 const inMock=left<=keep,last=mock.map(x=>x.d).filter(Boolean).sort().at(-1),gap=Math.max(1,Math.floor(left/(mTodo+1)));
 /* One mock test a day at most, spread evenly over the days that are left. */
 const mPer=inMock&&(mNow.length||!last||-daysTo(last)>=gap)?1:0;
 /* More than anyone does in a day: no list of units then, but the form of the exam and what was missed. */
 const tight=left>0&&perDay>6&&sTodo>0,free=x=>!(viewer?.role==="member"&&L()?.check(x.href)),real=x=>x.href.startsWith("lt/")?0:1;
 if(tight||left===0){
  const wrong=Object.values(state.cards).filter(v=>v.type==="quiz"&&(v.lang||"ja")===lang&&v.due<=day).length,test=mock.filter(x=>!x.done&&free(x)).sort((a,b)=>real(a)-real(b))[0];
  const today=[...(left?(mNow.length?mNow.slice(0,1):test?[test]:[]):[]),...(wrong?[{href:"review",name:"틀린 문제 복습하기",note:"카드 "+wrong+"장"}]:[]),...(left&&globalThis.PolyglotBank?[{href:"bank/"+lang,name:"유형별 문제",note:"약한 유형만 골라 짧게 풉니다."}]:[])];
  return {left,done:study.length+mock.length-sTodo-mTodo,total:study.length+mock.length,today,perDay,mockDays:keep,late:false,tight,study:sTodo};
 }
 return {left,done:study.length+mock.length-sTodo-mTodo,total:study.length+mock.length,today:[...pick(study,sNow,inMock?(sTodo?perDay:0):perDay),...pick(mock,mNow,mPer)],perDay,mockDays:keep,late:perDay>3,study:sTodo};
}
const planOf=lang=>{const p=state.plan?.[lang];return p&&/^\d{4}-\d\d-\d\d$/.test(p.d)&&levels(lang).includes(p.l)?p:null;};
/* ---------- the language home ---------- */
const task=(href,icon,k,t,done)=>'<a class="task'+(done?" done":"")+'" href="#'+attr(href)+'"><span class="task-icon">'+ic(done?"check":icon,18)+'</span><span class="grow"><b>'+k+'</b><small>'+t+'</small></span>'+ic("chev",15)+'</a>';
const setRow=(t,s)=>'<button type="button" class="task pn-set" data-pn="open"><span class="task-icon">'+ic("target",18)+'</span><span class="grow"><b>'+t+'</b><small>'+s+'</small></span>'+ic("chev",15)+'</button>';
/* The rows of today, above the usual ones. */
function rows(lang){
 const p=planOf(lang);if(!p||!L()||!B())return {top:"",end:B()&&levels(lang).length?setRow("시험일 정하기","남은 날에 맞춰 할 일을 나눠 드립니다"):""};
 const w=work(lang,p),name=levelName(lang,p.l);if(!w)return {top:"",end:""};
 if(w.left<0)return {top:"",end:setRow("시험일이 지났습니다","새 시험일을 정하세요")};
 const pct=w.total?Math.round(100*w.done/w.total):100,todo=w.today.filter(x=>!x.done).length,
  /* the first of them is in the big card above already */
  first=w.left>0?w.today.find(x=>!x.done):null,list=w.today.filter(x=>x!==first);
 return {end:"",top:'<div class="pn"><div class="pn-top"><div><b>'+S(name)+'</b><small>'+(w.left?S("시험까지 "+w.left+"일"):S("오늘이 시험일입니다"))+'</small></div><button type="button" class="text-link" data-pn="open">바꾸기</button></div><div class="next-prog"><span class="bar"><i style="width:'+pct+'%"></i></span><b>'+pct+'%</b></div>'+
  (w.tight?'<p class="pn-late">교재를 모두 마치기에는 날이 모자랍니다. 시험 형식과 틀린 문제부터 익히세요.</p>':w.left===0?'<p class="pn-ok">가볍게 훑어보고 잘 다녀오세요.</p>':w.late?'<p class="pn-late">'+S("하루 "+w.perDay+"개씩 해야 합니다. 시험일이나 목표를 바꿔 보세요.")+'</p>':w.today.length&&!todo?'<p class="pn-ok">오늘 계획을 모두 마쳤습니다</p>':'')+'</div>'+
  list.slice(0,6).map(x=>task(x.href,x.href==="review"?"repeat":x.href.startsWith("bank/")?"list":x.href.startsWith("lt/")||/\/t\d+$/.test(x.href)?"target":/\/r\d+$/.test(x.href)?"repeat":"textbook",S(x.name)+(x.sub&&!x.href.startsWith("lt/")?' · '+S(x.sub):''),(x.note?S(x.note):S(levelName(lang,x.l)))+(x.done?' · <span>마침</span>':''),x.done)).join("")+(list.length>6?'<p class="pn-more">'+S("그 밖에 "+(list.length-6)+"개")+'</p>':'')};
}
/* What the big card on the language home opens: the first thing of today that is not done. */
function next(lang){
 const p=planOf(lang);if(!p||!L()||!B())return null;const w=work(lang,p),x=w?.today.find(x=>!x.done);if(!x||w.left<=0)return null;
 return {label:(x.l?T8(levelName(lang,x.l))+" · ":"")+T8("오늘 계획"),title:T8(x.name)+(x.sub&&!x.href.startsWith("lt/")?" · "+x.sub:""),pct:w.total?Math.round(100*w.done/w.total):0,href:"#"+x.href,btn:x.href.startsWith("lt/")||/\/t\d+$/.test(x.href)?"시험 보기":x.l?"이어서 공부하기":"시작하기",more:"#book/"+lang+(x.l?"/"+x.l:"")};
}
/* ---------- the dialog ---------- */
let lang="ja";
function preview(f){
 const d=f.date.value,out=f.querySelector(".pn-pre"),btn=f.querySelector(".btn.primary");if(!d||daysTo(d)<1){out.innerHTML=d?'<p>내일이나 그 뒤의 날짜를 고르세요.</p>':"";btn.disabled=true;return;}
 btn.disabled=false;const w=work(lang,{d,l:f.level.value,f:f.from.value});if(!w){out.innerHTML="";return;}
 if(w.tight){out.innerHTML='<p>'+S("시험까지 "+w.left+"일")+'</p><p class="pn-late">교재를 모두 마치기에는 날이 모자랍니다. 시험 형식과 틀린 문제부터 익히세요.</p>';return;}
 out.innerHTML='<p>'+S("시험까지 "+w.left+"일")+'</p><ul>'+(w.study?'<li>'+S("교재와 복습: 하루 "+w.perDay+"개씩")+'</li>':'')+(w.mockDays?'<li>'+S("마지막 "+w.mockDays+"일: 모의고사와 실전 테스트")+'</li>':'')+'</ul>'+(w.late?'<p class="pn-late">하루에 할 일이 많습니다. 시험일을 늦추거나 목표를 낮추는 것이 좋습니다.</p>':'');
}
function dialog(){
 lang=currentLang(currentRoute);const p=planOf(lang),all=levels(lang),now=all.includes(p?.f)?p.f:all[from(lang,all)],cur=p?.l||now;
 openDialog('<form class="pn-form" data-pn-form><div class="modal-top"><h2>시험 준비 계획</h2><button type="button" class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div>'+
  '<div class="pn-two">'+[["from","지금 급수",now],["level","목표 급수",cur]].map(([k,t,v])=>'<label class="field"><span>'+t+'</span><select name="'+k+'">'+all.map(l=>'<option value="'+l+'"'+(l===v?" selected":"")+'>'+esc(levelName(lang,l))+'</option>').join("")+'</select></label>').join("")+'</div>'+
  '<label class="field"><span>시험일</span><input type="date" name="date" required min="'+todayKey(dayShift(1))+'" value="'+(p&&daysTo(p.d)>0?p.d:"")+'"></label><div class="pn-pre" aria-live="polite"></div>'+
  '<p class="muted">'+S("주 "+state.settings.days+"일 공부하는 것으로 계산합니다.")+' <span>설정의 주간 학습 목표에서 바꿀 수 있습니다.</span></p>'+
  '<div class="group">'+(p?'<button type="button" class="btn" data-pn="off">계획 지우기</button>':'<button type="button" class="btn" data-dismiss>닫기</button>')+'<button class="btn primary">저장</button></div></form>');
 preview(document.querySelector("[data-pn-form]"));
}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-pn]");if(!b)return;
 if(b.dataset.pn==="open")dialog();
 else{delete state.plan[lang];persist();closeDialog();render(false);toast(T8("계획을 지웠습니다."));}
});
for(const t of ["input","change"])document.addEventListener(t,e=>{const f=e.target.closest?.("[data-pn-form]");if(!f)return;const a=levels(lang);if(a.indexOf(f.from.value)>a.indexOf(f.level.value))(e.target.name==="from"?f.level:f.from).value=e.target.value;preview(f);});
document.addEventListener("submit",e=>{const f=e.target.closest?.("[data-pn-form]");if(!f)return;e.preventDefault();if(!f.date.value||daysTo(f.date.value)<1)return;
 (state.plan||(state.plan={}))[lang]={d:f.date.value,l:f.level.value,f:f.from.value};persist();closeDialog();render(false);toast(T8("계획을 저장했습니다."));});
globalThis.PolyglotPlan={rows,next,work,planOf};
})();
