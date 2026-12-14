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
 en:{name:"영어",eng:"ENGLISH",glyph:"En",attr:"en",color:"#4f7a63",tint:"#e1ebdf",tag:"CEFR A1–C1 · 회화 · 비즈니스",
  sub:"CEFR 단계별 코스로 문법과 표현을 익히고, 여행·일상·비즈니스·직무 장면 레슨으로 실전 영어를 연습하세요."},
 zh:{name:"중국어",eng:"CHINESE",glyph:"中",attr:"zh-CN",color:"#9a5a62",tint:"#f1e1e3",tag:"HSK 1–6급 · 회화 · 비즈니스",
  sub:"HSK 급수별 코스로 발음과 문형을 익히고, 병음과 함께 여행·일상·비즈니스·직무 장면 레슨을 학습하세요."}
};
const LANG_MENU={
 ja:[["ja","home","일본어 홈"],["script/ja","letters","히라가나·가타카나"],["courses","map","JLPT 커리큘럼"],["daily","chat","일상 회화"],["business","brief","실무 일본어"],["book/ja","textbook","JLPT 교재"],["studio/courses","layers","장면 레슨"],["studio/dialogues","headphones","대화 재생"],["studio/reading","book","긴 지문"],["studio/words","list","단어장"]],
 ko:[["ko","home","한국어 홈"],["script/ko","letters","한글 기초"],["studio/ko/courses/topik","map","TOPIK 코스"],["book/ko","textbook","TOPIK 교재"],["studio/ko/courses","layers","장면 레슨"],["studio/ko/dialogues","headphones","대화 재생"],["studio/ko/reading","book","긴 지문"],["studio/ko/words","list","단어장"]],
 en:[["en","home","영어 홈"],["script/en","letters","알파벳·파닉스"],["en/courses","map","CEFR 코스"],["book/en","textbook","CEFR 교재"],["studio/en/courses","layers","장면 레슨"],["studio/en/dialogues","headphones","대화 재생"],["studio/en/reading","book","긴 지문"],["studio/en/words","list","단어장"]],
 zh:[["zh","home","중국어 홈"],["script/zh","letters","병음·성조·필획"],["zh/courses","map","HSK 코스"],["book/zh","textbook","HSK 교재"],["studio/zh/courses","layers","장면 레슨"],["studio/zh/dialogues","headphones","대화 재생"],["studio/zh/reading","book","긴 지문"],["studio/zh/words","list","단어장"]]
};
/* Which language a route belongs to; null for shared pages (home, review, records, admin). */
function langOfRoute(route){
 const [p,a]=route.split("/");
 if(p==="ja"||p==="courses"||p==="daily"||p==="business"||p==="lesson")return "ja";
 if(p==="ko"||p==="en"||p==="zh")return p;
 if(p==="studio")return ["ko","en","zh"].includes(a)?a:"ja";
 if(p==="book"||p==="script")return LANG_CODES.includes(a)?a:null;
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
 return pageHead("어떤 언어를 공부할까요?",state.settings.name+"님, 언어를 고르면 그 언어의 모든 과정이 한곳에 모여 있어요.",datePill()).replace("<p>","<p data-private>")+
 '<div class="pick-grid">'+LANG_CODES.map(c=>{const m=LMETA[c],s=langStats(c);
  const pic=sceneById("card-"+c);
  return '<article class="pick-card'+(c===last?" recent":"")+'" style="--lang-color:'+m.color+';--lang-tint:'+m.tint+'">'+(pic?'<a class="pick-art" href="#'+c+'" tabindex="-1" aria-hidden="true">'+pic+'</a>':'')+
  '<a class="pick-main" href="#'+c+'"><span class="pick-glyph" lang="'+m.attr+'" aria-hidden="true">'+esc(m.glyph)+'</span><span class="pick-body"><span class="pick-eng">'+m.eng+(c===last?'<em>최근 학습</em>':'')+'</span><b>'+esc(m.name)+'</b><small>'+esc(m.tag)+'</small></span></a>'+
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
/* Illustrations that exist in assets/. A level or banner without one is drawn in its colour instead. */
const ART=new Set(["hero.webp","hero-ko.webp","n5.webp","n4.webp","n3.webp","n2.webp","n1.webp","ko-1.webp","ko-2.webp","ko-3.webp","ko-4.webp","ko-5.webp"]);
const art=p=>ART.has(p.replace("assets/",""))?p:"";
const HUB={
 ja:{road:"JLPT 학습 로드맵",all:"courses",hero:"assets/hero.webp"},
 ko:{road:"TOPIK 학습 로드맵",all:"studio/ko/courses/topik",hero:"assets/hero-ko.webp"},
 en:{road:"CEFR 학습 로드맵",all:"en/courses",hero:"assets/hero-en.webp"},
 zh:{road:"HSK 학습 로드맵",all:"zh/courses",hero:"assets/hero-zh.webp"}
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
 if(code==="ja")return LEVELS.map(c=>({badge:c,img:"assets/"+c.toLowerCase()+".webp",name:COURSES[c][0],desc:COURSES[c][1],total:DATABASE[c]?.length||0,done:courseDone(c),href:"#courses/"+c}));
 if(code==="ko"){const info=globalThis.KotobaStudio?.levelsInfo("ko")||[];
  return KO_LEVELS.map(([lv,name,desc],i)=>{const x=info.find(y=>y.level===lv)||{total:0,done:0,href:"#studio/ko/courses/topik"};return {badge:lv,img:"assets/ko-"+(i+1)+".webp",name,desc,total:x.total,done:x.done,href:x.href};});}
 return (globalThis.KotobaLang?.courses(code)||[]).filter(c=>c.level).map(c=>({badge:code==="en"?c.id:c.badge.replace("HSK ","HSK"),img:"assets/"+code+"-"+c.id.toLowerCase().replace("hsk","")+".webp",name:c.name,desc:c.desc,total:c.total,done:c.done,href:c.href}));
}
/* The Japanese level colours, with a sunset orange added for six-level languages. */
/* "오늘의 추천 학습" banner: one of the country's hero pictures, chosen at random once per page load. */
const HERO_PICK={};
function heroArt(code){if(HERO_PICK[code])return HERO_PICK[code];
 const S=globalThis.KotobaScene,base="hero-"+code;if(!S?.ids)return "";
 const all=S.ids().filter(id=>id===base||id.startsWith(base+"-"));if(!all.length)return "";
 return HERO_PICK[code]=all[Math.floor(Math.random()*all.length)];}
const ROAD_COLORS=["#487963","#9c7537","#3f708d","#58774a","#a5603d","#78657e"];
function hubRoadmap(code){
 const items=roadItems(code);
 return '<div class="road-grid" style="--road-n:'+items.length+'">'+items.map((r,i)=>{const pct=r.total?Math.round(100*r.done/r.total):0;
  return '<a class="road-card" href="'+attr(r.href)+'" style="--course-color:'+ROAD_COLORS[items.length===6?i:i+(i>3?1:0)]+'">'+(art(r.img)?'<div class="road-image"><img src="'+attr(r.img)+'" alt="" loading="lazy">':'<div class="road-image no-art">')+'<span>'+esc(r.badge)+'</span></div><div class="road-body"><h3>'+esc(r.name)+'</h3><p>'+esc(r.desc)+'</p><div class="road-meta"><span>'+ic("book",13)+(r.total?r.total+'개 레슨':'불러오는 중')+'</span><b>'+pct+'%</b></div><div class="bar"><i style="width:'+pct+'%"></i></div></div></a>';}).join("")+'</div>';
}
/* Situational practice: the daily and business courses of each language. */
function practiceItems(code){
 if(code==="ja")return [["#daily","chat","일상 회화","인사, 식당, 여행 등 생활 속 대화"],["#business","brief","실무 일본어","메일, 견적, 납기 조율 등 업무 표현"]];
 if(code==="ko")return [["#studio/ko/courses/daily","chat","일상 한국어","약속, 쇼핑, 동네 생활 속 대화"],["#studio/ko/courses/business","brief","비즈니스 한국어","보고, 회의, 협상과 존댓말"]];
 return (globalThis.KotobaLang?.courses(code)||[]).filter(c=>!c.level).map(c=>[c.href,c.id==="daily"?"chat":"brief",c.name,c.desc]);
}
function hubPhrasePanel(code){
 const p=hubPhrase(code),m=LMETA[code],ja=code==="ja";
 const sayBtn=ja?audioButton(p[0]):'<button type="button" class="round" data-hub-say="'+attr(p[0])+'" data-hub-lang="'+code+'" aria-label="'+attr(m.name+" 듣기")+'" title="'+attr(m.name+" 듣기")+'">'+ic("volume",17)+'</button>';
 return '<section class="panel phrase-panel"><div class="phrase-head"><h2>오늘의 한마디</h2><div>'+sayBtn+(ja?bookmarkButton(p[0],p[1],p[2]):'')+'</div></div><div class="phrase-context"><i></i>'+esc(p[3])+'</div>'+
 '<div class="phrase-jp'+(ja?'':' no-furi phrase-'+code)+'" lang="'+m.attr+'">'+esc(p[0])+'</div>'+(p[1]?'<div class="reading" lang="'+(code==="ko"?"ko-Latn":code==="zh"?"zh-Latn":m.attr)+'">'+esc(p[1])+'</div>':'')+'<p class="phrase-kr"'+(code==="ko"?' lang="en"':'')+'>'+esc(p[2])+'</p></section>';
}
function langHub(code){
 const m=LMETA[code],h=HUB[code];
 if(code!=="ja"&&globalThis.KotobaStudio)KotobaStudio.ensure(code);
 const s=langStats(code),n=s.next;
 let lead=n?.meta||"";
 if(code==="ja"){const key=recommended();if(n&&n.href==="#"+lessonRoute(key))lead=key==="N5-0"?"일본어의 다섯 모음을 읽고, 소리 내어 연습해 보세요.":itemFor(key)?.goal||lead;}
 return '<header class="lx-head" style="--course-color:'+m.color+'"><div><span class="lx-eyebrow">'+m.eng+'</span><h1>'+esc(m.name)+' 학습</h1><p>'+esc(m.sub)+'</p></div>'+datePill()+'</header>'+
 '<section class="hero hero-'+code+'" style="background-image:linear-gradient(120deg,#163246,#2c4b5e)">'+(heroArt(code)?'<div class="hero-art" aria-hidden="true" data-hero="'+heroArt(code)+'">'+sceneById(heroArt(code))+'</div>':'')+'<div class="hero-copy'+(code==="ja"?'':' no-furi')+'"><span class="hero-label">'+ic("sun",15)+' 오늘의 추천 학습</span>'+
 (n?'<div class="hero-meta"><span>'+esc(n.label)+'</span></div><h2>'+esc(n.title)+'</h2>'+(lead?'<p>'+esc(lead)+'</p>':'')+primary(n.started?"이어서 학습하기":"학습 시작하기",n.href.slice(1)):
  !s.loaded?'<h2>레슨 정보를 불러오는 중이에요</h2><p>잠시만 기다려 주세요.</p>':'<h2>모든 레슨을 마쳤습니다</h2><p>복습 노트에서 저장한 표현을 다시 연습해 보세요.</p>'+primary("복습 노트","review"))+
 '<p class="hero-progress">'+esc(m.name)+' 전체 진도 '+s.done+' / '+s.total+' 레슨 · '+s.pct+'%</p></div></section>'+
 '<section class="dashboard-section">'+titleBlock(h.road,"기초부터 고급까지, 내 수준에 맞는 단계를 선택하세요.",link("전체 코스 보기",h.all))+hubRoadmap(code)+'</section>'+(globalThis.PolyglotScript?.hubStrip(code)||"")+(globalThis.PolyglotBook?.hubStrip(code)||"")+
 '<div class="lower-grid"><section class="panel quick-panel">'+titleBlock("상황별 실전 연습","")+
 practiceItems(code).map(([href,icon,t,d],i)=>'<a class="quick-row '+(i?"business":"daily")+'" href="'+attr(href)+'">'+(sceneById(i?"meeting":"cafe","ui:"+code+":quick:"+(i?"business":"daily"))?'<span class="quick-icon quick-scene" aria-hidden="true">'+sceneById(i?"meeting":"cafe","ui:"+code+":quick:"+(i?"business":"daily"))+'</span>':'<span class="quick-icon">'+ic(icon,23)+'</span>')+'<span><b>'+esc(t)+'</b><small>'+esc(d)+'</small></span>'+ic("chev",16)+'</a>').join("")+
 '</section>'+hubPhrasePanel(code)+'</div>'+
 sceneSection(code);
}
const VOICE={ko:"ko-KR",en:"en-US",zh:"zh-CN"};
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-hub-say]");if(!b)return;const code=b.dataset.hubLang;
 if(code!=="ko"&&globalThis.KotobaLang?.say){KotobaLang.say(b.dataset.hubSay,code);return;}
 if(!("speechSynthesis" in window)){toast("이 브라우저에서는 음성 재생을 지원하지 않습니다.");return;}
 stopSpeech();const voices=speechSynthesis.getVoices(),voice=voices.find(v=>v.lang.replace("_","-").toLowerCase().startsWith(code));
 if(voices.length&&!voice){toast("기기에서 "+LMETA[code].name+" 음성을 추가하면 발음을 들을 수 있습니다.");return;}
 const u=new SpeechSynthesisUtterance(b.dataset.hubSay);u.lang=VOICE[code];if(voice)u.voice=voice;u.rate=state.settings.speed||.85;speechSynthesis.speak(u);
});
/* #en/courses, #zh/courses: the level course overview of the language rooms. */
function levelCourses(code){
 const m=LMETA[code];
 return '<div class="lx-top"><a href="#'+code+'">'+ic("left",15)+esc(m.name)+' 홈</a></div>'+
 '<header class="lx-head" style="--course-color:'+m.color+'"><div><span class="lx-eyebrow">'+m.eng+'</span><h1>'+(code==="en"?"CEFR 단계별 코스":"HSK 급수별 코스")+'</h1><p>수준과 목적에 맞는 코스를 골라 4단계 레슨으로 학습하세요.</p></div></header>'+KotobaLang.grid(code);
}
/* When a scene-lesson pack arrives, refresh the hub or home that is showing its numbers. */
document.addEventListener("polyglot:pack",()=>{const p=(location.hash.slice(1)||"home").split("/")[0];if(["home","ko","en","zh","records"].includes(p)&&typeof render==="function")render(false);});
