/* Polyglot language hubs: the home page picks a language, and each language gathers all of its courses in one place.
   Each language home has the same layout; progress counts both the level courses and the scene lessons. */
"use strict";
PATHS.globe='<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z"/>';
const LANG_CODES=["ja","ko","en","zh"];
const LMETA={
 ja:{name:"일본어",eng:"JAPANESE",glyph:"あ",attr:"ja",color:"#b94e38",tint:"#f6e4dc",tag:"JLPT N5–N1 · 회화 · 실무",
  sub:"JLPT N5부터 N1까지의 커리큘럼, 일상 회화와 실무 일본어, 장면 레슨을 한곳에서 학습하세요."},
 ko:{name:"한국어",eng:"KOREAN",glyph:"한",attr:"ko",color:"#3d6f8e",tint:"#dfeaf1",tag:"TOPIK 1–6급 · 여행 · 직무",
  sub:"외국인 학습자를 위한 한국어. TOPIK 1~6급 레슨과 여행·일상·비즈니스·직무 장면을 쉬운 설명과 영어 번역으로 익혀요."},
 en:{name:"영어",eng:"ENGLISH",glyph:"En",attr:"en",color:"#4f7a63",tint:"#e1ebdf",tag:"TOEIC 교재 · CEFR 코스 · 회화 · 비즈니스",
  sub:"토익 목표 점수별 교재와 CEFR 단계별 코스로 문법과 표현을 익히고, 여행·일상·비즈니스·직무 장면 레슨으로 실전 영어를 연습하세요."},
 zh:{name:"중국어",eng:"CHINESE",glyph:"中",attr:"zh-CN",color:"#9a5a62",tint:"#f1e1e3",tag:"HSK 1–6급 · 회화 · 비즈니스",
  sub:"HSK 급수별 코스로 발음과 문형을 익히고, 병음과 함께 여행·일상·비즈니스·직무 장면 레슨을 학습하세요."}
};
/* The language menu: study paths first, then practice (the second group starts at the item marked "p"). */
const LANG_MENU={
 ja:[["ja","home","일본어 홈"],["book/ja","textbook","JLPT 교재"],["courses","map","JLPT 코스"],["script/ja","letters","히라가나·가타카나"],["daily","chat","일상 회화","p"],["business","brief","실무 일본어"],["studio/courses","layers","장면 레슨"],["studio/dialogues","headphones","대화 재생"],["studio/reading","book","긴 지문"],["studio/words","list","단어장"]],
 ko:[["ko","home","한국어 홈"],["book/ko","textbook","TOPIK 교재"],["studio/ko/courses/topik","map","TOPIK 코스"],["script/ko","letters","한글 기초"],["ko/daily","chat","일상 회화","p"],["ko/business","brief","실무 한국어"],["studio/ko/courses","layers","장면 레슨"],["studio/ko/dialogues","headphones","대화 재생"],["studio/ko/reading","book","긴 지문"],["studio/ko/words","list","단어장"]],
 en:[["en","home","영어 홈"],["book/en","textbook","토익 교재"],["en/courses","map","CEFR 코스"],["script/en","letters","알파벳·파닉스"],["en/daily","chat","일상 회화","p"],["en/business","brief","비즈니스 영어"],["studio/en/courses","layers","장면 레슨"],["studio/en/dialogues","headphones","대화 재생"],["studio/en/reading","book","긴 지문"],["studio/en/words","list","단어장"]],
 zh:[["zh","home","중국어 홈"],["book/zh","textbook","HSK 교재"],["zh/courses","map","HSK 코스"],["script/zh","letters","병음·성조·필획"],["zh/daily","chat","일상 회화","p"],["zh/business","brief","비즈니스 중국어"],["studio/zh/courses","layers","장면 레슨"],["studio/zh/dialogues","headphones","대화 재생"],["studio/zh/reading","book","긴 지문"],["studio/zh/words","list","단어장"]]
};
/* Which language a route belongs to; null for shared pages (home, review, records, admin). */
function langOfRoute(route){
 const [p,a]=route.split("/");
 if(p==="ja"||p==="courses"||p==="daily"||p==="business"||p==="lesson")return "ja";
 if(p==="ko"||p==="en"||p==="zh")return p;
 if(p==="studio")return ["ko","en","zh"].includes(a)?a:"ja";
 if(p==="book"||p==="script"||p==="lt"||p==="bank"||p==="place"||p==="listen"||p==="view"||p==="cert"||p==="practice"||p==="display"||globalThis.PolyglotTools?.has(p)||globalThis.PolyglotPlus?.has(p))return LANG_CODES.includes(a)?a:null;
 return null;
}
function currentLang(route){return langOfRoute(route)||(LANG_CODES.includes(state.settings.lang)?state.settings.lang:"ja");}
/* The menu is the same six places in every language (the courses are on the practice page); what they open depends on the language chosen above them. */
const COURSE_HOME={ja:"courses",ko:"studio/ko/courses/topik",en:"en/courses",zh:"zh/courses"};
const mainMenu=code=>[["home",code,"home","홈"],["book","book/"+code,"textbook","교재"],["practice","practice/"+code,"headphones","연습"],...(globalThis.PolyglotLT?.has(code)?[["lt","lt/"+code,"target","레벨 테스트"]]:[]),["review","review","repeat","복습"],["records","records","chart","성장"]];
/* The menu place a route belongs to. */
function menuPlace(route){
 const [p,a,b,c]=route.split("/");
 if(p==="home"||LANG_CODES.includes(p)&&!a)return "home";
 if(["book","lt","practice","review","records","display","admin","download","homework","help"].includes(p))return p;
 if(p==="bank"||p==="place"||p==="note")return "lt";if(p==="reports"||p==="classes"||p==="monthly"&&a&&a!=="me")return "admin";if(p==="monthly"||p==="cert")return "records";if(p==="fixes"||p==="asks"&&viewer?.role!=="member")return "homework";if(p==="asks")return "home";if(p==="listen"||p==="view"||p==="record")return "practice";
 if(globalThis.PolyglotTools?.has(p)||globalThis.PolyglotPlus?.has(p))return "practice";
 if(p==="courses"||p==="lesson"&&LEVELS.includes(a)||(p==="en"||p==="zh")&&a!=="daily"&&a!=="business"||p==="studio"&&a==="ko"&&b==="courses"&&c==="topik")return "practice";
 return langOfRoute(route)?"practice":"home";
}
function langPick(code){
 const m=LMETA[code],glyph=x=>'<i class="lc-glyph" lang="'+x.attr+'" style="--lang-color:'+x.color+'" aria-hidden="true">'+esc(x.glyph)+'</i>';
 const none=!LANG_CODES.includes(state.settings.lang)&&currentRoute==="home";/* no language chosen yet */
 return '<details class="lang-pick"><summary aria-label="학습 언어 바꾸기">'+(none?'<i class="lc-glyph" style="--lang-color:var(--muted)" aria-hidden="true">A</i><b>'+esc("언어 선택")+'</b>':glyph(m)+'<b>'+esc(m.name)+'</b>')+ic("down",15)+'</summary><div>'+LANG_CODES.map(c=>'<a href="#'+c+'"'+(c===code&&!none?' aria-current="true"':'')+'>'+glyph(LMETA[c])+'<span>'+esc(LMETA[c].name)+'</span>'+(c===code&&!none?ic("check",15):'')+'</a>').join("")+'</div></details>';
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

/* Level pictures: SVG landmarks drawn in scenes-levels.js, ids level-ja-N5, level-ko-1, level-en-A1, level-zh-1 …
   Takes a level as the roadmap or the textbook names it (N5, 1급, TOPIK1, A1, HSK1, HSK 1). Empty when there is no picture. */
const levelArt=(code,lv)=>sceneById("level-"+code+"-"+String(lv).replace(/^(TOPIK|HSK)\s*|급$/g,""));
/* The practices opened last, kept on this device: {lang: [{h: route, n: name of the practice, t: title, u: interface language}]}. */
const recentKey=()=>"polyglot-recent:"+viewer.id,recents=()=>{try{return JSON.parse(localStorage.getItem(recentKey()))||{};}catch{return {};}};
function noteRecent(route,name){
 const c=langOfRoute(route),h=document.querySelector("main h1");if(!c||!h)return;const x=h.cloneNode(true);x.querySelectorAll("rt,rp").forEach(r=>r.remove());
 const t=x.textContent.trim().slice(0,60),all=recents();if(!t)return;all[c]=[{h:route,n:name,t,u:globalThis.PolyglotI18n?.lang||"ko"},...(all[c]||[]).filter(r=>r.n!==name)].slice(0,3);try{localStorage.setItem(recentKey(),JSON.stringify(all));}catch{}
}
function recentRow(code){
 const l=(recents()[code]||[]).filter(r=>r.u===(globalThis.PolyglotI18n?.lang||"ko")&&langOfRoute(r.h)===code);if(!l.length)return "";
 return '<section class="pr-recent"><h2>최근에 한 연습</h2><div>'+l.map(r=>'<a href="#'+attr(r.h)+'"><small>'+esc(r.n)+'</small><b data-no-i18n>'+esc(r.t)+'</b></a>').join("")+'</div></section>';
}
/* What a language offers for practice, in a few plain groups (#practice/<lang>). */
function practicePage(code){
 const pre="studio/"+(code==="ja"?"":code+"/"),talk=code==="ja"?"":code+"/",work={ja:"실무 일본어",ko:"실무 한국어",en:"비즈니스 영어",zh:"비즈니스 중국어"}[code];
 const [life,mixup]=globalThis.PolyglotMore?.rows(code)||[];
 const groups=[["기초와 코스",[["script/"+code,"letters",SCRIPT_NAME[code],"읽기와 발음"],[COURSE_HOME[code],"map",{ja:"JLPT 코스",ko:"TOPIK 코스",en:"CEFR 코스",zh:"HSK 코스"}[code],"급수를 따라 차례로 배우는 레슨"],[pre+"courses","layers","장면 레슨","그림으로 배우는 상황별 표현"]]],["듣고 말하기",[[talk+"daily","chat","일상 회화","인사, 식당, 여행 대화"],[talk+"business","brief",work,"메일, 회의, 거래처 대화"],["listen/"+code,"play","이어 듣기","교재 대화와 단어를 계속 듣기"],[pre+"dialogues","headphones","대화 재생","역할을 맡아 따라 말하기"],["speaking/"+code,"mic","말하기 연습","따라 말하면 발음을 확인"],["sound/"+code,"headphones","발음 구별",{ja:"장음, 촉음, 탁음 듣고 고르기",ko:"ㄱ·ㅋ·ㄲ, 받침, 모음 듣고 고르기",en:"r와 l, b와 v, 모음 듣고 고르기",zh:"성조와 zh·z, n·ng 듣고 고르기"}[code]],["dictation/"+code,"pen","받아쓰기","교재 문장을 듣고 적기"],...(life?[life]:[])]],
  ["읽고 외우기",[["words/"+code,"check","교재 단어 시험","카드, 뜻 고르기, 듣고 고르기"],["grammar/"+code,"search","문법 사전","급수별 문법과 문형 비교"],[pre+"words","list","단어장","하루 10개와 퀴즈"],...(PolyglotPlus.of("kanji",code)?[["kanji/"+code,"pen","한자 익히기","뜻과 음, 획순, 화면에 쓰기"]]:[]),...(PolyglotPlus.of("idiom",code)?[["idiom/"+code,"chat","관용구와 속담","뜻, 유래, 쓰는 상황"]]:[]),...(mixup?[mixup]:[]),["view/"+code,"image","그림으로 배우기","그림 속 단어, 그림 듣기, 네 컷 만화"],["read/"+code,"book","짧은 글 읽기","급수별 글과 확인 문제"],...(PolyglotPlus.of("story",code)?[["story/"+code,"textbook","이어지는 이야기","열 편짜리 이야기 네 편"]]:[]),[pre+"reading","textbook","긴 지문","지문 읽고 문제 풀기"]]],
  ["시험 준비",[["write/"+code,"pen","쓰기 연습",{ko:"TOPIK 51~54번과 생활 글쓰기",en:"이메일과 의견 쓰기",ja:"작문, 메일, 의견문",zh:"HSK 3~6급 쓰기"}[code]],...(code==="en"&&globalThis.PolyglotPhotos?[["photo/en","image","사진 묘사","실제 사진으로 토익 Part 1 연습"]]:[]),["oral/"+code,"mic","말하기 시험",{ko:"TOPIK 말하기 평가",en:"오픽과 토익 스피킹",ja:"일본어 오픽과 면접",zh:"HSKK 초급~고급"}[code]],...(code==="ko"?[["life/ko","brief","생활·취업 한국어","한국에서 살고 일할 때 필요한 말"]]:[])]]];
 return pageHead("연습","")+recentRow(code)+'<div class="pr-groups">'+groups.map(([t,list])=>'<section><h2>'+t+'</h2><div class="panel pr-list">'+list.map(([h,i,n,d])=>'<a class="pr-row" href="#'+h+'">'+ic(i,20)+'<span class="grow"><b>'+esc(n)+'</b><small>'+d+'</small></span>'+ic("chev",15)+'</a>').join("")+'</div></section>').join("")+'</div>';
}
const SCRIPT_NAME={ja:"히라가나·가타카나",ko:"한글 기초",en:"알파벳·파닉스",zh:"병음·성조·필획"};
/* The one thing to do next: the textbook unit once a book is open, else the next lesson. */
function nextStudy(code){
 const today=globalThis.PolyglotPlan?.next(code);if(today)return today;
 const s=langStats(code),n=s.next,B=globalThis.PolyglotBook,bk=B?.nextBook(code);
 /* Who has done no lesson yet begins with the textbook: the menu and the way up to the next level follow it. */
 if(bk&&bk.no!=null&&(bk.opened||!n||!s.done&&!n.started))return {label:(bk.exam==="HSK"?"":bk.exam+" ")+bk.label+" 교재",title:(bk.head?bk.head+" · ":"")+bk.title,pct:bk.pct,href:bk.href,btn:bk.started?"이어서 공부하기":"첫 단원 시작하기",more:"#book/"+code+"/"+bk.level};
 /* Every book open to the learner is finished: practice by question type, not the first lesson of all. */
 if(bk&&bk.no==null&&bk.pct>=100&&!n?.started)return {label:"",title:"열린 교재를 모두 마쳤습니다",pct:100,href:"#bank/"+code,btn:"유형별 문제 풀기",more:"#book/"+code};
 if(n)return {label:n.label,title:n.title,pct:s.pct,href:n.href,btn:n.started?"이어서 학습하기":"학습 시작하기",more:"#book/"+code};
 return s.loaded?{label:"",title:"모든 레슨을 마쳤습니다",pct:100,href:"#review",btn:"복습 노트",more:"#book/"+code}:null;
}
function nextCard(code){
 const n=nextStudy(code);
 return '<section class="next" style="--course-color:'+LMETA[code].color+'"><div class="next-copy">'+(n?(n.label?'<small>'+esc(n.label)+'</small>':'')+'<h2'+(code==="ja"?'':' data-no-furi')+'>'+esc(n.title)+'</h2><div class="next-prog"><span class="bar"><i style="width:'+n.pct+'%"></i></span><b>'+n.pct+'%</b></div><div class="next-act">'+primary(n.btn,n.href.slice(1))+'<a class="text-link" href="'+attr(n.more)+'">다른 단원 고르기</a></div>':'<h2>레슨 정보를 불러오는 중이에요</h2>')+'</div>'+(globalThis.PolyglotViews?.card(code)||"")+'</section>';
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-hub-say]");if(!b)return;const code=b.dataset.hubLang;
 PolyglotVoice.play(code,b.dataset.hubSay);
});
/* #en/courses, #zh/courses: the level course overview of the language rooms. */
function levelCourses(code){
 return pageHead(code==="en"?"CEFR 코스":"HSK 코스","수준과 목적에 맞는 코스를 골라 4단계 레슨으로 학습하세요.")+KotobaLang.grid(code);
}
/* When a scene-lesson pack arrives, refresh the hub or home that is showing its numbers. */
document.addEventListener("polyglot:pack",()=>{const p=(location.hash.slice(1)||"home").split("/")[0];if(["home","ko","en","zh","records"].includes(p)&&typeof render==="function")render(false);});
