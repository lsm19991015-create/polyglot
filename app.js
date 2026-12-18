"use strict";

let currentRoute="",adminView={status:"all",page:0,q:""},adminItems=[],adminLoad=0;
const STATUS_NAME={pending:"승인 대기",approved:"이용 중",declined:"가입 거절",revoked:"이용 정지"};
function sidebar(section,route=""){
 const weeks=getWeek(),weekCount=weeks.filter(d=>state.activity[todayKey(d)]).length;
 const nav=a=>'<a href="#'+a[0]+'" class="nav-item '+(section===a[0]?"active":"")+'" '+(section===a[0]?'aria-current="page"':'')+'>'+ic(a[1],18)+esc(a[2])+'</a>';
 return '<aside id="sidebar" class="sidebar" aria-label="주 메뉴"><a href="#home" class="brand"><img src="assets/mark.svg" alt=""><span><strong>폴리글롯</strong><small>POLYGLOT</small></span></a>'+langSwitch(langOfRoute(route)?currentLang(route):"")+'<nav><div class="nav-group lang-group"><span class="nav-title">'+esc(LMETA[currentLang(route)].name)+' 학습</span>'+langMenu(currentLang(route),route)+'</div><div class="nav-group"><span class="nav-title">나의 학습</span>'+nav(["home","globe","언어 선택"])+NAV.slice(4).map(nav).join("")+nav(["download","download","앱 다운로드"])+'</div>'+(viewer?.role==="owner"?'<div class="nav-group"><span class="nav-title">학습실 관리</span>'+nav(["admin","settings","회원 관리"])+'</div>':viewer?.role==="teacher"?'<div class="nav-group"><span class="nav-title">학습실 관리</span>'+nav(["admin","chart","학생 레벨"])+'</div>':'')+'</nav><div class="sidebar-bottom">'+speedControl(true)+'<div class="week-box"><div class="week-top"><b>'+ic("flame",15)+'이번 주 학습</b><small>'+weekCount+' / '+state.settings.days+'일</small></div><div class="week-days">'+weeks.map((d,i)=>'<span class="'+(todayKey(d)===todayKey()?"today ":"")+(state.activity[todayKey(d)]?"yes":"")+'" title="'+todayKey(d)+(state.activity[todayKey(d)]?" 학습함":"")+'">'+"월화수목금토일"[i]+'</span>').join("")+'</div></div><div class="user-row"><span class="avatar">'+esc(state.settings.name.slice(0,1))+'</span><span><b>'+esc(state.settings.name)+'</b><small>'+(viewer?.role==="owner"?"학습실 관리자":viewer?.role==="teacher"?"교사":"학습 회원")+'</small></span><button class="round" data-do="settings" aria-label="학습 설정" title="학습 설정">'+ic("settings",17)+'</button></div></div></aside>';
}
function render(scroll=true){
 if(!viewer)return;
 const route=(location.hash.slice(1)||"home").replace(/^\//,""),[page,a,b,c]=route.split("/");
 if(currentRoute!==route){if(!route.startsWith("lesson/"))currentKey="";if(page!=="review")reviewRun=null;courseFilter="all";stopSpeech();}
 currentRoute=route;
 let content,section=page;
 const code=langOfRoute(route);
 if(code&&state.settings.lang!==code){state.settings.lang=code;persist();}
 if(page==="studio"&&(!a||(["ko","en","zh"].includes(a)&&!b))){location.replace("#"+(a||"ja"));return;}
 const lockPage=viewer.role==="member"&&globalThis.PolyglotLock?PolyglotLock.check(route):null;
 if(lockPage){content=lockPage;section=page==="lesson"?"courses":page;}
 else if(page==="home")content=home();
 else if(page==="ko"&&(a==="daily"||a==="business")&&globalThis.KotobaLang)content=KotobaLang.page("ko",a,b);
 else if(page==="ja"||page==="ko")content=langHub(page);
 else if(page==="studio")content='';
 else if((page==="en"||page==="zh")&&!a)content=langHub(page);
 else if((page==="en"||page==="zh")&&a==="courses"&&!b)content=levelCourses(page);
 else if((page==="en"||page==="zh")&&globalThis.KotobaLang)content=KotobaLang.page(page,a,b);
 else if(page==="book"&&globalThis.PolyglotBook)content=PolyglotBook.page(a,b,c);
 else if(page==="lt"&&globalThis.PolyglotLT)content=PolyglotLT.page(a,b,c);
 else if(page==="script"&&globalThis.PolyglotScript)content=PolyglotScript.page(a,b);
 else if(page==="courses")content=courses(a);
 else if(page==="daily"||page==="business")content=coursePage(page);
 else if(page==="review")content=review();
 else if(page==="records")content=records();
 else if(page==="lesson"&&COURSES[a]&&/^\d+$/.test(b||"")){section=LEVELS.includes(a)?"courses":a;content=openLesson(a,Number(b));}
 else if(page==="admin"&&(viewer.role==="owner"||viewer.role==="teacher"))content=adminPage();
 else if(page==="download"&&globalThis.PolyglotApp)content=PolyglotApp.page();
 else{section="home";content=home();}
 const chartOpen=document.querySelector("#kana-chart")?.open;const prev=window.scrollY;
 document.querySelector("#layout").innerHTML=sidebar(section,route)+'<button class="scrim" data-do="menu" aria-label="메뉴 닫기"></button><div class="main-shell"><div class="mobile-bar"><a href="#home"><img src="assets/mark.svg" alt="">폴리글롯</a>'+(code?'<a class="lang-chip" href="#'+code+'" style="--lang-color:'+LMETA[code].color+'">'+esc(LMETA[code].name)+'</a>':'')+'<button class="spd-chip" data-do="speed" aria-label="듣기 속도" aria-expanded="false" aria-controls="spd-pop">'+ic("volume",16)+'<span class="spd-chip-val">'+speechRate().toFixed(1)+'×</span></button><button data-do="menu" aria-label="메뉴 열기" aria-controls="sidebar" aria-expanded="false">'+ic("menu",22)+'</button></div><div class="spd-pop" id="spd-pop" hidden>'+speedControl()+'</div><main id="main" tabindex="-1">'+content+'</main></div>';
 if(!scroll&&chartOpen&&document.querySelector("#kana-chart"))document.querySelector("#kana-chart").open=true;
 if(scroll){window.scrollTo(0,0);}else{window.scrollTo(0,prev);}
 if(page==="studio"&&!lockPage)globalThis.KotobaStudio?.render();
 if(page==="script")globalThis.PolyglotScript?.mount();
 if(page==="lt"&&!lockPage)globalThis.PolyglotLT?.mount();
 if(page==="ko")globalThis.PolyglotScript?.koGloss?.(document.querySelector(".sc-strip"));
 document.title=(document.querySelector("main h1")?.textContent||"학습 홈")+" · 폴리글롯";
 if(page==="admin"&&(viewer.role==="owner"||viewer.role==="teacher"))loadMembers();
}
function openDialog(html){const d=document.querySelector("#modal");d.innerHTML=html;if(!d.open)d.showModal();}
function closeDialog(){document.querySelector("#modal").close();}
function settings(){
 openDialog('<div class="modal-top"><h2>학습 설정</h2><button class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div><div class="field ui-lang-field"><span>화면 언어</span>'+PolyglotI18n.picker()+'</div><form id="settings-form"><label class="field">화면에 표시할 이름<input type="text" id="user-name" required maxlength="50" value="'+attr(state.settings.name)+'"></label><label class="field">주간 학습 목표<select id="goal-days">'+[1,2,3,4,5,6,7].map(n=>'<option value="'+n+'" '+(state.settings.days===n?"selected":"")+'>주 '+n+'일</option>').join("")+'</select></label><div class="field">'+speedControl()+'</div><p class="foot-note">'+esc(viewer.email)+' · <span>학습 기록은 계정에 저장되어 어느 기기에서나 이어집니다.</span></p><div class="group"><button class="plain" type="button" data-do="logout">로그아웃</button>'+(globalThis.PolyglotAccount?.canResetPassword()?'<button class="plain" type="button" data-do="password">비밀번호 변경 메일</button>':'')+'<button class="btn primary" type="submit">설정 저장</button></div></form>');
}
function adminPage(){
 if(viewer.role==="teacher")return pageHead("학생 레벨","학생별 레벨 테스트 결과와 열린 레벨을 확인하세요.")+'<section class="panel list-panel member-panel"><div id="member-list"><p class="empty-small">회원 목록을 불러오는 중입니다.</p></div></section>';
 return pageHead("회원 관리","가입 신청을 승인하고, 회원별 학습 진도를 확인하세요. 교사 권한을 받은 회원은 교사용·정답지를 인쇄할 수 있습니다.",'<button class="btn" data-do="copy-link">'+ic("chat",15)+'학습실 주소 복사</button>')+
 '<div id="member-counts" class="stat-grid"></div><section class="panel list-panel member-panel"><div class="table-head"><h2>회원 목록</h2><select id="member-filter" aria-label="회원 상태">'+[["all","전체 상태"],...Object.entries(STATUS_NAME)].map(([v,t])=>'<option value="'+v+'" '+(adminView.status===v?"selected":"")+'>'+t+'</option>').join("")+'</select></div><form id="member-search"><input id="member-query" type="search" placeholder="이름 또는 이메일" aria-label="이름 또는 이메일" value="'+attr(adminView.q)+'"><button class="btn">검색</button></form><div id="member-list"><p class="empty-small">회원 목록을 불러오는 중입니다.</p></div></section>';
}
const LANG_SHORT=[["ja","일본어"],["ko","한국어"],["en","영어"],["zh","중국어"]];
function memberProgress(m){
 const s=m.summary;if(m.status!=="approved")return "";
 if(!s)return '<div class="member-progress"><small class="muted">아직 학습 기록이 없습니다.</small></div>';
 const done=LANG_SHORT.reduce((n,[c])=>n+(s[c]?.done||0),0);
 return '<div class="member-progress">'+LANG_SHORT.map(([c,n])=>{const p=s[c]||{done:0,total:0},pct=p.total?Math.round(100*p.done/p.total):0;
  return '<span class="mp-lang"><small>'+n+' '+p.done+'/'+(p.total||"-")+'</small><i><b style="width:'+pct+'%"></b></i></span>';}).join("")+
  '<small class="mp-meta"><span>완료 '+done+'개</span>'+(s.lastDay?' · <span>최근 학습 '+esc(s.lastDay)+'</span>':'')+'</small></div>';
}
async function loadMembers(){
 const id=++adminLoad;const area=document.querySelector("#member-list");if(!area)return;
 globalThis.KotobaStudio?.ensure?.("ko");/* TOPIK course lessons, for the open level of Korean learners */
 try{const all=await PolyglotAccount.members();if(id!==adminLoad||!area.isConnected)return;
  if(viewer.role==="teacher"){adminItems=all.filter(m=>m.status==="approved"&&!m.teacher&&m.id!==viewer.id);
   area.innerHTML=adminItems.length?adminItems.map((m,i)=>'<div class="member-row"><div class="grow"><b>'+esc(m.name)+'</b><small>'+esc(m.email)+'</small>'+memberLevels(m)+'</div><div class="group"><button class="btn" data-levels="'+i+'">레벨 보기</button></div></div>').join(""):'<div class="empty-small">학생이 없습니다.</div>';return;}
  const counts={};all.forEach(m=>counts[m.status]=(counts[m.status]||0)+1);
  const q=adminView.q.toLowerCase();
  adminItems=all.filter(m=>(adminView.status==="all"||m.status===adminView.status)&&(!q||m.name.toLowerCase().includes(q)||m.email.toLowerCase().includes(q)));
  document.querySelector("#member-counts").innerHTML=[["승인 대기",counts.pending||0],["이용 중",counts.approved||0],["정지·거절",(counts.revoked||0)+(counts.declined||0)]].map(([t,n])=>'<div class="panel stat"><p>'+t+'</p><h2>'+n+'명</h2></div>').join("");
  area.innerHTML=adminItems.length?adminItems.map((m,i)=>'<div class="member-row"><div class="grow"><b>'+esc(m.name)+(m.id===viewer.id?' <span class="tag">관리자</span>':m.teacher?' <span class="tag tag-teacher">교사</span>':'')+'</b><small>'+esc(m.email)+(m.provider==="google"?' · Google':'')+(m.created?' · <span>신청 '+todayKey(new Date(m.created))+'</span>':'')+'</small>'+memberProgress(m)+memberLevels(m)+'</div><span class="tag">'+STATUS_NAME[m.status]+'</span><div class="group">'+
   (m.id===viewer.id||m.status!=="approved"?'':'<button class="btn" data-levels="'+i+'">레벨</button>')+
   (m.id===viewer.id||m.status!=="approved"?'':'<button class="btn" data-teacher="'+i+'" aria-pressed="'+m.teacher+'">'+(m.teacher?"교사 권한 해제":"교사 권한 주기")+'</button>')+
   (m.id===viewer.id?'':(m.status==="pending"?'<button class="btn" data-member="'+i+'" data-to="declined">거절</button>':'')+'<button class="btn '+(m.status!=="approved"?"primary":"")+'" data-member="'+i+'" data-to="'+(m.status==="approved"?"revoked":"approved")+'">'+(m.status==="approved"?"이용 정지하기":m.status==="pending"?"승인":"이용 허용")+'</button>')+'</div></div>').join(""):'<div class="empty-small">조건에 맞는 회원이 없습니다.</div>';
 }catch(e){console.warn(e);if(area.isConnected)area.innerHTML='<p class="empty-small">'+(viewer.role==="teacher"&&e?.code==="permission-denied"?'<span>학생 기록을 볼 권한이 아직 설정되지 않았습니다. 관리자에게 문의하세요.</span>':'<span>회원 목록을 불러오지 못했습니다.</span> <button class="plain" data-do="reload-members">다시 시도</button>')+'</p>';}
}
/* One line per language with level tests: the level the learner may study up to. */
function memberLevels(m){
 const L=globalThis.PolyglotLock;if(!L||m.status!=="approved"||m.teacher||m.id===viewer.id)return "";
 const parts=LANG_SHORT.filter(([c])=>L.on(c)).map(([c,n])=>{const o=L.open(c,m.study,m.levels,"member");return '<span>'+n+'</span> '+esc(L.name(c,o))+(Number.isInteger(m.levels?.[c])?' <span>(지정)</span>':'');});
 return parts.length?'<small class="member-levels"><span>열린 레벨</span>: '+parts.join(" · ")+'</small>':"";
}
/* The level dialog of one learner: level test table per language and, for the admin, the open level. */
function levelDialog(index){
 const m=adminItems[index],L=globalThis.PolyglotLock,T=globalThis.PolyglotLT;if(!m||!L||!T)return;
 const langs=LANG_SHORT.filter(([c])=>L.on(c));
 openDialog('<div class="modal-top"><h2>'+esc(m.name)+' · <span>레벨</span></h2><button class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div>'+
  (langs.length?langs.map(([c,n])=>{
   const auto=L.auto(c,m.study),man=Number.isInteger(m.levels?.[c])?m.levels[c]:null,o=man!=null?man:auto,b=L.book(c,o,m.study),cs=b?null:L.course(c,o,m.study);
   const ctl=m.teacher?'<p class="muted">교사는 레벨 잠금이 없습니다.</p>':
    '<div class="ml-open"><span>열린 레벨</span>'+(viewer.role==="owner"?'<select data-level-set="'+index+'" data-lang="'+c+'" aria-label="'+attr(n+" 열린 레벨")+'"><option value=""'+(man==null?' selected':'')+'>자동</option>'+L.levels(c).map((x,i)=>'<option value="'+i+'"'+(man===i?' selected':'')+'>'+esc(L.name(c,i))+'</option>').join("")+'</select><small class="muted"><span>자동으로 열리는 레벨</span>: '+esc(L.name(c,auto))+'</small>':'<b>'+esc(L.name(c,o))+'</b>')+'</div>'+
    (b?'<p class="muted">'+esc(L.name(c,o))+' <span>교재</span>: <span>단원 '+b.units+'/'+b.unitsTotal+'</span> · <span>복습 '+b.reviews+'/'+b.reviewsTotal+'</span> · <span>모의고사 '+b.tests+'/'+b.testsTotal+'</span></p>'
     :cs?'<p class="muted">'+esc(L.name(c,o))+' <span>코스</span>: <span>레슨 '+cs.done+'/'+cs.total+'</span></p>':'');
   return '<section class="ml-lang"><h3>'+n+'</h3>'+(T.has(c)?T.table(c,m.study,false):'<p class="muted">레벨 테스트 준비 중</p>')+ctl+'</section>';}).join("")+
   (viewer.role==="owner"?'<p class="foot-note">레벨을 지정하면 레벨 테스트 합격·교재(코스) 완료에 따른 자동 해제 대신 지정한 레벨까지만 열립니다. 자동을 고르면 다시 조건에 따라 열립니다.</p>':'')
  :''));
}
async function setMemberLevel(sel){
 const m=adminItems[Number(sel.dataset.levelSet)],lang=sel.dataset.lang;if(!m)return;sel.disabled=true;
 const v=sel.value===""?null:Number(sel.value);
 try{await PolyglotAccount.setLevel(m.id,lang,v);if(v==null)delete m.levels[lang];else m.levels[lang]=v;toast("열린 레벨을 변경했습니다.");levelDialog(Number(sel.dataset.levelSet));loadMembers();}
 catch{sel.disabled=false;toast("레벨을 변경하지 못했습니다. 다시 시도해 주세요.");}
}
function statusConfirm(index,to){const m=adminItems[index];if(!m)return;const title=to==="revoked"?"학습실 이용을 정지할까요?":to==="declined"?"가입 신청을 거절할까요?":"학습실 이용을 승인할까요?";
 openDialog('<h2>'+title+'</h2><p class="explain">'+esc(m.name)+' · '+esc(m.email)+'</p><div class="group"><button class="btn" data-dismiss>취소</button><button class="btn primary" data-apply="'+index+'" data-to="'+to+'">확인</button></div>');}
/* Teacher rights: the member can print teacher versions and answer keys. Only the admin can change it (Firestore rules). */
async function toggleTeacher(btn){
 const m=adminItems[Number(btn.dataset.teacher)];if(!m)return;btn.disabled=true;
 try{await PolyglotAccount.setTeacher(m.id,!m.teacher);toast(m.teacher?"교사 권한을 해제했습니다.":"교사 권한을 주었습니다.");await loadMembers();}
 catch{btn.disabled=false;toast("권한을 변경하지 못했습니다. 다시 시도해 주세요.");}
}
async function applyMember(btn){
 const m=adminItems[Number(btn.dataset.apply)];if(!m)return;btn.disabled=true;
 try{await PolyglotAccount.setStatus(m.id,btn.dataset.to);closeDialog();toast("회원 상태를 변경했습니다.");await loadMembers();}
 catch{btn.disabled=false;toast("상태를 변경하지 못했습니다. 다시 시도해 주세요.");}
}
function handleAction(act){
 if(act==="speed"){const pop=document.querySelector("#spd-pop");if(pop){pop.hidden=!pop.hidden;document.querySelector('.mobile-bar [data-do="speed"]')?.setAttribute("aria-expanded",String(!pop.hidden));}return;}
 if(act==="menu"){const el=document.querySelector(".sidebar"),on=el.classList.toggle("open");document.querySelector(".scrim").classList.toggle("shown",on);document.querySelector('.mobile-bar [data-do="menu"]').setAttribute("aria-expanded",String(on));}
 if(act==="settings")settings();if(act==="advance")advance();if(act==="finish")finishLesson();
 if(act==="sample"){const s=session(currentKey);if(s.draft.trim()){s.seen=true;persist();render(false);}}
 if(act==="review-start"){const keys=Object.keys(state.cards).filter(k=>state.cards[k].due<=todayKey());if(keys.length){reviewRun={keys,index:0,show:false};render();}}
 if(act==="review-end"){reviewRun=null;render();}
 if(act==="review-reveal"){reviewRun.show=true;render(false);}
 if(act==="reload-members")loadMembers();
 if(act==="logout"){closeDialog();PolyglotAccount.signOut();}
 if(act==="password"){PolyglotAccount.resetPassword().then(()=>toast("비밀번호 변경 메일을 보냈습니다. 메일함을 확인해 주세요.")).catch(()=>toast("메일을 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요."));}
 if(act==="copy-link"){const url=location.origin+location.pathname;navigator.clipboard?.writeText(url).then(()=>toast("학습실 주소를 복사했습니다. 가입은 이 주소에서 신청합니다.")).catch(()=>copyDialog(url));if(!navigator.clipboard)copyDialog(url);}
}
function copyDialog(url){openDialog('<h2>학습실 주소</h2><label class="field">복사할 주소<input type="text" value="'+attr(url)+'" readonly></label><button class="btn" data-dismiss>닫기</button>');document.querySelector("dialog input").select();}
document.addEventListener("click",e=>{
 const t=e.target.closest("button,a");if(!t)return;const x=t.dataset;
 if(x.dismiss!==undefined){closeDialog();return;}
 if(x.do)handleAction(x.do);
 else if(x.speak!==undefined)speak(x.speak);
 else if(x.save!==undefined)toggleWord(x.save,x.reading,x.meaning);
 else if(x.step!==undefined)setStep(Number(x.step));
 else if(x.kana!==undefined){kanaSet=Number(x.kana);render(false);document.querySelector("#kana-chart").open=true;}
 else if(x.quiz!==undefined)pickAnswer(Number(x.quiz),Number(x.choice));
 else if(x.reviewFilter){reviewFilter=x.reviewFilter;render(false);}
 else if(x.remove!==undefined){openDialog('<h2>복습 카드를 삭제할까요?</h2><p class="explain">'+esc(state.cards[x.remove]?.front)+'</p><div class="group"><button class="btn" data-dismiss>취소</button><button class="btn primary" data-delete-card="'+attr(x.remove)+'">삭제</button></div>');}
 else if(x.deleteCard!==undefined){delete state.cards[x.deleteCard];persist();closeDialog();render(false);}
 else if(x.rating&&reviewRun){const v=state.cards[reviewRun.keys[reviewRun.index]];v.stage=x.rating==="good"?Math.min(4,v.stage+1):0;v.due=todayKey(dayShift([1,3,7,14,30][v.stage]));reviewRun.index++;reviewRun.show=false;activity();render(false);}
 else if(x.member!==undefined)statusConfirm(Number(x.member),x.to);
 else if(x.teacher!==undefined)toggleTeacher(t);
 else if(x.levels!==undefined)levelDialog(Number(x.levels));
 else if(x.apply!==undefined)applyMember(t);
 });
document.addEventListener("change",e=>{
 const t=e.target;if(t.id==="course-filter"){courseFilter=t.value;render(false);}
 if(t.id==="translations"){showTranslation=t.checked;render(false);}
 if(t.id==="transcript"){showTranscript=t.checked;render(false);}
 if(t.dataset.criterion!==undefined){const s=session(currentKey);s.checks[t.dataset.criterion]=t.checked;persist();document.querySelector('[data-do="finish"]').disabled=!canFinish(itemFor(currentKey),s);}
 if(t.id==="member-filter"){adminView.status=t.value;adminView.page=0;loadMembers();}
 if(t.dataset.levelSet!==undefined)setMemberLevel(t);
});
document.addEventListener("input",e=>{if(e.target.id==="draft"){const s=session(currentKey);s.draft=e.target.value;persist();const b=document.querySelector('[data-do="sample"]');if(b)b.disabled=!s.draft.trim();const f=document.querySelector('[data-do="finish"]');if(f)f.disabled=!canFinish(itemFor(currentKey),s);}});
document.addEventListener("submit",e=>{
 if(e.target.id==="settings-form"){e.preventDefault();const name=document.querySelector("#user-name").value.trim();if(!name)return;Object.assign(state.settings,{name,days:Number(document.querySelector("#goal-days").value)});persist();globalThis.PolyglotAccount?.rename(name);closeDialog();render(false);toast("학습 설정을 저장했습니다.");}
 if(e.target.id==="member-search"){e.preventDefault();adminView.q=document.querySelector("#member-query").value.trim();adminView.page=0;loadMembers();}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector(".sidebar.open"))handleAction("menu");});
window.addEventListener("hashchange",()=>{const d=document.querySelector("dialog");if(d.open)d.close();render();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){stopSpeech();flush();}});
window.addEventListener("pagehide",flush);
async function boot(){
 try{PolyglotAccount.start(({viewer:v,saved})=>{viewer=v;saved=saved&&typeof saved==="object"?saved:{};
 state={...structuredClone(EMPTY),...saved,settings:{...EMPTY.settings,name:v.name||EMPTY.settings.name,...saved.settings}};baseline=snapshot();render();});
 }catch{document.querySelector("#layout").innerHTML='<main><section class="empty-panel"><h1>학습실을 열지 못했습니다</h1><p>연결을 확인한 뒤 다시 시도해 주세요.</p><a class="btn" href="./">다시 열기</a></section></main>';}
}
globalThis.KotobaStudioSync={get:()=>state.studio,write(key,value){if(!viewer)return;if(value===undefined)delete state.studio[key];else state.studio[key]=value;persist();},activity(){if(viewer)activity();}};
boot();

