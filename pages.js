"use strict";

function datePill(){const d=new Date();return '<span class="date-pill">'+ic("calendar",15)+d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일 '+["일","월","화","수","목","금","토"][d.getDay()]+'요일</span>';}
function pageHead(title,sub,side=""){return '<header class="page-head"><div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'+side+'</header>';}
function roadmap(){
 return '<div class="road-grid">'+LEVELS.map((c,i)=>{
  const total=DATABASE[c]?.length||0;const done=courseDone(c);const pct=total?Math.round(100*done/total):0;
  return '<a class="road-card lvl-'+c+'" href="#courses/'+c+'"><div class="road-image">'+levelArt("ja",c)+'<span>'+c+'</span></div><div class="road-body"><h3>'+COURSES[c][0]+'</h3><p>'+COURSES[c][1]+'</p><div class="road-meta"><span>'+ic("book",13)+total+'개 레슨</span><b>'+pct+'%</b></div><div class="bar"><i style="width:'+pct+'%"></i></div></div></a>';
 }).join("")+'</div>';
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
 '<div class="course-summary '+(jlpt?"lvl-"+c:c)+'">'+(jlpt?'<span class="course-scene" aria-hidden="true">'+levelArt("ja",c)+'</span>':(sceneById(c==="daily"?"cafe":"meeting","ui:ja:quick:"+c)?'<span class="course-scene" aria-hidden="true">'+sceneById(c==="daily"?"cafe":"meeting","ui:ja:quick:"+c)+'</span>':'<span class="course-glyph">'+ic(c==="daily"?"chat":"brief",42)+'</span>'))+'<div><span class="micro">코스 진도</span><h2>'+finished+' <small>/ '+list.length+'개 레슨 완료</small></h2><div class="bar"><i style="width:'+(100*finished/(list.length||1))+'%"></i></div></div></div>'+
 '<section class="panel list-panel"><div class="table-head"><h2>레슨 목록</h2><select aria-label="레슨 상태 필터" id="course-filter">'+[["all","전체 레슨"],["todo","미완료"],["done","완료"]].map(([v,t])=>'<option value="'+v+'" '+(v===courseFilter?"selected":"")+'>'+t+'</option>').join("")+'</select></div>'+
 (filtered.length?filtered.map(({l,i})=>{const key=keyFor(c,i),ok=state.done[key];return '<a class="lesson-row" href="#'+lessonRoute(key)+'"><span class="row-num '+(ok?"finished":"")+'">'+(ok?ic("check",17):num(i+1))+'</span>'+sceneThumb(l.title+" "+(l.goal||""),l.kind,"ja:"+key)+'<span class="grow"><small>'+esc(l.kind)+'</small><b>'+esc(l.title)+'</b></span><span class="duration">'+ic("clock",14)+esc(l.minutes)+'분</span>'+ic("chev",16)+'</a>';}).join(""):'<p class="empty-small">이 상태에 해당하는 레슨이 없습니다.</p>')+'</section>';
}
