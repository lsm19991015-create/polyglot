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
 ja:[["ja","home","일본어 홈"],["book/ja","textbook","JLPT 교재"],["courses","map","JLPT 커리큘럼"],["script/ja","letters","히라가나·가타카나"],["daily","chat","일상 회화","p"],["business","brief","실무 일본어"],["studio/courses","layers","장면 레슨"],["studio/dialogues","headphones","대화 재생"],["studio/reading","book","긴 지문"],["studio/words","list","단어장"]],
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
 if(p==="book"||p==="script"||p==="lt")return LANG_CODES.includes(a)?a:null;
 return null;
}
function currentLang(route){return langOfRoute(route)||(LANG_CODES.includes(state.settings.lang)?state.settings.lang:"ja");}
/* The menu entry a route belongs to (lessons count under their course list). */
function menuKey(route){
 const parts=route.split("/"),[p,a]=parts;
 if(p==="lesson")return LEVELS.includes(a)?"courses":a;
 if((p==="en"||p==="zh")&&a)return p+"/courses";
 if(p==="script")return "script/"+a;
 if(p==="studio"){
  const code=["ko","en","zh"].includes(a)?a:"",rest=parts.slice(code?2:1),pre="studio/"+(code?code+"/":"");
  return pre+(rest[0]==="lesson"?"courses":rest.join("/"));
 }
 return route;
}
function langMenu(code,route){
 const key=menuKey(route),items=LANG_MENU[code];
 const best=items.reduce((m,it)=>(key===it[0]||key.startsWith(it[0]+"/"))&&it[0].length>(m?.[0].length||0)?it:m,null);
 return items.map(it=>(it[3]==="p"?'<span class="nav-sub">연습</span>':'')+'<a href="#'+it[0]+'" class="nav-item '+(best===it?"active":"")+'" '+(best===it?'aria-current="page"':'')+'>'+ic(it[1],18)+esc(it[2])+'</a>').join("");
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
 return pageHead("어떤 언어를 공부할까요?",state.settings.name+"님, 언어를 고르면 그 언어의 모든 과정이 한곳에 모여 있어요.",datePill()).replace("<p>","<p data-private>")+
 '<div class="pick-grid">'+LANG_CODES.map(c=>{const m=LMETA[c],s=langStats(c);
  const pic=sceneById("card-"+c);
  return '<article class="pick-card'+(c===last?" recent":"")+'" style="--lang-color:'+m.color+';--lang-tint:'+m.tint+'">'+(pic?'<a class="pick-art" href="#'+c+'" tabindex="-1" aria-hidden="true">'+pic+'</a>':'')+
  '<a class="pick-main" href="#'+c+'"><span class="pick-glyph" lang="'+m.attr+'" aria-hidden="true">'+esc(m.glyph)+'</span><span class="pick-body"><span class="pick-eng">'+m.eng+(c===last?'<em>최근 학습</em>':'')+'</span><b>'+esc(m.name)+'</b><small>'+esc(m.tag)+'</small></span></a>'+
  (globalThis.PolyglotBook?.pickRow(c)||"")+
  '<div class="pick-progress"><span>'+s.done+' / '+s.total+' 레슨 완료</span><b>'+s.pct+'%</b></div><div class="bar"><i style="width:'+s.pct+'%"></i></div>'+
  '<a class="pick-next" href="'+attr(s.next?.href||"#"+c)+'">'+(s.next?'<span><small>'+(s.done?"이어서 학습":"첫 레슨")+'</small>'+esc(s.next.title)+'</span>':'<span><small>'+(s.done?"이어서 학습":"시작하기")+'</small>'+esc(m.name)+' 코스 둘러보기</span>')+ic("arrow",16)+'</a></article>';}).join("")+'</div>'+
 '<div class="pick-stats">'+[["flame","이번 주 학습",week+" / "+state.settings.days+"일","records"],["repeat","오늘 복습할 카드",due+"장","review"],["book","완료한 레슨",LANG_CODES.reduce((n,c)=>n+langStats(c).done,0)+"개","records"]].map(([i,t,v,r])=>'<a class="panel pick-stat" href="#'+r+'">'+ic(i,20)+'<span><small>'+t+'</small><b>'+v+'</b></span>'+ic("chev",15)+'</a>').join("")+'</div>';
}

/* Scene lessons of one language: track cards and practice shortcuts. */
const TRACK_SCENE={jlpt:"jlpt",topik:"jlpt",cefr:"jlpt",hsk:"jlpt",travel:"airport",daily:"home",business:"meeting",career:"office"};
function sceneSection(code){
 const S=globalThis.KotobaStudio;if(!S)return "";
 const pre="studio/"+(code==="ja"?"":code+"/"),info=S.tracksInfo(code),colors=["#527a67","#3f7d7a","#4f7891","#9f5d43","#6a6b9c"];
 return '<section class="dashboard-section">'+titleBlock("장면 레슨","여행·일상·비즈니스·직무 장면을 그림, 대화, 긴 지문과 확인 문제로 익혀요.",link("전체 레슨 보기",pre+"courses"))+
 '<div class="lx-grid hub-tracks">'+info.map((t,i)=>{const pct=t.total?Math.round(100*t.done/t.total):0;
  const pic=sceneById(TRACK_SCENE[t.id]||"conversation","ui:"+code+":track:"+t.id);
  return '<a class="lx-card'+(pic?' has-scene':'')+'" href="'+attr(t.href)+'" style="--course-color:'+colors[i%colors.length]+'"><span class="lx-card-top">'+pic+'<span>'+esc(t.name)+'</span><i aria-hidden="true">'+(i+1)+'</i></span><span class="lx-card-body"><b>'+esc(t.name)+(i===0?" 단계별 레슨":" 레슨")+'</b><small>'+esc(t.desc)+'</small><span class="lx-card-meta"><span>'+ic("book",13)+(t.total?t.total+'개 레슨':'불러오는 중')+'</span><em>'+pct+'%</em></span><span class="bar"><i style="width:'+pct+'%"></i></span></span></a>';}).join("")+'</div>'+
 '<div class="panel quick-panel hub-practice">'+[["headphones","대화 재생","역할을 맡아 대화를 듣고 따라 말해요","dialogues","conversation"],["book","긴 지문","단계별 지문을 읽고 문제로 확인해요","reading","newspaper"],["list","단어장","하루 10개 단어와 단어 퀴즈","words","vocabulary"]].map(([icon,t,s,r,sc])=>'<a class="quick-row" href="#'+pre+r+'">'+(sceneById(sc,"ui:"+code+":practice:"+r)?'<span class="quick-icon quick-scene" aria-hidden="true">'+sceneById(sc,"ui:"+code+":practice:"+r)+'</span>':'<span class="quick-icon">'+ic(icon,22)+'</span>')+'<span><b>'+t+'</b><small>'+s+'</small></span>'+ic("chev",16)+'</a>').join("")+'</div></section>';
}
/* Every language home has the same parts: today's lesson, a level roadmap, practice courses,
   a phrase of the day and the scene lessons. Only the content differs. */
/* Level pictures: SVG landmarks drawn in scenes-levels.js, ids level-ja-N5, level-ko-1, level-en-A1, level-zh-1 …
   Takes a level as the roadmap or the textbook names it (N5, 1급, TOPIK1, A1, HSK1, HSK 1). Empty when there is no picture. */
const levelArt=(code,lv)=>sceneById("level-"+code+"-"+String(lv).replace(/^(TOPIK|HSK)\s*|급$/g,""));
const HUB={
 ja:{road:"JLPT 학습 로드맵",all:"courses"},
 ko:{road:"TOPIK 학습 로드맵",all:"studio/ko/courses/topik"},
 en:{road:"CEFR 학습 로드맵",all:"en/courses"},
 zh:{road:"HSK 학습 로드맵",all:"zh/courses"}
};
const KO_LEVELS=[["1급","입문 한국어","자기소개와 일상 기초"],["2급","기초 한국어","생활 속 공공시설 이용"],["3급","초중급 한국어","안내문 읽고 신청하기"],["4급","중급 한국어","기사와 생활 상담"],["5급","중상급 한국어","칼럼과 사회 이슈"],["6급","고급 한국어","토론과 논리적인 글"]];
/* Phrases of the day: [phrase, reading, meaning, situation]. Korean phrases carry English meanings for learners of Korean. */
const PHRASES={
 ko:[["잘 부탁드립니다.","jal butakdeurimnida","I look forward to working with you.","처음 인사할 때"],["수고하셨습니다.","sugohasyeotseumnida","Thank you for your hard work.","퇴근하는 동료에게"],["잠시만 기다려 주세요.","jamsiman gidaryeo juseyo","Please wait a moment.","전화를 연결할 때"],["이거 얼마예요?","igeo eolmayeyo?","How much is this?","가게에서 값을 물을 때"],["다시 한번 말씀해 주시겠어요?","dasi hanbeon malsseumhae jusigesseoyo?","Could you say that again, please?","잘 못 들었을 때"],["회의 자료를 공유해 드릴게요.","hoeui jaryoreul gongyuhae deurilgeyo","I'll share the meeting materials.","회의를 시작할 때"],["맛있게 드세요.","masitge deuseyo","Enjoy your meal.","식사를 시작할 때"],["길을 잃었어요.","gireul ireosseoyo","I'm lost.","길을 물을 때"],["확인해 보고 연락드리겠습니다.","hwaginhae bogo yeollakdeurigetseumnida","I'll check and get back to you.","바로 답하기 어려울 때"],["오늘 정말 즐거웠어요.","oneul jeongmal jeulgeowosseoyo","I really enjoyed today.","헤어질 때"],["화장실이 어디예요?","hwajangsiri eodiyeyo?","Where is the restroom?","장소를 찾을 때"],["늦어서 죄송합니다.","neujeoseo joesonghamnida","I'm sorry I'm late.","약속에 늦었을 때"]],
 en:[["Could you give me a hand?","","좀 도와주실 수 있어요?","도움을 부탁할 때"],["Let me get back to you on that.","","그건 확인하고 다시 연락드릴게요.","바로 답하기 어려울 때"],["Thanks for your patience.","","기다려 주셔서 감사합니다.","답변이 늦었을 때"],["Could I get the check, please?","","계산서 좀 주시겠어요?","식당에서 계산할 때"],["I'm running a few minutes late.","","몇 분 늦을 것 같아요.","약속에 늦을 때"],["Let's touch base next week.","","다음 주에 다시 이야기해요.","회의를 마무리할 때"],["Sorry, could you say that again?","","죄송한데 다시 말씀해 주시겠어요?","잘 못 들었을 때"],["It was nice talking to you.","","이야기 나눠서 즐거웠어요.","헤어질 때"],["I'll send it over by Friday.","","금요일까지 보내 드릴게요.","마감을 약속할 때"],["Do you have this in a smaller size?","","이거 더 작은 사이즈 있어요?","옷 가게에서"],["What do you recommend?","","무엇을 추천하세요?","메뉴를 고를 때"],["Please feel free to reach out.","","편하게 연락 주세요.","메일을 마무리할 때"]],
 zh:[["请多关照。","qǐng duō guānzhào","잘 부탁드립니다.","처음 인사할 때"],["辛苦了！","xīnkǔ le!","수고하셨습니다!","동료에게 인사할 때"],["请稍等一下。","qǐng shāo děng yíxià","잠시만 기다려 주세요.","전화를 연결할 때"],["这个多少钱？","zhège duōshao qián?","이거 얼마예요?","가게에서 값을 물을 때"],["麻烦你再说一遍。","máfan nǐ zài shuō yí biàn","번거롭겠지만 다시 한번 말씀해 주세요.","잘 못 들었을 때"],["买单。","mǎidān","계산할게요.","식당에서 계산할 때"],["我确认一下再回复您。","wǒ quèrèn yíxià zài huífù nín","확인해 보고 다시 답변드리겠습니다.","바로 답하기 어려울 때"],["路上小心。","lùshang xiǎoxīn","조심히 가세요.","배웅할 때"],["不好意思，我来晚了。","bù hǎoyìsi, wǒ lái wǎn le","죄송해요, 늦었어요.","약속에 늦었을 때"],["期待与您合作。","qīdài yǔ nín hézuò","함께 일하기를 기대합니다.","비즈니스 첫 인사"],["洗手间在哪儿？","xǐshǒujiān zài nǎr?","화장실이 어디예요?","장소를 찾을 때"],["今天玩得很开心。","jīntiān wán de hěn kāixīn","오늘 정말 즐거웠어요.","헤어질 때"]]
};
const dayIndex=n=>Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000)%n;
function hubPhrase(code){return code==="ja"?phraseToday():PHRASES[code][dayIndex(PHRASES[code].length)];}
/* Level cards of the roadmap. */
function roadItems(code){
 if(code==="ja")return LEVELS.map(c=>({badge:c,art:levelArt("ja",c),name:COURSES[c][0],desc:COURSES[c][1],total:DATABASE[c]?.length||0,done:courseDone(c),href:"#courses/"+c}));
 if(code==="ko"){const info=globalThis.KotobaStudio?.levelsInfo("ko")||[];
  return KO_LEVELS.map(([lv,name,desc],i)=>{const x=info.find(y=>y.level===lv)||{total:0,done:0,href:"#studio/ko/courses/topik"};return {badge:lv,art:levelArt("ko",i+1),name,desc,total:x.total,done:x.done,href:x.href};});}
 return (globalThis.KotobaLang?.courses(code)||[]).filter(c=>c.level).map(c=>({badge:code==="en"?c.id:c.badge.replace("HSK ","HSK"),art:levelArt(code,c.id),name:c.name,desc:c.desc,total:c.total,done:c.done,href:c.href}));
}
/* The Japanese level colours, with a sunset orange added for six-level languages. */
/* "오늘의 추천 학습" banner: one of the country's hero pictures, chosen once per page load.
   A per-browser "shuffle bag" shows every picture once before any repeats, and never the same one twice in a row. */
const HERO_PICK={};
function heroArt(code){if(HERO_PICK[code])return HERO_PICK[code];
 const S=globalThis.KotobaScene,base="hero-"+code;if(!S?.ids)return "";
 const all=S.ids().filter(id=>id===base||id.startsWith(base+"-"));if(!all.length)return "";
 const key="polyglot-hero:"+code;let seen=[];
 try{seen=JSON.parse(localStorage.getItem(key)||"[]");if(!Array.isArray(seen))seen=[];}catch{seen=[];}
 let pool=all.filter(id=>!seen.includes(id));
 if(!pool.length){const last=seen[seen.length-1];seen=[];pool=all.filter(id=>id!==last);if(!pool.length)pool=all;}
 const pick=pool[Math.floor(Math.random()*pool.length)];seen.push(pick);
 try{localStorage.setItem(key,JSON.stringify(seen));}catch{}
 return HERO_PICK[code]=pick;}
const ROAD_COLORS=["#487963","#9c7537","#3f708d","#58774a","#a5603d","#78657e"];
function hubRoadmap(code){
 const items=roadItems(code);
 return '<div class="road-grid" style="--road-n:'+items.length+'">'+items.map((r,i)=>{const pct=r.total?Math.round(100*r.done/r.total):0;
  return '<a class="road-card" href="'+attr(r.href)+'" style="--course-color:'+ROAD_COLORS[items.length===6?i:i+(i>3?1:0)]+'">'+(r.art?'<div class="road-image">'+r.art:'<div class="road-image no-art">')+'<span>'+esc(r.badge)+'</span></div><div class="road-body"><h3>'+esc(r.name)+'</h3><p>'+esc(r.desc)+'</p><div class="road-meta"><span>'+ic("book",13)+(r.total?r.total+'개 레슨':'불러오는 중')+'</span><b>'+pct+'%</b></div><div class="bar"><i style="width:'+pct+'%"></i></div></div></a>';}).join("")+'</div>';
}
/* Situational practice: the daily and business courses of each language. */
function practiceItems(code){
 if(code==="ja")return [["#daily","chat","일상 회화","인사, 식당, 여행 등 생활 속 대화"],["#business","brief","실무 일본어","메일, 견적, 납기 조율 등 업무 표현"]];
  return (globalThis.KotobaLang?.courses(code)||[]).filter(c=>!c.level).map(c=>[c.href,c.id==="daily"?"chat":"brief",c.name,c.desc]);
}
function hubPhrasePanel(code){
 const p=hubPhrase(code),m=LMETA[code],ja=code==="ja";
 const sayBtn=ja?audioButton(p[0]):'<button type="button" class="round" data-hub-say="'+attr(p[0])+'" data-hub-lang="'+code+'" aria-label="'+attr(m.name+" 듣기")+'" title="'+attr(m.name+" 듣기")+'">'+ic("volume",17)+'</button>';
 return '<section class="panel phrase-panel"><div class="phrase-head"><h2>오늘의 한마디</h2><div>'+sayBtn+(ja?bookmarkButton(p[0],p[1],p[2]):'')+'</div></div><div class="phrase-context"><i></i>'+esc(p[3])+'</div>'+
 '<div class="phrase-jp'+(ja?'':' no-furi phrase-'+code)+'" lang="'+m.attr+'">'+esc(p[0])+'</div>'+(p[1]?'<div class="reading" lang="'+(code==="ko"?"ko-Latn":code==="zh"?"zh-Latn":m.attr)+'">'+esc(p[1])+'</div>':'')+'<p class="phrase-kr"'+(code==="ko"?' lang="en"':'')+'>'+esc(p[2])+'</p></section>';
}
/* Every language home has three tiers, the same for all four languages:
   1. Continue: one main action (the book or lesson to do next) and today's small things.
   2. By level: one tab per level gathers that level's textbook, course, scene lessons and mock tests.
   3. Study tools: one tile per kind of practice; new kinds of content become new tiles, not new sections. */
function hubLevels(code){
 const B=globalThis.PolyglotBook,books=B?B.levels(code):[],road=roadItems(code);
 const scenes=code==="ko"?[]:(globalThis.KotobaStudio?.levelsInfo(code)||[]);
 return Array.from({length:Math.max(books.length,road.length)},(_,i)=>({i,book:books[i],road:road[i],scene:scenes[i],label:books[i]&&B?B.label(code,books[i]):road[i]?.badge||""}));
}
/* The level tab shown: the one picked last, else the level of the book last opened, else the first. */
function hubLevelIndex(code,levels){
 const saved=state.settings.hubLevel?.[code];if(Number.isInteger(saved)&&saved<levels.length)return saved;
 const j=levels.findIndex(x=>x.book&&x.book===state.bookLast?.[code]?.l);return j>=0?j:0;
}
function hubContinue(code){
 const m=LMETA[code],s=langStats(code),n=s.next,B=globalThis.PolyglotBook,bk=B?.nextBook(code);
 let lead=n?.meta||"";
 if(code==="ja"){const key=recommended();if(n&&n.href==="#"+lessonRoute(key))lead=key==="N5-0"?"일본어의 다섯 모음을 읽고, 소리 내어 연습해 보세요.":itemFor(key)?.goal||lead;}
 /* The book leads once the learner has opened it; until then the first lesson does. */
 const bookFirst=bk&&bk.no!=null&&(bk.opened||!n);
 const main=bookFirst?{label:(bk.exam==="HSK"?"":bk.exam+" ")+bk.label+" 교재",title:(bk.head?bk.head+" · ":"")+bk.title,lead:bk.label+" 교재 진도 "+bk.pct+"%",href:bk.href,btn:bk.started?"이어서 공부하기":"첫 단원 시작하기"}
  :n?{label:n.label,title:n.title,lead,href:n.href,btn:n.started?"이어서 학습하기":"학습 시작하기"}:null;
 const second=bookFirst?(n?{icon:"layers",k:n.started?"이어서 학습":"첫 레슨",t:n.title,href:n.href}:null)
  :(bk&&bk.no!=null?{icon:"textbook",k:(bk.exam==="HSK"?"":bk.exam+" ")+bk.label+" 교재",t:(bk.head?bk.head+" · ":"")+bk.title,href:bk.href}:null);
 const due=Object.values(state.cards).filter(v=>v.due<=todayKey()).length;
 const hero='<section class="hero hero-'+code+'" style="background-image:linear-gradient(120deg,#163246,#2c4b5e)">'+(heroArt(code)?'<div class="hero-art" aria-hidden="true" data-hero="'+heroArt(code)+'">'+sceneById(heroArt(code))+'</div>':'')+'<div class="hero-copy'+(code==="ja"?'':' no-furi')+'"><span class="hero-label">'+ic("sun",15)+' 이어서 학습</span>'+
  (main?'<div class="hero-meta"><span>'+esc(main.label)+'</span></div><h2>'+esc(main.title)+'</h2>'+(main.lead?'<p>'+esc(main.lead)+'</p>':'')+primary(main.btn,main.href.slice(1)):
   !s.loaded?'<h2>레슨 정보를 불러오는 중이에요</h2><p>잠시만 기다려 주세요.</p>':'<h2>모든 레슨을 마쳤습니다</h2><p>복습 노트에서 저장한 표현을 다시 연습해 보세요.</p>'+primary("복습 노트","review"))+
  '<p class="hero-progress">'+esc(m.name)+' 전체 진도 '+s.done+' / '+s.total+' 레슨 · '+s.pct+'%</p></div></section>';
 const cell=(href,icon,k,t)=>'<a class="today-cell" href="'+attr(href)+'"><span class="today-icon">'+ic(icon,18)+'</span><span><small>'+esc(k)+'</small><b>'+t.split(" · ").map(x=>'<span>'+esc(x)+'</span>').join(" · ")+'</b></span>'+ic("chev",15)+'</a>';
 return hero+'<div class="today-row">'+
  (second?cell(second.href,second.icon,second.k,second.t):cell("#script/"+code,"letters","기초 문자",SCRIPT_NAME[code]))+
  cell("#review","repeat","오늘 복습할 카드",due+"장")+
  hubPhraseMini(code)+'</div>';
}
const SCRIPT_NAME={ja:"히라가나·가타카나",ko:"한글 기초",en:"알파벳·파닉스",zh:"병음·성조·필획"};
function hubPhraseMini(code){
 const p=hubPhrase(code),m=LMETA[code],ja=code==="ja";
 const say=ja?audioButton(p[0]):'<button type="button" class="round" data-hub-say="'+attr(p[0])+'" data-hub-lang="'+code+'" aria-label="'+attr(m.name+" 듣기")+'" title="'+attr(m.name+" 듣기")+'">'+ic("volume",16)+'</button>';
 return '<div class="today-cell today-phrase"><span class="today-body"><small><span>오늘의 한마디</span> · <span>'+esc(p[3])+'</span></small><b class="'+(ja?'':'no-furi')+'" lang="'+m.attr+'">'+esc(p[0])+'</b><em'+(code==="ko"?' lang="en"':'')+'>'+esc(p[2])+'</em></span>'+say+'</div>';
}
function hubByLevel(code){
 const levels=hubLevels(code);if(!levels.length)return "";
 const cur=hubLevelIndex(code,levels),L=levels[cur],B=globalThis.PolyglotBook,m=LMETA[code];
 const tabs='<div class="lv-tabs" role="tablist" aria-label="레벨">'+levels.map(x=>'<button type="button" role="tab" data-hub-level="'+code+':'+x.i+'" aria-selected="'+(x.i===cur)+'"'+(x.i===cur?'':' tabindex="-1"')+'>'+(globalThis.PolyglotLock?PolyglotLock.mark(code,x.i):'')+esc(x.label)+'</button>').join("")+'</div>';
 const row=(href,icon,t,d,pct)=>'<a class="lv-row" href="'+attr(href)+'"><span class="lv-row-icon">'+ic(icon,18)+'</span><span class="grow"><b>'+t.split(" · ").map(x=>'<span>'+esc(x)+'</span>').join(" · ")+'</b><small>'+d.split(" · ").map(x=>'<span>'+esc(x)+'</span>').join(" · ")+'</small></span>'+(pct!=null?'<em>'+pct+'%</em>':'')+ic("chev",15)+'</a>';
 const pct=x=>x&&x.total?Math.round(100*x.done/x.total):0;
 const rows=[];
 if(L.road)rows.push(row(L.road.href,"map",(code==="ko"?"TOPIK 레슨 · ":code==="ja"?"JLPT 커리큘럼 · ":"코스 · ")+L.road.name,L.road.desc+" · "+(L.road.total?L.road.total+"개 레슨":"불러오는 중"),pct(L.road)));
 if(L.scene&&L.scene.total)rows.push(row(L.scene.href,"layers","장면 레슨",L.scene.total+"개 레슨",pct(L.scene)));
 const nt=L.book&&B?B.testsOf(code,L.book):0;
 if(nt){const done=Array.from({length:nt},(_,t)=>state.book?.[code+"/"+L.book+"/t"+(t+1)]).filter(Boolean).length;
  const nx=Array.from({length:nt},(_,t)=>t+1).find(t=>!state.book?.[code+"/"+L.book+"/t"+t])||1;
  rows.push(row("#book/"+code+"/"+L.book+"/t"+nx,"clock","교재 모의고사 · "+nt+"회","실제 시험 형식 · "+done+" / "+nt+" 응시",null));}
 const LT=globalThis.PolyglotLT,ltId=LT&&LT.has(code)?(code==="ko"?(L.book&&/TOPIK[12]$/.test(L.book)?"I":"II"):L.book):null;
 if(ltId&&LT.tests(code).some(t=>t.id===ltId))rows.push(row("#lt/"+code+"/"+ltId,"target","레벨 테스트 · "+LT.tests(code).find(t=>t.id===ltId).name,"실제 시험 수준 · 내 레벨 확인",null));
 if(cur===0)rows.push(row("#script/"+code,"letters","기초 문자 · "+SCRIPT_NAME[code],"처음 시작한다면 문자부터",null));
 return '<section class="dashboard-section lv-section" style="--course-color:'+m.color+'">'+titleBlock("레벨별 학습","레벨을 고르면 그 레벨의 교재, 코스, 모의고사가 한곳에 모입니다.",link("전체 코스 보기",HUB[code].all))+tabs+
  (B&&code==="ko"&&L.book&&B.glossPicker?B.glossPicker(L.book):'')+'<div class="lv-panel" role="tabpanel">'+(B?B.featureCard(code,L.book,L.book&&state.bookLast?.[code]?.l===L.book?"지금 공부 중인 교재":(L.label+" 교재")):'')+'<div class="lv-list">'+rows.join("")+'</div></div></section>';
}
function hubTools(code){
 const pre="studio/"+(code==="ja"?"":code+"/");
 const items=[["#script/"+code,"letters",SCRIPT_NAME[code],"문자와 발음 기초"],
  ...practiceItems(code).map(([h,i,t,d])=>[h,i,t,d]),
  ["#"+pre+"courses","layers","장면 레슨","여행·일상·비즈니스·직무 장면"],
  ["#"+pre+"dialogues","headphones","대화 재생","역할을 맡아 듣고 따라 말하기"],
  ["#"+pre+"reading","book","긴 지문","단계별 지문과 확인 문제"],
  ["#"+pre+"words","list","단어장","하루 10개 단어와 퀴즈"],
  ["#review","repeat","복습 노트","저장한 표현 다시 보기"]];
 return '<section class="dashboard-section">'+titleBlock("학습 도구","목적에 맞는 연습을 골라 보세요.")+'<div class="tool-grid">'+items.map(([h,i,t,d])=>'<a class="tool-tile" href="'+attr(h)+'"><span class="tool-icon">'+ic(i,20)+'</span><b>'+esc(t)+'</b><small>'+esc(d)+'</small></a>').join("")+'</div></section>';
}
function langHub(code){
 const m=LMETA[code];
 if(code!=="ja"&&globalThis.KotobaStudio)KotobaStudio.ensure(code);
 return '<header class="lx-head" style="--course-color:'+m.color+'"><div><span class="lx-eyebrow">'+m.eng+'</span><h1>'+esc(m.name)+' 학습</h1><p>'+esc(m.sub)+'</p></div>'+datePill()+'</header>'+
 hubContinue(code)+hubByLevel(code)+(globalThis.PolyglotLT?PolyglotLT.section(code):"")+hubTools(code);
}
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-hub-level]");if(!t)return;
 const [code,i]=t.dataset.hubLevel.split(":");
 state.settings.hubLevel={...(state.settings.hubLevel||{}),[code]:Number(i)};persist();
 const y=window.scrollY;render(false);window.scrollTo(0,y);
 document.querySelector('[data-hub-level="'+code+':'+i+'"]')?.focus();
});
/* Arrow keys move between level tabs. */
document.addEventListener("keydown",e=>{
 const t=e.target.closest?.("[data-hub-level]");if(!t||!["ArrowLeft","ArrowRight"].includes(e.key))return;
 const all=[...t.parentElement.children],j=(all.indexOf(t)+(e.key==="ArrowRight"?1:-1)+all.length)%all.length;all[j].click();e.preventDefault();
});
const VOICE={ko:"ko-KR",en:"en-US",zh:"zh-CN"};
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-hub-say]");if(!b)return;const code=b.dataset.hubLang;
 if(code!=="ko"&&globalThis.KotobaLang?.say){KotobaLang.say(b.dataset.hubSay,code);return;}
 if(!("speechSynthesis" in window)){toast("이 브라우저에서는 음성 재생을 지원하지 않습니다.");return;}
 stopSpeech();const voices=speechSynthesis.getVoices(),voice=voices.find(v=>v.lang.replace("_","-").toLowerCase().startsWith(code));
 if(voices.length&&!voice){toast("기기에서 "+LMETA[code].name+" 음성을 추가하면 발음을 들을 수 있습니다.");return;}
 const u=new SpeechSynthesisUtterance(b.dataset.hubSay);u.lang=VOICE[code];if(voice)u.voice=voice;u.rate=speechRate();speechSynthesis.speak(u);
});
/* #en/courses, #zh/courses: the level course overview of the language rooms. */
function levelCourses(code){
 const m=LMETA[code];
 return '<div class="lx-top"><a href="#'+code+'">'+ic("left",15)+esc(m.name)+' 홈</a></div>'+
 '<header class="lx-head" style="--course-color:'+m.color+'"><div><span class="lx-eyebrow">'+m.eng+'</span><h1>'+(code==="en"?"CEFR 단계별 코스":"HSK 급수별 코스")+'</h1><p>수준과 목적에 맞는 코스를 골라 4단계 레슨으로 학습하세요.</p></div></header>'+KotobaLang.grid(code);
}
/* When a scene-lesson pack arrives, refresh the hub or home that is showing its numbers. */
document.addEventListener("polyglot:pack",()=>{const p=(location.hash.slice(1)||"home").split("/")[0];if(["home","ko","en","zh","records"].includes(p)&&typeof render==="function")render(false);});
