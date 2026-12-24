"use strict";

let currentRoute="",packsTried="",adminView={status:"all",sort:"",page:0,q:""},adminItems=[],adminLoad=0;
const STATUS_NAME={pending:"승인 대기",approved:"이용 중",declined:"가입 거절",revoked:"이용 정지"};
function sidebar(route=""){
 const due=dueCount(),code=currentLang(route),place=menuPlace(route);
 const nav=([k,href,icon,t])=>'<a href="#'+href+'" class="nav-item '+(place===k?"active":"")+'" '+(place===k?'aria-current="page"':'')+'>'+ic(icon,19)+'<span>'+esc(t)+'</span>'+(k==="review"?'<em class="nav-badge"'+(due?'':' hidden')+'>'+(due>99?"99+":due)+'</em>':(k==="admin"||k==="homework")&&viewer?.role!=="member"?globalThis.PolyglotDesk?.badge(k)||'':'')+'</a>';
 const admin=viewer?.role==="owner"?["admin","admin","list","회원 관리"]:viewer?.role==="teacher"?["admin","admin","list","학생 레벨"]:null;
 return '<aside id="sidebar" class="sidebar" aria-label="주 메뉴">'+langPick(code)+'<nav>'+mainMenu(code).map(nav).join("")+'</nav><div class="side-foot">'+(admin?nav(admin)+(globalThis.PolyglotHomework?nav(["homework","homework","pen","숙제 관리"]):''):globalThis.PolyglotHomework?.any()?nav(["homework","homework","pen","숙제"]):'')+(globalThis.PolyglotApp?.inProgram()?'':nav(["download","download","download","앱 설치"]))+
 nav(["help","help","info","사용 방법"])+'<button type="button" class="nav-item" data-do="search">'+ic("search",19)+'<span>검색</span><kbd aria-hidden="true">Ctrl K</kbd></button><button type="button" class="nav-item" data-do="settings">'+ic("settings",19)+'<span>설정</span></button></div></aside>';
}
/* A page still waiting for its material after a while (or at once without a connection) says so and offers to try again;
   when the connection is back it tries by itself. */
let waitTimer=0,waitFor=null,waitOn=["",0];
function watchWait(content){
 clearTimeout(waitTimer);waitFor=null;if(!content.includes("불러오는 중")){waitOn=["",0];return;}
 if(waitOn[0]!==currentRoute)waitOn=[currentRoute,Date.now()];
 const at=currentRoute,el=[...document.querySelectorAll("#main :is(h1,h2,p,span)")].find(e=>e.textContent.includes("불러오는 중"));if(!el)return;waitFor=el;
 waitTimer=setTimeout(()=>{if(currentRoute!==at||!el.isConnected||document.querySelector(".wait-more"))return;
  const n=document.createElement("section");n.className="panel wait-more";n.setAttribute("role","status");n.innerHTML='<p>아직 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</p><button type="button" class="btn" data-do="retry">다시 시도</button>';document.querySelector("#main").append(n);},Math.max(50,waitOn[1]+(navigator.onLine?8000:1500)-Date.now()));
}
/* "polyglot:retry": whoever noted a failed download forgets it, so the page asks for it again. */
const retry=()=>{packsTried="";waitOn=["",0];document.dispatchEvent(new Event("polyglot:retry"));render(false);};
addEventListener("online",()=>setTimeout(()=>{if(waitFor?.isConnected||document.querySelector("#main [data-do=retry],#main [data-pl=load],#main [data-vw-do=load]"))retry();},300));
function render(scroll=true){
 if(!viewer)return;
 const route=(location.hash.slice(1)||"home").replace(/^\//,""),[page,a,b,c]=route.split("/");
 /* Not approved yet: the waiting page and the first units, nothing else (account.js). */
 if(viewer.trial&&!PolyglotAccount.tryRoute(route)){if(route!=="home"){location.replace("#home");return;}currentRoute=route;stopSpeech();PolyglotAccount.waiting();return;}
 /* An address without its language, or with an unknown one: the language being studied. */
 if(/^(book|bank|words|dictation|speaking|grammar|kanji|read|write|oral|story|idiom|sound|listen|view|lt|place|script|practice|record)$/.test(page)&&!LANG_CODES.includes(a)){location.replace("#"+page+"/"+currentLang(""));return;}
 if(currentRoute!==route){if(document.querySelector("#status.show:not(.act)")&&currentRoute&&Date.now()-toastAt>700)document.querySelector("#status").classList.remove("show");if(!route.startsWith("lesson/"))currentKey="";if(page!=="review")reviewRun=null;courseFilter="all";stopSpeech();}
 const P=PolyglotPacks;
 /* The page's lessons are still on their way: what is on screen stays until they are here. */
 if(!P.ready(route)&&packsTried!==route){
  const here=()=>(location.hash.slice(1)||"home").replace(/^\//,"")===route,slow=setTimeout(()=>{const m=document.querySelector("main:not(.splash)");if(m&&here())m.innerHTML='<section class="empty-panel"><span class="acc-spin" aria-hidden="true"></span><p>학습 자료를 불러오는 중입니다…</p></section>';},400);
  P.need(route).then(ok=>{clearTimeout(slow);if(!ok)packsTried=route;if(here())render(scroll);});return;}
 packsTried="";
 currentRoute=route;
 let content;
 const code=langOfRoute(route);
 if(code&&state.settings.lang!==code){state.settings.lang=code;persist();}
 P.keep(state.settings.lang);globalThis.PolyglotVoice?.prepare(route);
 /* Before the page is built: cards and icons take their colours from the language's theme. */
 globalThis.PolyglotLook?.apply(route);
 if(page==="studio"&&(!a||(["ko","en","zh"].includes(a)&&!b))){location.replace("#"+(a||"ja"));return;}
 const lockPage=viewer.role==="member"&&globalThis.PolyglotLock?PolyglotLock.check(route):null;
 if(lockPage){content=lockPage;}
 else if(page==="home")content=home();
 else if(page==="ko"&&(a==="daily"||a==="business")&&globalThis.KotobaLang)content=KotobaLang.page("ko",a,b);
 else if(LANG_CODES.includes(page)&&!a||page==="ja"||page==="ko")content=today(page);
 else if(page==="display"&&globalThis.PolyglotLook)content=PolyglotLook.page(a);
 else if(page==="practice"&&LANG_CODES.includes(a))content=practicePage(a);
 else if(page==="studio")content='';
 else if((page==="en"||page==="zh")&&a==="courses"&&!b)content=levelCourses(page);
 else if((page==="en"||page==="zh")&&globalThis.KotobaLang)content=KotobaLang.page(page,a,b);
 else if(page==="book"&&globalThis.PolyglotBook)content=PolyglotBook.page(a,b,c);
 else if(page==="lt"&&globalThis.PolyglotLT)content=PolyglotLT.page(a,b,c);
 else if(page==="monthly"&&globalThis.PolyglotMonthly)content=PolyglotMonthly.page(a,b);
 else if(page==="cert"&&globalThis.PolyglotCert)content=PolyglotCert.page(a,b,c);
 else if(page==="record"&&globalThis.PolyglotRecord)content=PolyglotRecord.page(a,b,c);
 else if(page==="fixes"&&globalThis.PolyglotFix)content=PolyglotFix.page();
 else if(page==="asks"&&globalThis.PolyglotAsk)content=PolyglotAsk.page();
 else if(page==="classes"&&globalThis.PolyglotClasses)content=PolyglotClasses.page();
 else if(page==="help"&&globalThis.PolyglotHelp)content=PolyglotHelp.page();
 else if(page==="view"&&globalThis.PolyglotViews)content=PolyglotViews.page(a,b);
 else if(page==="listen"&&globalThis.PolyglotListen)content=PolyglotListen.page(a);
 else if(page==="place"&&globalThis.PolyglotPlace)content=PolyglotPlace.page(a);
 else if(page==="bank"&&globalThis.PolyglotBank)content=PolyglotBank.page(a,b,c,route.split("/")[4]);
 else if(globalThis.PolyglotPlus?.has(page))content=PolyglotPlus.page(page,a,b,c);
 else if(globalThis.PolyglotTools?.has(page))content=PolyglotTools.page(page,a,b,c,route.split("/")[4]);
 else if(page==="homework"&&globalThis.PolyglotHomework)content=PolyglotHomework.page();
 else if(page==="script"&&globalThis.PolyglotScript)content=PolyglotScript.page(a,b);
 else if(page==="courses")content=courses(a);
 else if(page==="daily"||page==="business")content=coursePage(page);
 else if(page==="review")content=review(a);
 else if(page==="records")content=records();
 else if(page==="lesson"&&COURSES[a]&&/^\d+$/.test(b||"")){content=openLesson(a,Number(b));}
 else if(page==="admin"&&(viewer.role==="owner"||viewer.role==="teacher"))content=adminPage();
 else if(page==="reports"&&viewer.role==="owner"&&globalThis.PolyglotReport)content=PolyglotReport.page();
 else if(page==="download"&&globalThis.PolyglotApp)content=PolyglotApp.page();
 else content=home();
 const chartOpen=document.querySelector("#kana-chart")?.open;const prev=window.scrollY;
 const study=lockPage?null:studyOf(route);shownDay=todayKey();if(menuWatch)watchMenu(false);
 if(study)document.querySelector(".cheer")?.remove();/* studying begins: the badge card makes room */
 document.querySelector("#layout").innerHTML=study?'<div class="main-shell study-shell">'+(reviewRun?'':studyBar(study)+'<div class="spd-pop" id="spd-pop" hidden>'+speedControl()+'</div>')+'<main id="main" tabindex="-1"'+(scroll?' class="enter"':'')+'>'+content+'</main></div>':sidebar(route)+'<button class="scrim" data-do="menu" aria-label="메뉴 닫기"></button><div class="main-shell">'+(globalThis.PolyglotLook?.ornament(route)||"")+'<div class="mobile-bar">'+langPick(currentLang(route))+'<button class="bar-icon" data-do="search" aria-label="검색">'+ic("search",21)+'</button><button class="bar-icon" data-do="settings" aria-label="설정">'+ic("settings",21)+'</button></div><main id="main" tabindex="-1"'+(scroll?' class="enter"':'')+'>'+content+'</main></div>'+tabbar(route);
 watchWait(content);
 if(!scroll&&chartOpen&&document.querySelector("#kana-chart"))document.querySelector("#kana-chart").open=true;
 if(scroll){window.scrollTo(0,0);}else{window.scrollTo(0,prev);}
 if(page==="studio"&&!lockPage)globalThis.KotobaStudio?.render();
 if(page==="script")globalThis.PolyglotScript?.mount();
 if(page==="lt"&&!lockPage)globalThis.PolyglotLT?.mount();
 if(page==="ko")globalThis.PolyglotScript?.koGloss?.(document.querySelector(".sc-strip"));
 if(study&&menuPlace(route)==="practice")setTimeout(()=>{if(currentRoute===route)noteRecent(route,study[1]);},900);
 document.title=(document.querySelector("main h1")?.textContent||"학습 홈")+" · 폴리글롯";
 if(page==="admin"&&(viewer.role==="owner"||viewer.role==="teacher"))loadMembers();
}
addEventListener("hashchange",()=>{if(location.hash==="#reports"&&viewer?.role==="owner")globalThis.PolyglotReport?.load();});
/* The back button of a phone closes the open menu instead of leaving the page (dialogs do so by themselves). */
let menuWatch=null;
function watchMenu(on){
 menuWatch?.destroy();menuWatch=null;if(!on||!globalThis.CloseWatcher)return;
 try{const w=menuWatch=new CloseWatcher();w.onclose=()=>{if(menuWatch===w)menuWatch=null;if(document.querySelector(".sidebar.open"))handleAction("menu");};}catch{}
}
function openDialog(html){const d=document.querySelector("#modal");d.innerHTML=html;if(!d.open)d.showModal();}
function closeDialog(){document.querySelector("#modal").close();}
function settings(){
 openDialog('<div class="modal-top"><h2>학습 설정</h2><button class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div><div class="field ui-lang-field"><span>화면 언어</span>'+PolyglotI18n.picker()+'</div>'+(state.settings.lang==="ko"&&globalThis.PolyglotBook?'<div class="set-gloss">'+PolyglotBook.glossPicker(null,"한국어 해설 언어")+'</div>':"")+PolyglotTheme.picker()+'<button type="button" class="set-look" data-do="display">'+ic("brush",19)+'<span>화면 꾸미기<small>언어별 테마, 글꼴, 글자 크기</small></span>'+ic("chev",15)+'</button>'+(globalThis.PolyglotRemind?.row()||"")+'<form id="settings-form"><label class="field">화면에 표시할 이름<input type="text" id="user-name" required maxlength="50" value="'+attr(state.settings.name)+'"></label><label class="field">주간 학습 목표<select id="goal-days">'+[1,2,3,4,5,6,7].map(n=>'<option value="'+n+'" '+(state.settings.days===n?"selected":"")+'>주 '+n+'일</option>').join("")+'</select></label><div class="field">'+speedControl()+'</div>'+PolyglotVoice.picker(currentLang(currentRoute))+'<button class="plain set-tr" type="button" data-do="translate">'+ic("globe",16)+'<span>화면 번역 설정</span></button><p class="foot-note">'+esc(viewer.email)+' · <span>학습 기록은 계정에 저장되어 어느 기기에서나 이어집니다.</span></p><div class="group"><button class="plain" type="button" data-do="logout">로그아웃</button>'+(globalThis.PolyglotAccount?.canResetPassword()?'<button class="plain" type="button" data-do="password">비밀번호 변경 메일</button>':'')+'<button class="btn primary" type="submit">확인</button></div></form>');
}
function adminPage(){
 if(viewer.role==="teacher")return pageHead("학생 레벨","학생별 레벨 테스트 결과와 열린 레벨을 확인하세요.")+'<section class="panel list-panel member-panel"><div id="member-list"><p class="empty-small">회원 목록을 불러오는 중입니다.</p></div></section>';
 return pageHead("회원 관리","가입 신청을 승인하고, 회원별 학습 진도를 확인하세요. 교사 권한을 받은 회원은 교사용·정답지를 인쇄할 수 있습니다.",'<div class="group"><button class="btn" data-do="copy-link">'+ic("share",15)+'<span>학습실 주소 복사</span></button><button class="btn" data-do="member-csv">'+ic("download",15)+'<span>엑셀용 파일 저장</span></button></div>')+
 '<div id="member-asks"></div><div id="member-counts" class="stat-grid"></div><div id="member-reports"></div><section class="panel list-panel member-panel"><div class="table-head"><h2>회원 목록</h2><div class="member-filters"><select id="member-filter" aria-label="회원 상태">'+[["all","전체 상태"],...Object.entries(STATUS_NAME),["idle","2주 넘게 학습하지 않음"]].map(([v,t])=>'<option value="'+v+'" '+(adminView.status===v?"selected":"")+'>'+t+'</option>').join("")+'</select><select id="member-sort" aria-label="정렬">'+[["","가입 신청한 순"],["recent","최근 학습한 순"],["done","많이 완료한 순"],["name","이름순"]].map(([v,t])=>'<option value="'+v+'" '+(adminView.sort===v?"selected":"")+'>'+t+'</option>').join("")+'</select></div></div><form id="member-search"><input id="member-query" type="search" placeholder="이름, 이메일, 반" aria-label="이름, 이메일, 반" value="'+attr(adminView.q)+'"></form><div id="member-list"><p class="empty-small">회원 목록을 불러오는 중입니다.</p></div></section>';
}
const LANG_SHORT=[["ja","일본어"],["ko","한국어"],["en","영어"],["zh","중국어"]];
/* What a learner has really done, from their own record: textbook units, tests and lessons. */
const memberUnits=m=>Object.keys(m.study?.book||{}).length;
const memberLessons=m=>{const t=m.study||{};return Object.keys(t.done||{}).length+Object.values(t.lang||{}).filter(x=>x?.done).length+Object.entries(t.studio||{}).filter(([k,d])=>d&&k.startsWith("done:")).length;};
const memberLangs=m=>LANG_SHORT.filter(([c])=>{const t=m.study||{},has=(o,x)=>Object.keys(o||{}).some(k=>k.startsWith(c+x));return has(t.book,"/")||has(t.lt,"/")||has(t.lang,":")||c==="ja"&&Object.keys(t.done||{}).length>0;});
/* One line for each language being studied: the open level and how much of its textbook is done. */
function memberProgress(m){
 const L=globalThis.PolyglotLock;if(m.status!=="approved"||!L)return "";const units=memberUnits(m),lessons=memberLessons(m),act=m.study?.activity||{},last=Object.keys(act).sort().at(-1)||m.summary?.lastDay||"";
 if(!units&&!lessons&&!last)return '<div class="member-progress"><small class="muted">아직 학습 기록이 없습니다.</small></div>';
 const week=getWeek().filter(d=>act[todayKey(d)]).length,spent=globalThis.PolyglotTime?.week(m.study?.time)||0;
 return '<div class="member-progress">'+memberLangs(m).map(([c,n])=>{const o=L.open(c,m.study,m.levels,"member"),b=L.book(c,o,m.study),done=b?b.units+b.reviews+Math.min(b.tests,b.testsTotal):0,all=b?b.unitsTotal+b.reviewsTotal+b.testsTotal:0,pct=all?Math.min(100,Math.round(100*done/all)):0;
  return '<span class="mp-lang"><small><span>'+n+'</span> '+esc(L.name(c,o))+' · '+pct+'%</small><i><b style="width:'+pct+'%"></b></i></span>';}).join("")+
  '<small class="mp-meta"><span>교재 '+units+'개</span> · <span>레슨 '+lessons+'개</span> · <span>이번 주 '+week+'일</span>'+(spent?' · <span>'+PolyglotTime.text(spent)+'</span>':'')+(last?' · <span'+(memberIdle(m)?' class="m-idle"':'')+'>최근 학습 '+esc(last)+'</span>':'')+'</small></div>';
}
const memberDone=m=>memberUnits(m)+memberLessons(m);
const memberIdle=m=>m.status==="approved"&&m.id!==viewer.id&&(m.summary?.lastDay||(m.created?todayKey(new Date(m.created)):""))<todayKey(dayShift(-14));
/* The member list shown now as a CSV file that Excel opens (with a BOM, so Korean text is read as UTF-8). */
function memberCsv(){
 if(!adminItems.length){toast("저장할 회원이 없습니다.");return;}
 /* A leading = + - @ would be read as a formula. */
 const q=v=>{const s=String(v??"");return '"'+(/^[=+\-@]/.test(s)?"'":"")+s.replace(/"/g,'""')+'"';};
 const rows=[["이름","이메일","상태","교사","가입 신청일","최근 학습일","반","마친 교재 단원·시험","완료 레슨"],...adminItems.map(m=>[m.name,m.email,STATUS_NAME[m.status],m.teacher?"예":"",m.created?todayKey(new Date(m.created)):"",m.summary?.lastDay||"",(m.groups||[]).join(", "),memberUnits(m),memberLessons(m)])];
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv"}));a.download="polyglot-members-"+todayKey()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
/* Learners waiting for the owner to open a level: [language, level to open, level open now, finished]. Either the placement test
   found them ready for more, or they have finished the level that was fixed for them in the level dialog. */
function memberPlaced(m){
 const L=globalThis.PolyglotLock;if(!L||m.status!=="approved"||m.teacher||m.id===viewer.id)return [];
 return LANG_SHORT.filter(([c])=>L.on(c)&&L.base(c,m.levels)==null).map(([c])=>{
  const o=L.open(c,m.study,m.levels,"member"),fixed=Number.isInteger(m.levels?.[c]);
  return [c,fixed?L.auto(c,m.study,{[c+"From"]:o}):L.levels(c).indexOf(m.study?.place?.[c]?.l),o,fixed];}).filter(([,r,o])=>r>o);
}
/* again: only the filters, the order or the search changed, so the records read when the page was opened are used. */
let adminAll=null;
async function loadMembers(again){
 const id=++adminLoad;const area=document.querySelector("#member-list");if(!area)return;
 globalThis.KotobaStudio?.ensure?.("ko");/* TOPIK course lessons, for the open level of Korean learners */
 try{const all=again&&adminAll||await PolyglotAccount.members();adminAll=all;if(viewer.role==="owner"&&!again)globalThis.PolyglotDesk?.take(all);if(id!==adminLoad||!area.isConnected)return;
  if(viewer.role==="teacher"){adminItems=all.filter(m=>m.status==="approved"&&!m.teacher&&m.id!==viewer.id);
   area.innerHTML=adminItems.length?adminItems.map((m,i)=>'<div class="member-row"><div class="grow"><b>'+esc(m.name)+'</b><small>'+esc(m.email)+'</small>'+memberProgress(m)+memberLevels(m)+'</div><div class="group"><button class="btn" data-levels="'+i+'">레벨 보기</button><a class="btn" href="#monthly/'+attr(m.id)+'">보고서</a></div></div>').join(""):'<div class="empty-small">학생이 없습니다.</div>';return;}
  const counts={};all.forEach(m=>counts[m.status]=(counts[m.status]||0)+1);
  const q=adminView.q.toLowerCase();
  adminItems=all.filter(m=>(adminView.status==="all"||(adminView.status==="idle"?memberIdle(m):adminView.status==="closed"?(m.status==="revoked"||m.status==="declined"):m.status===adminView.status))&&(!q||m.name.toLowerCase().includes(q)||m.email.toLowerCase().includes(q)||(m.groups||[]).some(g=>g.toLowerCase().includes(q))));
  const day=m=>m.summary?.lastDay||"";
  if(adminView.sort)adminItems.sort(adminView.sort==="name"?(a,b)=>a.name.localeCompare(b.name,"ko"):adminView.sort==="done"?(a,b)=>memberDone(b)-memberDone(a):(a,b)=>day(b).localeCompare(day(a)));
  document.querySelector("#member-counts").innerHTML=[["pending","승인 대기",counts.pending||0],["approved","이용 중",counts.approved||0],["idle","2주 넘게 쉬는 회원",all.filter(memberIdle).length],["closed","정지·거절",(counts.revoked||0)+(counts.declined||0)]].map(([k,t,n])=>'<button type="button" class="panel stat'+(k==="pending"&&n?" hot":"")+'" data-member-stat="'+k+'" aria-pressed="'+(adminView.status===k)+'"><p>'+t+'</p><h2>'+n+'명</h2></button>').join("");
  const rp=document.querySelector("#member-reports");if(rp)rp.innerHTML='<div class="ad-lines">'+(globalThis.PolyglotReport?.notice(all)||"")+(globalThis.PolyglotFix?.notice(all)||"")+(globalThis.PolyglotClasses?.line()||"")+'</div>';
  /* Requests to join come first on the page; the list below leaves them out unless it is asked for them. */
  const asks=all.filter(m=>m.status==="pending"),box=document.querySelector("#member-asks"),apart=adminView.status==="all"&&!q;
  if(box)box.innerHTML=asks.length?'<section class="panel list-panel ask-panel"><div class="table-head"><h2>가입 신청 '+asks.length+'명</h2>'+(asks.length>1?'<button type="button" class="btn" data-ask="all">모두 승인</button>':'')+'</div>'+asks.map(m=>'<div class="ask-row"><div class="grow"><b translate="no">'+esc(m.name)+'</b><small><span translate="no">'+esc(m.email)+'</span>'+(m.created?' · <span>신청 '+todayKey(new Date(m.created))+'</span>':'')+'</small></div><button type="button" class="btn" data-ask="no" data-id="'+attr(m.id)+'">거절</button><button type="button" class="btn primary" data-ask="ok" data-id="'+attr(m.id)+'">승인</button></div>').join("")+'</section>':"";
  const up=all.flatMap(m=>memberPlaced(m).map(x=>[m,...x]));
  if(box&&up.length&&viewer.role==="owner")box.innerHTML+='<section class="panel list-panel ask-panel"><div class="table-head"><h2>급수를 열어 줄 학생</h2></div>'+up.map(([m,c,r,o,fixed])=>'<div class="ask-row"><div class="grow"><b translate="no">'+esc(m.name)+'</b><small><span>'+esc(LMETA[c].name)+'</span> · '+(fixed?'<span>지정한 급수를 마쳤습니다</span>':'<span>진단 결과</span> '+esc(globalThis.PolyglotLock.name(c,r)))+' · <span>지금 열린 급수</span> '+esc(globalThis.PolyglotLock.name(c,o))+'</small></div><button type="button" class="btn" data-up="'+o+'" data-lang="'+c+'" data-id="'+attr(m.id)+'">그대로 두기</button><button type="button" class="btn primary" data-up="'+r+'" data-lang="'+c+'" data-id="'+attr(m.id)+'">'+esc(globalThis.PolyglotLock.name(c,r))+' <span>열기</span></button></div>').join("")+'</section>';
  area.innerHTML=adminItems.length?adminItems.map((m,i)=>apart&&m.status==="pending"?'':'<div class="member-row'+(m.status==="pending"?" is-pending":"")+'"><div class="grow"><b>'+esc(m.name)+(m.id===viewer.id?' <span class="tag">관리자</span>':m.teacher?' <span class="tag tag-teacher">교사</span>':'')+(m.groups||[]).map(g=>' <button type="button" class="tag tag-class" translate="no" data-member-q="'+attr(g)+'" title="이 반만 보기">'+esc(g)+'</button>').join("")+'</b><small>'+esc(m.email)+(m.provider==="google"?' · Google':'')+(m.created?' · <span>신청 '+todayKey(new Date(m.created))+'</span>':'')+'</small>'+memberProgress(m)+memberLevels(m)+'</div><span class="tag'+(m.status==="pending"?" tag-pending":"")+'">'+STATUS_NAME[m.status]+'</span><div class="group">'+
   (m.id===viewer.id||m.status!=="approved"?'':'<button class="btn" data-levels="'+i+'">레벨</button><a class="btn" href="#monthly/'+attr(m.id)+'">보고서</a>')+
   (m.id===viewer.id?'':m.status==="approved"?'<details class="m-more"><summary aria-label="더 보기" title="더 보기">'+ic("dots",18)+'</summary><div><button type="button" data-teacher="'+i+'" aria-pressed="'+m.teacher+'">'+(m.teacher?"교사 권한 해제":"교사 권한 주기")+'</button><button type="button" class="danger" data-member="'+i+'" data-to="revoked">이용 정지하기</button></div></details>'
    :(m.status==="pending"?'<button class="btn" data-member="'+i+'" data-to="declined">거절</button>':'')+'<button class="btn primary" data-member="'+i+'" data-to="approved">'+(m.status==="pending"?"승인":"이용 허용")+'</button>')+'</div></div>').join(""):'<div class="empty-small">조건에 맞는 회원이 없습니다.</div>';
 }catch(e){console.warn(e);if(area.isConnected)area.innerHTML='<p class="empty-small">'+(viewer.role==="teacher"&&e?.code==="permission-denied"?'<span>학생 기록을 볼 권한이 아직 설정되지 않았습니다. 관리자에게 문의하세요.</span>':'<span>회원 목록을 불러오지 못했습니다.</span> <button class="plain" data-do="reload-members">다시 시도</button>')+'</p>';}
}
/* Levels opened by hand; the others follow from the learner's record (memberProgress). */
function memberLevels(m){
 const L=globalThis.PolyglotLock;if(!L||m.status!=="approved"||m.teacher||m.id===viewer.id)return "";
 const parts=LANG_SHORT.filter(([c])=>L.on(c)&&Number.isInteger(m.levels?.[c])).map(([c,n])=>{const o=L.open(c,m.study,m.levels,"member");return '<span>'+n+'</span> '+esc(L.name(c,o))+(Number.isInteger(m.levels?.[c])?' <span>(지정)</span>':'');});
 return parts.length?'<small class="member-levels"><span>열린 레벨</span>: '+parts.join(" · ")+'</small>':"";
}
/* The languages a learner studies are open; the others wait behind one line. */
function foldLangs(m,langs,draw){const on=memberLangs(m).map(x=>x[0]),a=langs.filter(([c])=>on.includes(c)),b=langs.filter(([c])=>!on.includes(c));return a.length&&b.length?a.map(draw).join("")+'<details class="ml-more"><summary><span>다른 언어</span>: '+b.map(x=>'<span>'+x[1]+'</span>').join(", ")+'</summary>'+b.map(draw).join("")+'</details>':langs.map(draw).join("");}
/* The level dialog of one learner: level test table per language and, for the admin, the open level. */
function levelDialog(index){
 const m=adminItems[index],L=globalThis.PolyglotLock,T=globalThis.PolyglotLT;if(!m||!L||!T)return;
 const langs=LANG_SHORT.filter(([c])=>L.on(c));
 openDialog('<div class="modal-top"><h2>'+esc(m.name)+' · <span>레벨</span></h2><button class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div>'+(viewer.role==="owner"?(globalThis.PolyglotGiven?.form(index,m)||''):'')+
  (langs.length?foldLangs(m,langs,([c,n])=>{
   const auto=L.auto(c,m.study,m.levels),man=Number.isInteger(m.levels?.[c])?m.levels[c]:null,o=man!=null?man:auto,b=L.book(c,o,m.study),cs=b?null:L.course(c,o,m.study);
   const ctl=m.teacher?'<p class="muted">교사는 레벨 잠금이 없습니다.</p>':
    '<div class="ml-open"><span>열린 레벨</span>'+(viewer.role==="owner"?'<select data-level-set="'+index+'" data-lang="'+c+'" aria-label="'+attr(n+" 열린 레벨")+'"><option value=""'+(man==null?' selected':'')+'>자동</option>'+L.levels(c).map((x,i)=>'<option value="'+i+'"'+(man===i?' selected':'')+'>'+esc(L.name(c,i))+'</option>').join("")+'</select><small class="muted"><span>자동으로 열리는 레벨</span>: '+esc(L.name(c,auto))+'</small>':'<b>'+esc(L.name(c,o))+'</b>')+'</div>'+
    (b?'<p class="muted">'+esc(L.name(c,o))+' <span>교재</span>: <span>단원 '+b.units+'/'+b.unitsTotal+'</span> · <span>복습 '+b.reviews+'/'+b.reviewsTotal+'</span> · <span>모의고사 '+b.tests+'/'+b.testsTotal+'</span></p>'
     :cs?'<p class="muted">'+esc(L.name(c,o))+' <span>코스</span>: <span>레슨 '+cs.done+'/'+cs.total+'</span></p>':'');
   return '<section class="ml-lang"><h3>'+n+'</h3>'+(T.has(c)?(T.tests(c).some(t=>T.results(c,t.id,m.study).length)?T.table(c,m.study,false,true):'<p class="muted">아직 본 레벨 테스트가 없습니다.</p>'):'<p class="muted">레벨 테스트 준비 중</p>')+(globalThis.PolyglotPlace?.told(c,m.study.place?.[c])||"")+ctl+'</section>';})+
   (viewer.role==="owner"?'<p class="foot-note">레벨을 지정하면 레벨 테스트 합격·교재(코스) 완료에 따른 자동 해제 대신 지정한 레벨까지만 열립니다. 자동을 고르면 다시 조건에 따라 열립니다.</p>':'')
  :''));
}
async function setMemberLevel(sel){
 const m=adminItems[Number(sel.dataset.levelSet)],lang=sel.dataset.lang;if(!m)return;sel.disabled=true;
 const v=sel.value===""?null:Number(sel.value);
 try{await PolyglotAccount.setLevel(m.id,lang,v);if(v==null)delete m.levels[lang];else m.levels[lang]=v;toast("열린 레벨을 변경했습니다.");levelDialog(Number(sel.dataset.levelSet));loadMembers();}
 catch{sel.disabled=false;toast("레벨을 변경하지 못했습니다. 다시 시도해 주세요.");}
}
/* Letting someone in takes one press and can be taken back; refusing and suspending ask first. */
async function approve(list){
 try{await Promise.all(list.map(m=>PolyglotAccount.setStatus(m.id,"approved")));
  toast(list.length>1?list.length+"명을 승인했습니다.":list[0].name+"님을 승인했습니다.",async()=>{try{await Promise.all(list.map(m=>PolyglotAccount.setStatus(m.id,m.status)));}catch{toast("상태를 변경하지 못했습니다. 다시 시도해 주세요.");}loadMembers();});}
 catch{toast("상태를 변경하지 못했습니다. 다시 시도해 주세요.");}
 loadMembers();
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-ask]");if(!b)return;const k=b.dataset.ask,asks=(adminAll||[]).filter(m=>m.status==="pending"),m=asks.find(x=>x.id===b.dataset.id);
 if(k==="all"){openDialog('<h2>'+asks.length+'명을 모두 승인할까요?</h2><p class="explain" translate="no">'+asks.map(x=>esc(x.name)).join(", ")+'</p><div class="group"><button class="btn" data-dismiss>취소</button><button class="btn primary" data-ask="all-ok">모두 승인</button></div>');return;}
 if(k==="all-ok"){closeDialog();if(asks.length)approve(asks);return;}
 if(!m)return;if(k==="ok"){b.disabled=true;approve([m]);}else statusConfirm(adminItems.indexOf(m)>=0?adminItems.indexOf(m):adminItems.push(m)-1,"declined");
});
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-up]");if(!b)return;const m=(adminAll||[]).find(x=>x.id===b.dataset.id),lang=b.dataset.lang,v=Number(b.dataset.up);if(!m)return;b.disabled=true;
 /* A level fixed before gives way to one that goes up by itself, unless it is left as it is. */
 const was=m.levels?.[lang],free=Number.isInteger(was)&&v>was,set=async(v,back)=>{try{await PolyglotAccount.setLevel(m.id,lang+"From",v);if(free)await PolyglotAccount.setLevel(m.id,lang,back?was:null);return true;}catch{toast("레벨을 변경하지 못했습니다. 다시 시도해 주세요.");}};
 if(await set(v))toast("열린 레벨을 변경했습니다.",async()=>{await set(null,true);loadMembers();});loadMembers();
});
function statusConfirm(index,to){const m=adminItems[index];if(!m)return;if(to==="approved"){approve([m]);return;}const title=to==="revoked"?"학습실 이용을 정지할까요?":"가입 신청을 거절할까요?";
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
 if(act==="speed"){const pop=document.querySelector("#spd-pop");if(pop){pop.hidden=!pop.hidden;document.querySelector('.study-bar [data-do="speed"]')?.setAttribute("aria-expanded",String(!pop.hidden));}return;}
 if(act==="menu"){const el=document.querySelector(".sidebar"),on=el.classList.toggle("open");document.querySelector(".scrim").classList.toggle("shown",on);document.querySelector('.tabs-bottom [data-do="menu"]')?.setAttribute("aria-expanded",String(on));watchMenu(on);if(on)el.querySelector("a")?.focus({preventScroll:true});}
 if(act==="display"){closeDialog();go("display/"+currentLang(currentRoute));}
 if(act==="translate"){closeDialog();document.querySelector(".tr-fab")?.click();}
 if(act==="search"){if(document.querySelector(".sidebar.open"))handleAction("menu");openSearch();}
 if(act==="settings")settings();if(act==="advance")advance();if(act==="finish")finishLesson();
 if(act==="sample"){const s=session(currentKey);if(s.draft.trim()){s.seen=true;persist();render(false);}}
 if(act==="retry")retry();
 if(act==="review-start")reviewStart();
 if(act==="review-more"){reviewLimit+=40;render(false);}
 if(act==="review-end"){reviewRun=null;render();}
 if(act==="review-undo")reviewUndo();
 if(act==="review-reveal"){reviewRun.show=true;render(false);}
 if(act==="reload-members"){PolyglotAccount.again();loadMembers();}
 if(act==="logout"){closeDialog();PolyglotAccount.signOut();}
 if(act==="password"){PolyglotAccount.resetPassword().then(()=>toast("비밀번호 변경 메일을 보냈습니다. 메일함을 확인해 주세요.")).catch(()=>toast("메일을 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요."));}
 if(act==="member-csv"&&viewer?.role==="owner")memberCsv();
 if(act==="copy-link"){const url=location.origin+location.pathname;navigator.clipboard?.writeText(url).then(()=>toast("학습실 주소를 복사했습니다. 가입은 이 주소에서 신청합니다.")).catch(()=>copyDialog(url));if(!navigator.clipboard)copyDialog(url);}
}
function copyDialog(url){openDialog('<h2>학습실 주소</h2><label class="field">복사할 주소<input type="text" value="'+attr(url)+'" readonly></label><button class="btn" data-dismiss>닫기</button>');document.querySelector("dialog input").select();}
document.addEventListener("click",e=>{
 const t=e.target.closest("button,a");if(!t)return;const x=t.dataset;
 if(x.dismiss!==undefined){closeDialog();return;}
 if(x.do){if(t.getAttribute("href")==="#")e.preventDefault();handleAction(x.do);}
 else if(x.speak!==undefined)speak(x.speak);
 else if(x.save!==undefined)toggleWord(x.save,x.reading,x.meaning,x.lang);
 else if(x.step!==undefined)setStep(Number(x.step));
 else if(x.kana!==undefined){kanaSet=Number(x.kana);render(false);document.querySelector("#kana-chart").open=true;}
 else if(x.quiz!==undefined)pickAnswer(Number(x.quiz),Number(x.choice));
 else if(x.reviewFilter){reviewFilter=x.reviewFilter;reviewLimit=40;render(false);}
 else if(x.remove!==undefined){const k=x.remove,old=state.cards[k];if(!old)return;delete state.cards[k];persist();render(false);toast("복습 노트에서 뺐습니다.",()=>{state.cards[k]=old;persist();render(false);});}
 else if(x.rating&&reviewRun)reviewRate(x.rating);
 else if(x.memberStat){adminView.status=adminView.status===x.memberStat?"all":x.memberStat;const f=document.querySelector("#member-filter");if(f)f.value=[...f.options].some(o=>o.value===adminView.status)?adminView.status:"all";loadMembers(true);}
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
 if(t.id==="member-filter"){adminView.status=t.value;adminView.page=0;loadMembers(true);}
 if(t.id==="member-sort"){adminView.sort=t.value;loadMembers(true);}
 if(t.dataset.levelSet!==undefined)setMemberLevel(t);
});
document.addEventListener("input",e=>{if(e.target.id==="draft"){const s=session(currentKey);s.draft=e.target.value;persist();const b=document.querySelector('[data-do="sample"]');if(b)b.disabled=!s.draft.trim();const f=document.querySelector('[data-do="finish"]');if(f)f.disabled=!canFinish(itemFor(currentKey),s);}});
document.addEventListener("submit",e=>{
 if(e.target.id==="settings-form"){e.preventDefault();const name=document.querySelector("#user-name").value.trim();if(!name)return;Object.assign(state.settings,{name,days:Number(document.querySelector("#goal-days").value)});persist();globalThis.PolyglotAccount?.rename(name);closeDialog();render(false);toast("학습 설정을 저장했습니다.");}
 if(e.target.id==="member-search")e.preventDefault();
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector(".sidebar.open"))handleAction("menu");});
/* Going back to the page one came from (a long list, say) finds it where it was left; every other page starts at the top. */
const trail=[],spots=new Map();let spotAt="";
addEventListener("scroll",()=>{if(currentRoute&&spotAt===currentRoute)spots.set(currentRoute,scrollY);},{passive:true});
const routeNow=()=>(location.hash.slice(1)||"home").replace(/^\//,"");
window.addEventListener("hashchange",()=>{
 const d=document.querySelector("dialog");if(d.open)d.close();const to=routeNow(),was=trail.at(-2),now=trail.at(-1)||"";
 /* The arrow of a word test leads to words/ko/TOPIK1, which is the list words/ko one came from with its level named. */
 const back=was===to||!!was&&to.startsWith(was+"/")&&now.startsWith(to+"/"),y=back?spots.get(was)||0:0;
 if(back)trail.pop();else{trail.push(to);if(trail.length>60)trail.shift();}
 spotAt="";render();const put=()=>{if(routeNow()!==to)return;if(y)window.scrollTo(0,y);spotAt=to;};
 /* Lists that draw a moment later (lesson lists, a textbook still loading) are followed for a short while. */
 put();if(y)for(const t of [60,250,700])setTimeout(()=>{if(routeNow()===to&&Math.abs(scrollY-y)>40&&document.documentElement.scrollHeight>=y+innerHeight*.5&&!moved)window.scrollTo(0,y);},t);moved=false;
});
let usedAt=0;for(const e of ["pointerdown","keydown","wheel"])addEventListener(e,()=>{usedAt=Date.now();},{passive:true,capture:true});
let moved=false;for(const e of ["wheel","touchstart","keydown"])addEventListener(e,()=>{moved=true;},{passive:true});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){stopSpeech();flush();}});
window.addEventListener("pagehide",flush);
const opened=(v,saved)=>({...structuredClone(EMPTY),...saved,settings:{...EMPTY.settings,name:v.name||EMPTY.settings.name,...saved.settings}});
/* The server has a record written by another device: it takes the place of this one, with what was done here since the record
   both had in common (base) on top (sync.js). Returns the record as it is now and whether anything in it is still to be sent. */
function fresh(theirs,base){
 const mine=state,lang=mine.settings.lang,before=opened(viewer,structuredClone(theirs));
 state=opened(viewer,PolyglotSync.merge(base,mine,theirs));globalThis.PolyglotTime?.fold();const unsent=differs(before,state);
 /* The language on this screen stays, whatever the other device was used for; it is not a change to send. */
 if(lang&&state.settings.lang!==lang)state.settings.lang=lang;
 if(unsent){baseline="";persist();}else{dirty=false;clearTimeout(saveTimer);baseline=JSON.stringify(state);}
 drawNews();checkBadges();return {state,unsent};
}
/* A page showing records is drawn again once nobody is in the middle of something on it. A unit, test or review under way is
   left alone, except right after opening the site. */
let newsTimer=0;function drawNews(){
 clearTimeout(newsTimer);const at=currentRoute;if(performance.now()>8000&&studyOf(at))return;
 if(Date.now()-usedAt>4000&&!document.querySelector("dialog[open],.sidebar.open,.lang-pick[open],.m-more[open]")&&!document.activeElement?.matches("input,textarea,select"))return render(false);
 newsTimer=setTimeout(()=>{if(currentRoute===at)drawNews();},1500);
}
/* Left open overnight: when the day has changed, the page shows the new day's date, cards and words. */
let shownDay=todayKey();
const newDay=()=>{if(viewer&&document.visibilityState==="visible"&&todayKey()!==shownDay)drawNews();};
document.addEventListener("visibilitychange",newDay);addEventListener("pageshow",newDay);setInterval(newDay,6e4);
async function boot(){
 try{PolyglotAccount.start(({viewer:v,saved})=>{viewer=v;saved=saved&&typeof saved==="object"?saved:{};
 state=opened(v,saved);trail.push(routeNow());spotAt=routeNow();baseline=JSON.stringify(state);PolyglotPacks.keep(state.settings.lang);render();checkBadges();{const has=(o,c)=>Object.keys(o||{}).some(k=>k.startsWith(c+"/")||k.startsWith(c+":")),mine=LANG_CODES.filter(c=>c===state.settings.lang||has(state.book,c)||has(state.lang,c)||has(state.lt,c)||c==="ja"&&Object.keys(state.done).length);PolyglotPacks.rest(mine);globalThis.PolyglotBook?.warm(state.settings.lang);}setTimeout(async()=>{await globalThis.PolyglotLT?.fillCards();globalThis.PolyglotGiven?.apply();},3000);},fresh);
 }catch{document.querySelector("#layout").innerHTML='<main><section class="empty-panel"><h1>학습실을 열지 못했습니다</h1><p>연결을 확인한 뒤 다시 시도해 주세요.</p><a class="btn" href="./">다시 열기</a></section></main>';}
}
globalThis.KotobaStudioSync={get:()=>state.studio,write(key,value){if(!viewer)return;if(value===undefined)delete state.studio[key];else state.studio[key]=value;persist();},activity(){if(viewer)activity();}};
boot();
/* Member list: a class name shows that class only; an open menu closes when something else is pressed. */
document.addEventListener("click",e=>{
 const g=e.target.closest("[data-member-q]");if(g){const q=document.querySelector("#member-query");adminView.q=adminView.q===g.dataset.memberQ?"":g.dataset.memberQ;adminView.page=0;if(q)q.value=adminView.q;loadMembers(true);}
 document.querySelectorAll(".m-more[open]").forEach(d=>{if(!d.contains(e.target)||e.target.closest(".m-more button"))d.open=false;});
});
/* The name and the weekly goal are kept as soon as they are changed, like everything else in the settings. */
document.addEventListener("change",e=>{
 if(e.target.id==="goal-days"){state.settings.days=Number(e.target.value);persist();}
 if(e.target.id==="user-name"){const name=e.target.value.trim();if(name&&name!==state.settings.name){state.settings.name=name;persist();globalThis.PolyglotAccount?.rename(name);}}
});
/* The member list follows what is typed. */
let memberTyped=0;
document.addEventListener("input",e=>{if(e.target.id!=="member-query")return;clearTimeout(memberTyped);const v=e.target.value.trim();memberTyped=setTimeout(()=>{adminView.q=v;loadMembers(true);},180);});
