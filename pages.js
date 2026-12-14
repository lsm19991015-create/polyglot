"use strict";

function datePill(){const d=new Date();return '<span class="date-pill">'+ic("calendar",15)+d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일 '+["일","월","화","수","목","금","토"][d.getDay()]+'요일</span>';}
function pageHead(title,sub,side=""){return '<header class="page-head"><div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'+side+'</header>';}
function roadmap(){
 return '<div class="road-grid">'+LEVELS.map((c,i)=>{
  const total=DATABASE[c]?.length||0;const done=courseDone(c);const pct=total?Math.round(100*done/total):0;
  return '<a class="road-card lvl-'+c+'" href="#courses/'+c+'"><div class="road-image"><img src="assets/'+c.toLowerCase()+'.webp" alt=""><span>'+c+'</span></div><div class="road-body"><h3>'+COURSES[c][0]+'</h3><p>'+COURSES[c][1]+'</p><div class="road-meta"><span>'+ic("book",13)+total+'개 레슨</span><b>'+pct+'%</b></div><div class="bar"><i style="width:'+pct+'%"></i></div></div></a>';
 }).join("")+'</div>';
}
/* Japanese hub: the original JLPT dashboard plus the Japanese scene lessons. */
function jaHub(){
 const st=langStats("ja"),n=st.next,key=recommended();
 const lead=n&&n.href==="#"+lessonRoute(key)?(key==="N5-0"?"일본어의 다섯 모음을 읽고, 소리 내어 연습해 보세요.":itemFor(key)?.goal||""):n?.meta||"";
 const p=phraseToday();return '<header class="lx-head" style="--course-color:'+LMETA.ja.color+'"><div><span class="lx-eyebrow">JAPANESE</span><h1>일본어 학습</h1><p>'+esc(LMETA.ja.sub)+'</p></div>'+datePill()+'</header>'+
 '<section class="hero"><div class="hero-copy"><span class="hero-label">'+ic("sun",15)+' 오늘의 추천 학습</span>'+(n?'<div class="hero-meta"><span>'+esc(n.label)+'</span></div><h2>'+esc(n.title)+'</h2><p>'+esc(lead)+'</p>'+primary(n.started?"이어서 학습하기":"학습 시작하기",n.href.slice(1)):'<h2>모든 레슨을 마쳤습니다</h2><p>복습 노트에서 저장한 표현을 다시 연습해 보세요.</p>'+primary("복습 노트","review"))+'<p class="hero-progress">일본어 전체 진도 '+st.done+' / '+st.total+' 레슨 · '+st.pct+'%</p></div></section>'+
 '<section class="dashboard-section">'+titleBlock("JLPT 학습 로드맵","기초부터 고급까지, 내 수준에 맞는 코스를 선택하세요.",link("전체 코스 보기","courses"))+roadmap()+'</section>'+
 '<div class="lower-grid"><section class="panel quick-panel">'+titleBlock("상황별 실전 연습","")+
 [["daily","chat","일상 회화","인사, 식당, 여행 등 생활 속 대화"],["business","brief","실무 일본어","메일, 견적, 납기 조율 등 업무 표현"]].map(([k,icon,t,s])=>'<a class="quick-row '+k+'" href="#'+k+'"><span class="quick-icon">'+ic(icon,23)+'</span><span><b>'+t+'</b><small>'+s+'</small></span>'+ic("chev",16)+'</a>').join("")+
 '</section><section class="panel phrase-panel"><div class="phrase-head"><h2>오늘의 한마디</h2><div>'+audioButton(p[0])+bookmarkButton(p[0],p[1],p[2])+'</div></div><div class="phrase-context"><i></i>'+esc(p[3])+'</div><div class="phrase-jp" lang="ja">'+esc(p[0])+'</div><div class="reading" lang="ja">'+esc(p[1])+'</div><p class="phrase-kr">'+esc(p[2])+'</p></section></div>'+
 sceneSection("ja");
}
function courses(c){
 if(LEVELS.includes(c))return coursePage(c);
 return pageHead("JLPT 커리큘럼","문자와 문법을 익히고, 독해와 청해를 거쳐 나만의 문장으로 표현해 보세요.")+roadmap()+
 '<section class="panel course-guide">'+titleBlock("학습 순서","각 레슨은 네 단계로 진행됩니다.")+'<div class="guide-grid">'+[["book","개념 익히기","핵심 문형과 새 어휘를 익힙니다."],["headphones","예문 연습","문장을 듣고 뜻과 쓰임을 살핍니다."],["target","확인 문제","선택지를 고르고 해설을 확인합니다."],["pen","직접 표현","배운 내용을 사용해 과제를 완성합니다."]].map(x=>'<div>'+ic(x[0],24)+'<b>'+x[1]+'</b><p>'+x[2]+'</p></div>').join("")+'</div></section>'+
 '<p class="foot-note">급수별 목표는 <a href="https://www.jlpt.jp/e/about/levelsummary.html" target="_blank" rel="noopener">JLPT 공식 수준 안내 ↗</a>를 참고했습니다. 회화와 작문은 폴리글롯의 별도 실습입니다.</p>';
}
let courseFilter="all";
function coursePage(c){
 const jlpt=LEVELS.includes(c),list=DATABASE[c]||[],finished=courseDone(c);
 const tabs=jlpt?'<div class="tabbar">'+LEVELS.map(n=>'<a '+(c===n?'aria-current="page" class="on"':'')+' href="#courses/'+n+'">'+n+'</a>').join("")+'</div>':"";
 const filtered=list.map((l,i)=>({l,i})).filter(({i})=>courseFilter==="all"||(courseFilter==="done"?!!state.done[keyFor(c,i)]:!state.done[keyFor(c,i)]));
 return pageHead((jlpt?c+" ":"")+COURSES[c][0],COURSES[c][2],jlpt?link("전체 코스","courses"):"")+tabs+
 '<div class="course-summary '+(jlpt?"lvl-"+c:c)+'">'+(jlpt?'<img alt="" src="assets/'+c.toLowerCase()+'.webp">':'<span class="course-glyph">'+ic(c==="daily"?"chat":"brief",42)+'</span>')+'<div><span class="micro">코스 진도</span><h2>'+finished+' <small>/ '+list.length+'개 레슨 완료</small></h2><div class="bar"><i style="width:'+(100*finished/(list.length||1))+'%"></i></div></div></div>'+
 '<section class="panel list-panel"><div class="table-head"><h2>레슨 목록</h2><select aria-label="레슨 상태 필터" id="course-filter">'+[["all","전체 레슨"],["todo","미완료"],["done","완료"]].map(([v,t])=>'<option value="'+v+'" '+(v===courseFilter?"selected":"")+'>'+t+'</option>').join("")+'</select></div>'+
 (filtered.length?filtered.map(({l,i})=>{const key=keyFor(c,i),ok=state.done[key];return '<a class="lesson-row" href="#'+lessonRoute(key)+'"><span class="row-num '+(ok?"finished":"")+'">'+(ok?ic("check",17):num(i+1))+'</span><span class="grow"><small>'+esc(l.kind)+'</small><b>'+esc(l.title)+'</b></span><span class="duration">'+ic("clock",14)+esc(l.minutes)+'분</span>'+ic("chev",16)+'</a>';}).join(""):'<p class="empty-small">이 상태에 해당하는 레슨이 없습니다.</p>')+'</section>';
}
let reviewFilter="all",reviewRun=null;
function review(){
 const pairs=Object.entries(state.cards);const due=pairs.filter(([,v])=>v.due<=todayKey());
 if(reviewRun)return reviewSession();
 const filtered=pairs.filter(([,v])=>reviewFilter==="all"||v.type===reviewFilter);
 return pageHead("복습 노트","저장한 표현과 틀린 문제를 일정에 맞춰 다시 연습하세요.")+
 '<div class="review-banner"><span class="quick-icon">'+ic("repeat",25)+'</span><div class="grow"><span class="micro">오늘 복습할 카드</span><h2>'+due.length+'장</h2></div><button class="btn primary" data-do="review-start" '+(!due.length?"disabled":"")+'>복습 시작 '+ic("arrow",16)+'</button></div>'+
 '<div class="tabbar">'+[["all","전체"],["word","저장한 표현"],["quiz","오답"]].map(([v,t])=>'<button data-review-filter="'+v+'" class="'+(reviewFilter===v?"on":"")+'">'+t+'</button>').join("")+'</div>'+
 (filtered.length?'<section class="panel list-panel">'+filtered.map(([k,v])=>'<div class="review-row"><span class="tag">'+(v.type==="word"?"표현":"오답")+'</span><div class="grow"><b>'+esc(v.front)+'</b><p>'+esc(v.back)+'</p><small>'+esc(v.due)+' 복습 예정</small></div>'+(v.type==="word"?audioButton(v.front):"")+'<button class="round" data-remove="'+attr(k)+'" aria-label="카드 삭제">'+ic("close",15)+'</button></div>').join("")+'</section>':
 '<section class="empty-panel"><span>'+ic("bookmarked",34)+'</span><h2>아직 '+(reviewFilter==="quiz"?"오답":"복습 카드")+'가 없습니다</h2><p>표현 옆의 책갈피를 누르면 여기에 저장됩니다. 확인 문제에서 틀린 항목도 자동으로 모입니다.</p>'+link("학습하러 가기","home")+'</section>');
}
function reviewSession(){
 const r=reviewRun;if(r.index>=r.keys.length)return '<section class="empty-panel"><span>'+ic("check",34)+'</span><h2>오늘의 복습을 마쳤습니다</h2><p>'+r.keys.length+'장의 카드를 확인했습니다.</p><button class="btn primary" data-do="review-end">복습 노트로</button></section>';
 const card=state.cards[r.keys[r.index]];return pageHead("카드 복습","먼저 답을 떠올린 다음 펼쳐서 확인하세요.")+'<section class="panel flash"><span class="tag">'+(r.index+1)+' / '+r.keys.length+'</span><h2>'+esc(card.front)+'</h2>'+(r.show?'<p>'+esc(card.reading||"")+'</p><h3>'+esc(card.back)+'</h3><p>'+esc(card.reason||"")+'</p><div class="group"><button class="btn" data-rating="again">다시 연습 · 내일</button><button class="btn primary" data-rating="good">기억해요 '+ic("check",16)+'</button></div>':'<button class="btn primary" data-do="review-reveal">답 확인하기</button>')+'<button class="plain" data-do="review-end">목록으로</button></section>';
}
function records(){
 const days=getWeek(),weekly=days.filter(d=>state.activity[todayKey(d)]).length;
 const completed=Object.entries(state.done).filter(([k])=>itemFor(k)).sort((a,b)=>b[1].localeCompare(a[1]));
 return pageHead("학습 기록","완료한 레슨과 이번 주 학습 일수를 확인하세요.")+
 '<section class="panel record-panel lang-records">'+titleBlock("언어별 진도","기본 코스와 장면 레슨을 합친 진도입니다.")+LANG_CODES.map(c=>{const t=langStats(c);return '<div class="progress-row" style="--course-color:'+LMETA[c].color+'"><a href="#'+c+'">'+esc(LMETA[c].name)+'</a><div class="bar"><i style="width:'+t.pct+'%"></i></div><small>'+t.done+' / '+t.total+'</small></div>';}).join("")+'</section>'+
 '<div class="stat-grid">'+[["book","완료한 레슨",LANG_CODES.reduce((n,c)=>n+langStats(c).done,0)+"개"],["calendar","이번 주 학습",weekly+"일"],["bookmarked","복습 카드",Object.keys(state.cards).length+"장"]].map(a=>'<div class="panel stat">'+ic(a[0],22)+'<p>'+a[1]+'</p><h2>'+a[2]+'</h2></div>').join("")+'</div>'+
 '<section class="panel record-panel">'+titleBlock("일본어 코스별 진도","")+Object.keys(COURSES).map(c=>'<div class="progress-row"><a href="#'+(LEVELS.includes(c)?"courses/"+c:c)+'">'+badge(c)+'</a><div class="bar"><i style="width:'+100*courseDone(c)/(DATABASE[c]?.length||1)+'%"></i></div><small>'+courseDone(c)+' / '+(DATABASE[c]?.length||0)+'</small></div>').join("")+'</section>'+
 '<section class="panel list-panel"><div class="table-head"><h2>최근 완료한 레슨</h2></div>'+(completed.length?completed.slice(0,10).map(([key,date])=>'<a class="lesson-row" href="#'+lessonRoute(key)+'"><span class="row-num finished">'+ic("check",16)+'</span><span class="grow"><small>'+badge(key.split("-")[0])+'</small><b>'+esc(itemFor(key).title)+'</b></span><span class="duration">'+esc(date.slice(0,10))+'</span>'+ic("chev",16)+'</a>').join(""):'<p class="empty-small">첫 레슨을 완료하면 여기에 기록됩니다.</p>')+'</section>';
}

