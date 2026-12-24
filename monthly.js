"use strict";
/* The month of one learner on one sheet, to read, print or save as PDF.
     #monthly/me[/<YYYY-MM>]      the learner's own
     #monthly/<uid>[/<YYYY-MM>]   a learner's, for teachers and the admin, with a comment for the learner
   Everything is counted from the learner's state. The comment: members/{uid}.talk["<YYYY-MM>"] = {t, at}. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,EXAM={ja:"JLPT ",ko:"TOPIK ",en:"TOEIC ",zh:""};
const L=()=>globalThis.PolyglotLock,B=()=>globalThis.PolyglotBook,LT=()=>globalThis.PolyglotLT,staff=()=>viewer.role==="owner"||viewer.role==="teacher";
const move=(m,n)=>{const [y,k]=m.split("-").map(Number),d=new Date(y,k-1+n,1);return todayKey(d).slice(0,7);};
const label=m=>Number(m.slice(0,4))+"년 "+Number(m.slice(5))+"월";
const bank=k=>{const [l,v]=k.split("/");return EXAM[l]+B().label(l,v);};
/* What was finished in a month. */
function count(st,m){
 const on=d=>String(d||"").slice(0,7)===m,days=Object.keys(st.activity||{}).filter(on).sort(),out={days,units:0,tests:[],lessons:0,scores:[]};
 for(const [k,r] of Object.entries(st.book||{})){if(!on(r?.d))continue;const [l,v,no]=k.split("/");if(/^t/.test(no))out.tests.push({d:r.d,n:bank(l+"/"+v),p:"모의고사 "+no.slice(1),s:r.s+" / "+r.n,pct:Math.round(100*r.s/(r.n||1))});else{out.units++;if(r.n)out.scores.push(100*r.s/r.n);}}
 for(const [k,rs] of Object.entries(st.lt||{})){const [l,id]=k.split("/"),t=LT()?.tests(l).find(t=>t.id===id);for(const r of rs||[])if(on(r.d))out.tests.push({d:r.d,n:t?.name||id,p:"레벨 테스트 "+r.n+"회",s:r.total+" / "+r.max,pct:Math.round(100*r.total/r.max),v:r.grade?"":r.pass?"합격":"불합격"});}
 out.tests.sort((a,b)=>a.d.localeCompare(b.d));
 out.lessons=Object.values(st.done||{}).filter(on).length+Object.values(st.lang||{}).filter(x=>on(x?.done)).length+Object.entries(st.studio||{}).filter(([k,d])=>k.startsWith("done:")&&on(d)).length;
 out.write=Object.values(st.sent||{}).filter(s=>s?.at&&on(todayKey(new Date(s.at)))).length;
 out.time=globalThis.PolyglotTime?.sum(st.time,on,st===state)||0;
 let run=0,last="";out.best=0;for(const d of days){run=last&&todayKey(dayShift(1,new Date(last+"T00:00")))===d?run+1:1;last=d;out.best=Math.max(out.best,run);}
 return out;
}
/* p: {name, groups, study, levels, homework, talk, me} */
function sheet(p,m){
 const st=p.study,a=count(st,m),b=count(st,move(m,-1)),delta=(x,y,u)=>x===y?"지난달과 같음":x>y?"지난달보다 "+(x-y)+u+" 많음":"지난달보다 "+(y-x)+u+" 적음";
 const stat=(t,v,s)=>'<div><small>'+t+'</small><b>'+S(v)+'</b><span>'+esc(s)+'</span></div>',avg=l=>l.length?Math.round(l.reduce((x,y)=>x+y,0)/l.length):null;
 const [y,k]=m.split("-").map(Number),off=(new Date(y,k-1,1).getDay()+6)%7,n=new Date(y,k,0).getDate(),set=st.activity||{};
 const cal='<div class="mr-cal" role="img" aria-label="'+attr("학습한 날 "+a.days.length+"일")+'">'+[...({en:"MTWTFSS",ja:"月火水木金土日",zh:"一二三四五六日"}[globalThis.PolyglotI18n?.lang]||"월화수목금토일")].map(d=>'<b>'+d+'</b>').join("")+'<i style="grid-column:'+(off+1)+'" class="'+cls(1)+'">1</i>'+Array.from({length:n-1},(_,i)=>'<i class="'+cls(i+2)+'">'+(i+2)+'</i>').join("")+'</div>';
 function cls(d){const v=set[m+"-"+String(d).padStart(2,"0")]||0;return v>=8?"h3":v>=3?"h2":v?"h1":"";}
 const langs=LANG_CODES.filter(c=>["book","lt"].some(f=>Object.keys(st[f]||{}).some(x=>x.startsWith(c+"/")))||Object.keys(st.lang||{}).some(x=>x.startsWith(c+":"))||c==="ja"&&Object.keys(st.done||{}).length);
 /* The open level, and below it the levels studied or passed this month: right after moving up the new one alone would say 0%. */
 const passed=(c,i)=>[(c==="ko"?"L":"H")+(i+1),L().levels(c)[i]].some(id=>LT()?.results(c,id,st).some(r=>r.pass));
 const fresh=(c,i)=>{const l=c+"/"+L().levels(c)[i]+"/";return Object.entries(st.book||{}).some(([k,r])=>k.startsWith(l)&&String(r?.d||"").slice(0,7)===m)||[(c==="ko"?"L":"H")+(i+1),L().levels(c)[i]].some(id=>LT()?.results(c,id,st).some(r=>r.pass&&String(r.d).slice(0,7)===m));};
 const road=langs.flatMap(c=>{const top=L().open(c,st,p.levels,"member");return Array.from({length:top+1},(_,i)=>[c,i,top]).filter(([,i])=>i===top||fresh(c,i));}).map(([c,o,top])=>{const q=L().book(c,o,st),won=o<top&&passed(c,o),done=q?q.units+q.reviews+Math.min(q.tests,q.testsTotal):0,all=q?q.unitsTotal+q.reviewsTotal+q.testsTotal:0,pct=all?Math.min(100,Math.round(100*done/all)):0;
  return '<div class="mr-bar"><span>'+S(LMETA[c].name)+' '+S(L().name(c,o))+'</span><span class="bar"><i style="width:'+(won?100:pct)+'%"></i></span><b>'+(won?S("합격"):pct+'%')+'</b></div>';}).join("");
 const weak=(globalThis.PolyglotBank?.weakTypes(st.types)||[]).slice(0,5).map(x=>'<div class="mr-bar"><span>'+S(bank(x.lang+"/"+x.level))+' · '+S(PolyglotBank.nameOf(x.lang,x.type))+'</span><span class="bar low"><i style="width:'+Math.round(100*x.ok/x.n)+'%"></i></span><b>'+Math.round(100*x.ok/x.n)+'%</b></div>').join("");
 const hw=globalThis.PolyglotHomework,given=hw?hw.list(p.homework).filter(h=>h.at.slice(0,7)===m).map(h=>hw.status(h,st)):[],hd=given.reduce((n,s)=>n+s.done,0),ha=given.reduce((n,s)=>n+s.all,0),score=avg(a.scores);
 const sec=(t,h,none)=>'<section><h2>'+t+'</h2>'+(h||'<p class="muted">'+none+'</p>')+'</section>',talk=p.talk?.[m]?.t||"";
 return '<article class="mr"><header><div><small>월간 학습 보고서</small><h1><span translate="no" data-private>'+esc(p.name)+'</span></h1>'+(p.groups?.length?'<p translate="no">'+esc(p.groups.join(", "))+'</p>':'')+'</div><b>'+S(label(m))+'</b></header>'+
  '<div class="mr-stats">'+stat("학습한 날",a.days.length+"일",a.time?"공부한 시간 "+PolyglotTime.text(a.time):delta(a.days.length,b.days.length,"일"))+stat("마친 단원과 복습",a.units+"개",score==null?delta(a.units,b.units,"개"):"문제 평균 "+score+"점")+stat("본 시험",a.tests.length+"번",a.tests.length?"평균 "+avg(a.tests.map(t=>t.pct))+"점":"이번 달 시험 없음")+(a.lessons?stat("마친 레슨",a.lessons+"개",a.best?"가장 길게 "+a.best+"일 연속":delta(a.lessons,b.lessons,"개")):stat("연속 학습",a.best+"일",a.best||b.best?delta(a.best,b.best,"일"):""))+'</div>'+
  '<div class="mr-two">'+sec("학습 달력",cal)+sec("지금 레벨과 교재 진도",road,"아직 시작한 교재가 없습니다.")+'</div>'+
  sec("시험 결과",a.tests.length?'<div class="lt-table-wrap"><table class="lt-table"><thead><tr><th>날짜</th><th>시험</th><th>점수</th><th>결과</th></tr></thead><tbody>'+a.tests.slice(-10).map(t=>'<tr><td>'+esc(t.d.slice(5).replace("-","."))+'</td><th scope="row">'+S(t.n)+' · '+S(t.p)+'</th><td>'+esc(t.s)+'</td><td>'+(t.v?S(t.v):t.pct+'%')+'</td></tr>').join("")+'</tbody></table></div>':"","이번 달에 본 시험이 없습니다.")+
  '<div class="mr-two">'+sec("<span>자주 틀리는 유형</span> <small><span>정답률</span></small>",weak,"자주 틀리는 유형이 없습니다")+sec("숙제와 쓰기",'<p>'+(ha?S("숙제 "+ha+"개 가운데 "+hd+"개를 마쳤습니다."):S("이번 달에 받은 숙제가 없습니다."))+'</p>'+(a.write?'<p>'+S("선생님께 보낸 글 "+a.write+"개")+'</p>':''))+'</div>'+
  (talk?'<section class="mr-talk"><h2>선생님 의견</h2><p translate="no">'+esc(talk)+'</p></section>':'')+'<footer>'+ic("target",13)+'<span>폴리글롯</span> · '+esc(todayKey())+'</footer></article>';
}
/* ---------- pages ---------- */
let people=null,failed=false,shown=null;
async function load(){try{people=await PolyglotAccount.members();failed=false;}catch(e){console.warn(e);people=[];failed=true;}if(location.hash.startsWith("#monthly/"))render(false);}
const me=()=>({id:viewer.id,me:true,name:state.settings.name,groups:viewer.groups,study:state,levels:viewer.levels,homework:viewer.homework,talk:viewer.talk});
function page(id,m){
 const now=todayKey().slice(0,7),own=!id||id==="me"||id===viewer.id;if(!own&&!staff())return home();m=/^\d{4}-(0[1-9]|1[0-2])$/.test(m||"")&&m<=now?m:now;
 const back='<div class="lx-top"><a href="#'+(own?"records":"admin")+'">'+ic("left",15)+(own?"나의 성장":viewer.role==="owner"?"회원 관리":"학생 레벨")+'</a></div>';
 if(!own&&!people){load();return back+pageHead("월간 학습 보고서","학생 기록을 불러오는 중입니다…");}
 const p=own?me():people.find(x=>x.id===id);if(!p)return back+pageHead("월간 학습 보고서",failed?"학생 기록을 불러오지 못했습니다.":"학생을 찾지 못했습니다.");
 shown={p,m};const to=x=>'#monthly/'+(own?"me":p.id)+'/'+x;
 return '<div class="mr-page">'+back+'<div class="mr-tools"><div class="mr-nav"><a class="round" href="'+to(move(m,-1))+'" aria-label="지난달" title="지난달">'+ic("left",16)+'</a><b>'+S(label(m))+'</b>'+(m<now?'<a class="round" href="'+to(move(m,1))+'" aria-label="다음 달" title="다음 달">'+ic("chev",16)+'</a>':'<span class="round" aria-hidden="true"></span>')+'</div><button type="button" class="btn primary" data-mr="print">'+ic("printer",16)+'<span>인쇄 · PDF 저장</span></button></div>'+
  '<div class="panel mr-paper">'+sheet(p,m)+'</div>'+(own?"":'<section class="panel mr-edit"><label class="field"><span>학생에게 전할 의견</span><textarea id="mr-talk" rows="4" maxlength="600">'+esc(p.talk?.[m]?.t||"")+'</textarea></label><p class="muted">저장하면 보고서에 들어가고 학생도 볼 수 있습니다.</p><div class="group"><button type="button" class="btn primary" data-mr="talk">의견 저장</button></div></section>')+'</div>';
}
document.addEventListener("click",async e=>{
 const b=e.target.closest?.("[data-mr]");if(!b||!shown)return;const {p,m}=shown;
 if(b.dataset.mr==="print"){PolyglotPrint.run(sheet(p,m));return;}
 const t=document.querySelector("#mr-talk").value.trim(),v=t?{t,at:Date.now()}:null;b.disabled=true;
 try{await PolyglotAccount.setField(p.id,["talk",m],v);p.talk={...p.talk};if(v)p.talk[m]=v;else delete p.talk[m];toast(T8("의견을 저장했습니다."));render(false);}
 catch(x){console.warn(x);b.disabled=false;toast(T8("의견을 저장하지 못했습니다. 다시 시도해 주세요."));}
});
addEventListener("hashchange",e=>{if(!location.hash.startsWith("#monthly/"))people=null;});
/* The sheets of several learners in one go, one page each. */
function printAll(list,m){
 const l=list.filter(p=>p.study&&(Object.keys(p.study.activity||{}).some(d=>d.startsWith(m))||Object.keys(p.study.book||{}).length));if(!l.length){toast(T8("인쇄할 학습 기록이 없습니다."));return;}
 PolyglotPrint.run(l.map(p=>'<div class="mr-one">'+sheet(p,m)+'</div>').join(""));
}
/* The line on the growth page. */
const row=()=>'<a class="panel rp-line" href="#monthly/me">'+ic("chart",18)+'<span class="grow"><b>월간 학습 보고서</b><small>한 달 동안 공부한 내용을 한 장으로 보고 인쇄합니다</small></span>'+ic("chev",15)+'</a>';
globalThis.PolyglotMonthly={page,row,count,printAll,move,label};
})();
