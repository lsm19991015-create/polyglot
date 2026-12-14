/* Polyglot language hubs: the home page picks a language, and each language gathers all of its courses in one place.
   Japanese: JLPT curriculum, daily and business courses, scene lessons. English/Chinese: level courses and scene lessons.
   Korean: scene lessons. Progress counts both the original courses and the scene lessons. */
"use strict";
PATHS.globe='<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z"/>';
const LANG_CODES=["ja","ko","en","zh"];
const LMETA={
 ja:{name:"일본어",eng:"JAPANESE",glyph:"あ",attr:"ja",color:"#b94e38",tint:"#f6e4dc",tag:"JLPT N5–N1 · 회화 · 실무",
  sub:"JLPT N5부터 N1까지의 커리큘럼, 일상 회화와 실무 일본어, 장면 레슨을 한곳에서 학습하세요."},
 ko:{name:"한국어",eng:"KOREAN",glyph:"한",attr:"ko",color:"#3d6f8e",tint:"#dfeaf1",tag:"TOPIK 1–6급 · 여행 · 직무",
  sub:"외국인 학습자를 위한 한국어. TOPIK 1~6급 레슨과 여행·일상·비즈니스·직무 장면을 쉬운 설명과 영어 번역으로 익혀요."},
 en:{name:"영어",eng:"ENGLISH",glyph:"En",attr:"en",color:"#4f7a63",tint:"#e1ebdf",tag:"CEFR A1–C1 · 회화 · 비즈니스",
  sub:"CEFR 단계별 코스로 문법과 표현을 익히고, 여행·일상·비즈니스·직무 장면 레슨으로 실전 영어를 연습하세요."},
 zh:{name:"중국어",eng:"CHINESE",glyph:"中",attr:"zh-CN",color:"#9a5a62",tint:"#f1e1e3",tag:"HSK 1–6급 · 회화 · 비즈니스",
  sub:"HSK 급수별 코스로 발음과 문형을 익히고, 병음과 함께 여행·일상·비즈니스·직무 장면 레슨을 학습하세요."}
};
const LANG_MENU={
 ja:[["ja","home","일본어 홈"],["courses","map","JLPT 커리큘럼"],["daily","chat","일상 회화"],["business","brief","실무 일본어"],["studio/courses","layers","장면 레슨"],["studio/dialogues","headphones","대화 재생"],["studio/reading","book","긴 지문"],["studio/words","list","단어장"]],
 ko:[["ko","home","한국어 홈"],["studio/ko/courses/topik","map","TOPIK 코스"],["studio/ko/courses","layers","장면 레슨"],["studio/ko/dialogues","headphones","대화 재생"],["studio/ko/reading","book","긴 지문"],["studio/ko/words","list","단어장"]],
 en:[["en","home","영어 홈"],["en/courses","map","CEFR 코스"],["studio/en/courses","layers","장면 레슨"],["studio/en/dialogues","headphones","대화 재생"],["studio/en/reading","book","긴 지문"],["studio/en/words","list","단어장"]],
 zh:[["zh","home","중국어 홈"],["zh/courses","map","HSK 코스"],["studio/zh/courses","layers","장면 레슨"],["studio/zh/dialogues","headphones","대화 재생"],["studio/zh/reading","book","긴 지문"],["studio/zh/words","list","단어장"]]
};
/* Which language a route belongs to; null for shared pages (home, review, records, admin). */
function langOfRoute(route){
 const [p,a]=route.split("/");
 if(p==="ja"||p==="courses"||p==="daily"||p==="business"||p==="lesson")return "ja";
 if(p==="ko"||p==="en"||p==="zh")return p;
 if(p==="studio")return ["ko","en","zh"].includes(a)?a:"ja";
 return null;
}
function currentLang(route){return langOfRoute(route)||(LANG_CODES.includes(state.settings.lang)?state.settings.lang:"ja");}
/* The menu entry a route belongs to (lessons count under their course list). */
function menuKey(route){
 const parts=route.split("/"),[p,a]=parts;
 if(p==="lesson")return LEVELS.includes(a)?"courses":a;
 if((p==="en"||p==="zh")&&a)return p+"/courses";
 if(p==="studio"){
  const code=["ko","en","zh"].includes(a)?a:"",rest=parts.slice(code?2:1),pre="studio/"+(code?code+"/":"");
  return pre+(rest[0]==="lesson"?"courses":rest.join("/"));
 }
 return route;
}
function langMenu(code,route){
 const key=menuKey(route),items=LANG_MENU[code];
 const best=items.reduce((m,it)=>(key===it[0]||key.startsWith(it[0]+"/"))&&it[0].length>(m?.[0].length||0)?it:m,null);
 return items.map(it=>'<a href="#'+it[0]+'" class="nav-item '+(best===it?"active":"")+'" '+(best===it?'aria-current="page"':'')+'>'+ic(it[1],18)+esc(it[2])+'</a>').join("");
}
function langSwitch(code){
 return '<div class="lang-switch" role="group" aria-label="학습 언어">'+LANG_CODES.map(c=>'<a href="#'+c+'" class="'+(c===code?"on":"")+'" '+(c===code?'aria-current="true"':'')+' style="--lang-color:'+LMETA[c].color+'"><span lang="'+LMETA[c].attr+'" aria-hidden="true">'+esc(LMETA[c].glyph)+'</span>'+esc(LMETA[c].name)+'</a>').join("")+'</div>';
}

/* Combined progress of one language. */
function langStats(code){
 const S=globalThis.KotobaStudio,studio=S?S.stats(code):{done:0,total:0,next:null,loaded:false};
 const parts=[];let next=null;
 if(code==="ja"){
  const total=Object.keys(COURSES).reduce((n,c)=>n+(DATABASE[c]?.length||0),0),done=doneCount();
  parts.push({label:"JLPT·회화·실무",done,total});
  const key=recommended(),l=itemFor(key);
  if(l&&!state.done[key]){const [c,i]=key.split("-");next={href:"#"+lessonRoute(key),title:l.title,label:badge(c)+" · LESSON "+num(Number(i)+1),meta:l.kind+" · "+l.minutes+"분",started:!!state.sessions[key]};}
 }else if(code==="en"||code==="zh"){
  const s=globalThis.KotobaLang?.stats(code);
  if(s){parts.push({label:(code==="en"?"CEFR":"HSK")+" 코스",done:s.done,total:s.total});if(s.next)next={...s.next,started:s.started};}
 }
 parts.push({label:"장면 레슨",done:studio.done,total:studio.total});
 if(!next&&studio.next)next={...studio.next,started:studio.done>0};
 const done=parts.reduce((n,p)=>n+p.done,0),total=parts.reduce((n,p)=>n+p.total,0);
 return {done,total,pct:total?Math.round(100*done/total):0,parts,next,loaded:studio.loaded};
}

/* Home: choose a language. */
function home(){
 const last=state.settings.lang,weeks=getWeek(),week=weeks.filter(d=>state.activity[todayKey(d)]).length;
 const due=Object.values(state.cards).filter(v=>v.due<=todayKey()).length;
 /* Load a scene-lesson pack only for a language already started, so its card can point at the real next lesson. */
 if(globalThis.KotobaStudio)LANG_CODES.forEach(c=>{if(c==="ja")return;const st=KotobaStudio.stats(c);if(!st.loaded&&st.done>0)KotobaStudio.ensure(c);});
 return pageHead("어떤 언어를 공부할까요?",state.settings.name+"님, 언어를 고르면 그 언어의 모든 과정이 한곳에 모여 있어요.",datePill())+
 '<div class="pick-grid">'+LANG_CODES.map(c=>{const m=LMETA[c],s=langStats(c);
  return '<article class="pick-card'+(c===last?" recent":"")+'" style="--lang-color:'+m.color+';--lang-tint:'+m.tint+'">'+
  '<a class="pick-main" href="#'+c+'"><span class="pick-glyph" lang="'+m.attr+'" aria-hidden="true">'+esc(m.glyph)+'</span><span class="pick-body"><span class="pick-eng">'+m.eng+(c===last?'<em>최근 학습</em>':'')+'</span><b>'+esc(m.name)+'</b><small>'+esc(m.tag)+'</small></span></a>'+
  '<div class="pick-progress"><span>'+s.done+' / '+s.total+' 레슨 완료</span><b>'+s.pct+'%</b></div><div class="bar"><i style="width:'+s.pct+'%"></i></div>'+
  '<a class="pick-next" href="'+attr(s.next?.href||"#"+c)+'">'+(s.next?'<span><small>'+(s.done?"이어서 학습":"첫 레슨")+'</small>'+esc(s.next.title)+'</span>':'<span><small>'+(s.done?"이어서 학습":"시작하기")+'</small>'+esc(m.name)+' 코스 둘러보기</span>')+ic("arrow",16)+'</a></article>';}).join("")+'</div>'+
 '<div class="pick-stats">'+[["flame","이번 주 학습",week+" / "+state.settings.days+"일","records"],["repeat","오늘 복습할 카드",due+"장","review"],["book","완료한 레슨",LANG_CODES.reduce((n,c)=>n+langStats(c).done,0)+"개","records"]].map(([i,t,v,r])=>'<a class="panel pick-stat" href="#'+r+'">'+ic(i,20)+'<span><small>'+t+'</small><b>'+v+'</b></span>'+ic("chev",15)+'</a>').join("")+'</div>';
}

function hubSummary(code,s){
 const m=LMETA[code],n=s.next;
 return '<section class="lx-summary hub-summary" style="--lang-color:'+m.color+';--lang-tint:'+m.tint+'"><div class="lx-glyph" lang="'+m.attr+'" aria-hidden="true">'+esc(m.glyph)+'</div><div class="lx-sum-body"><span class="micro">전체 진도</span><h2>'+s.done+' / '+s.total+' <small>레슨 완료</small></h2><div class="bar"><i style="width:'+s.pct+'%"></i></div><p class="hub-parts">'+s.parts.map(p=>esc(p.label)+' '+p.done+'/'+p.total).join(' · ')+'</p></div>'+
 (n?'<a class="lx-next" href="'+attr(n.href)+'"><span class="micro">'+(n.started?"이어서 학습":"추천 첫 레슨")+'</span><b>'+esc(n.label+" · "+n.title)+'</b><small>'+esc(n.meta||"")+'</small></a>':
  !s.loaded?'<div class="lx-next"><span class="micro">이어서 학습</span><b>레슨 정보를 불러오는 중이에요</b><small>잠시만 기다려 주세요.</small></div>':
  '<div class="lx-next"><span class="micro">축하합니다</span><b>모든 레슨을 마쳤습니다</b><small>복습하고 싶은 레슨을 다시 열어 보세요.</small></div>')+'</section>';
}
/* Scene lessons of one language: track cards and practice shortcuts. */
function sceneSection(code){
 const S=globalThis.KotobaStudio;if(!S)return "";
 const pre="studio/"+(code==="ja"?"":code+"/"),info=S.tracksInfo(code),colors=["#527a67","#3f7d7a","#4f7891","#9f5d43","#6a6b9c"];
 return '<section class="dashboard-section">'+titleBlock("장면 레슨","여행·일상·비즈니스·직무 장면을 그림, 대화, 긴 지문과 확인 문제로 익혀요.",link("전체 레슨 보기",pre+"courses"))+
 '<div class="lx-grid hub-tracks">'+info.map((t,i)=>{const pct=t.total?Math.round(100*t.done/t.total):0;
  return '<a class="lx-card" href="'+attr(t.href)+'" style="--course-color:'+colors[i%colors.length]+'"><span class="lx-card-top"><span>'+esc(t.name)+'</span><i aria-hidden="true">'+esc(t.name.slice(0,1))+'</i></span><span class="lx-card-body"><b>'+esc(t.name)+(i===0?" 단계별 레슨":" 레슨")+'</b><small>'+esc(t.desc)+'</small><span class="lx-card-meta"><span>'+ic("book",13)+(t.total?t.total+'개 레슨':'불러오는 중')+'</span><em>'+pct+'%</em></span><span class="bar"><i style="width:'+pct+'%"></i></span></span></a>';}).join("")+'</div>'+
 '<div class="panel quick-panel hub-practice">'+[["headphones","대화 재생","역할을 맡아 대화를 듣고 따라 말해요","dialogues"],["book","긴 지문","단계별 지문을 읽고 문제로 확인해요","reading"],["list","단어장","하루 10개 단어와 단어 퀴즈","words"]].map(([icon,t,s,r])=>'<a class="quick-row" href="#'+pre+r+'"><span class="quick-icon">'+ic(icon,22)+'</span><span><b>'+t+'</b><small>'+s+'</small></span>'+ic("chev",16)+'</a>').join("")+'</div></section>';
}
function langHub(code){
 const m=LMETA[code];
 if(code!=="ja"&&globalThis.KotobaStudio)KotobaStudio.ensure(code);
 if(code==="ja")return jaHub();
 const s=langStats(code);
 return '<header class="lx-head" style="--course-color:'+m.color+'"><div><span class="lx-eyebrow">'+m.eng+'</span><h1>'+esc(m.name)+' 학습</h1><p>'+esc(m.sub)+'</p></div>'+(s.next?primary(s.next.started?"이어서 학습":"첫 레슨 시작",s.next.href.slice(1)):"")+'</header>'+
 hubSummary(code,s)+
 (code==="en"||code==="zh"?'<section class="dashboard-section">'+titleBlock(code==="en"?"CEFR 단계별 코스":"HSK 급수별 코스","개념 익히기 → 예문 연습 → 확인 문제 → 직접 표현, 4단계 레슨으로 학습해요.",link("코스 전체 보기",code+"/courses"))+KotobaLang.grid(code)+'</section>':"")+
 sceneSection(code);
}
/* #en/courses, #zh/courses: the level course overview of the language rooms. */
function levelCourses(code){
 const m=LMETA[code];
 return '<div class="lx-top"><a href="#'+code+'">'+ic("left",15)+esc(m.name)+' 홈</a></div>'+
 '<header class="lx-head" style="--course-color:'+m.color+'"><div><span class="lx-eyebrow">'+m.eng+'</span><h1>'+(code==="en"?"CEFR 단계별 코스":"HSK 급수별 코스")+'</h1><p>수준과 목적에 맞는 코스를 골라 4단계 레슨으로 학습하세요.</p></div></header>'+KotobaLang.grid(code);
}
/* When a scene-lesson pack arrives, refresh the hub or home that is showing its numbers. */
document.addEventListener("polyglot:pack",()=>{const p=(location.hash.slice(1)||"home").split("/")[0];if(["home","ko","en","zh","records"].includes(p)&&typeof render==="function")render(false);});
