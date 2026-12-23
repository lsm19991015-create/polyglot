/* Kotoba language rooms: English and Chinese lessons rendered inside the main study app.
   Uses its own lx-* classes so the Japanese furigana and illustration passes never touch these pages. */
(() => {
"use strict";
PATHS.latin='<path d="M3 19 8.5 5 14 19M5.3 14h6.4"/><path d="M21 13v6m0-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>';
PATHS.hanzi='<rect x="4" y="7" width="16" height="9" rx="1.6"/><path d="M12 3v18"/>';

const META={
 en:{name:"영어",eng:"ENGLISH",voice:"en-US",lang:"en",glyph:"En",
  sub:"CEFR 단계별 레슨으로 문법과 표현을 익히고, 일상 회화와 비즈니스 영어까지 넓혀 보세요.",
  tracks:[
   ["A1","CEFR A1","입문 영어","자기소개와 기초 문형","#527a67"],
   ["A2","CEFR A2","기초 영어","과거, 계획, 비교 표현","#4f7891"],
   ["B1","CEFR B1","중급 영어","경험, 조건, 의견 말하기","#6a6b9c"],
   ["B2","CEFR B2","중상급 영어","수동태, 가정법, 반박하기","#9a5f6a"],
   ["C1","CEFR C1","고급 영어","담화 흐름과 설득하는 글","#866a3e"],
   ["daily","회화","일상 회화","카페, 호텔, 약속, 병원","#3f7d7a"],
   ["business","실무","비즈니스 영어","메일, 회의, 일정, 견적","#9f5d43"]]},
 /* Korean for learners of Korean: the everyday and business courses (explained in English). Levels are the TOPIK books and courses. */
 ko:{name:"한국어",eng:"KOREAN",voice:"ko-KR",lang:"ko",glyph:"한",gloss:"en",
  sub:"일상 회화와 실무 한국어를 장면별로 연습합니다.",
  tracks:[
   ["daily","회화","일상 회화","인사, 카페, 교통, 쇼핑, 병원","#3f7d7a"],
   ["business","실무","실무 한국어","메일, 전화, 견적, 납기, 보고","#9f5d43"]]},
 zh:{name:"중국어",eng:"CHINESE",voice:"zh-CN",lang:"zh-CN",glyph:"中",
  sub:"HSK 급수별 레슨으로 발음과 문형을 익히고, 일상 회화와 비즈니스 중국어까지 넓혀 보세요.",
  tracks:[
   ["HSK1","HSK 1급","입문 중국어","성조, 숫자, 기본 인사","#527a67"],
   ["HSK2","HSK 2급","기초 중국어","완료, 진행, 비교 표현","#4f7891"],
   ["HSK3","HSK 3급","초중급 중국어","처리, 결과, 경험 표현","#5f7196"],
   ["HSK4","HSK 4급","중급 중국어","피동문과 조건 표현","#6a6b9c"],
   ["HSK5","HSK 5급","중상급 중국어","양보, 반어문, 성어","#9a5f6a"],
   ["HSK6","HSK 6급","고급 중국어","서면어와 논리적인 글","#866a3e"],
   ["daily","회화","일상 회화","식당, 택시, 쇼핑, 전화","#3f7d7a"],
   ["business","실무","비즈니스 중국어","명함, 회의, 메일, 협상","#9f5d43"]]}
};
const LABELS=["개념 익히기","예문 연습","확인 문제","직접 표현"];
const NEXT=["예문 연습으로","확인 문제로","직접 표현으로"];
let current="",showKo=true,showPy=true;

const data=lang=>(window.KOTOBA_LANG||{})[lang];
const store=()=>state.lang||(state.lang={});
const lkey=(lang,t,i)=>lang+":"+t+":"+i;
const routeOf=(lang,t,i)=>lang+"/"+t+"/"+i;
const tracksOf=lang=>META[lang].tracks.filter(t=>data(lang)?.[t[0]]?.length);
const info=(lang,t)=>META[lang].tracks.find(x=>x[0]===t)||[t,t,t,"","#527a67"];
const level=t=>/^(A|B|C|HSK)\d$/.test(t);
const label=(lang,t)=>{const x=info(lang,t);return level(t)?x[1]:x[2];};
const fullName=x=>level(x[0])?x[1]+" · "+x[2]:x[2];
const isDone=(lang,t,i)=>!!store()[lkey(lang,t,i)]?.done;
const doneIn=(lang,t)=>(data(lang)[t]||[]).filter((l,i)=>isDone(lang,t,i)).length;
function sess(k){const s=store();return s[k]||(s[k]={step:0,max:0,answers:{},draft:"",seen:false,checks:{}});}
const allRight=(l,s)=>l.quiz.every((q,j)=>s.answers[j]===q[2]);
const canFinish=(l,s)=>s.seen&&!!s.draft?.trim()&&l.criteria.every((_,j)=>s.checks[j])&&allRight(l,s);

function sequence(lang){return tracksOf(lang).flatMap(t=>data(lang)[t[0]].map((l,i)=>[t[0],i]));}
function nextLesson(lang){
 const last=String(store()[lang+":last"]||"").split("/"),seq=sequence(lang);
 const at=seq.findIndex(([t,i])=>t===last[0]&&String(i)===last[1]);
 if(at>=0&&!isDone(lang,...seq[at]))return seq[at];
 const after=seq.slice(Math.max(at,0)).find(x=>!isDone(lang,...x));
 return after||seq.find(x=>!isDone(lang,...x))||null;
}
function nextAfter(lang,t,i){const seq=sequence(lang),at=seq.findIndex(x=>x[0]===t&&x[1]===i);return seq.slice(at+1).find(x=>!isDone(lang,...x))||null;}

function head(eyebrow,title,sub,side="",color=""){
 return '<header class="lx-head"'+(color?' style="--course-color:'+attr(color)+'"':'')+'><div><span class="lx-eyebrow">'+esc(eyebrow)+'</span><h1>'+esc(title)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+side+'</header>';
}
function sound(lang,text,label){const m=META[lang];return '<button type="button" class="round" data-lx-say="'+attr(text)+'" data-lx-lang="'+lang+'" aria-label="'+attr(label||m.name+" 듣기")+'" title="'+attr(label||m.name+" 듣기")+'">'+ic("volume",17)+'</button>';}
function missing(lang){return head(META[lang].eng,"레슨을 찾을 수 없습니다","목록에서 다시 선택해 주세요.",link(META[lang].name+" 홈",lang));}

function home(lang){
 const m=META[lang],tracks=tracksOf(lang),seq=sequence(lang),done=seq.filter(x=>isDone(lang,...x)).length,nx=nextLesson(lang);
 const started=Object.keys(store()).some(k=>k.startsWith(lang+":")&&k!==lang+":last");
 const nl=nx&&data(lang)[nx[0]][nx[1]];
 return head(m.eng,m.name+" 학습",m.sub,nx?primary(started?"이어서 학습":"첫 레슨 시작",routeOf(lang,...nx)):'')+
 '<section class="lx-summary"><div class="lx-glyph" lang="'+m.lang+'" aria-hidden="true">'+esc(m.glyph)+'</div><div class="lx-sum-body"><span class="micro">전체 진도</span><h2>'+done+' / '+seq.length+' <small>레슨 완료</small></h2><div class="bar"><i style="width:'+(100*done/(seq.length||1))+'%"></i></div></div>'+
 (nl?'<a class="lx-next" href="#'+routeOf(lang,...nx)+'"><span class="micro">'+(started?"다음 레슨":"추천 첫 레슨")+'</span><b>'+esc(label(lang,nx[0])+" · "+nl.title)+'</b><small>'+esc(nl.kind)+' · '+esc(nl.minutes)+'분</small></a>':'<div class="lx-next"><span class="micro">축하합니다</span><b>모든 레슨을 마쳤습니다</b><small>복습하고 싶은 레슨을 다시 열어 보세요.</small></div>')+'</section>'+
 '<div class="section-head"><div><h2>코스 선택</h2><p>수준과 목적에 맞는 코스를 골라 4단계 레슨으로 학습하세요.</p></div></div>'+grid(lang);
}
function grid(lang){
 const tracks=tracksOf(lang);
 return '<div class="lx-grid">'+tracks.map(([id,badge,name,desc,color])=>{const n=data(lang)[id].length,d=doneIn(lang,id),art=id==="daily"?sceneById("cafe","ui:"+lang+":daily"):id==="business"?sceneById("meeting","ui:"+lang+":business"):levelArt(lang,id);
  return '<a class="lx-card'+(art?" has-scene":"")+'" href="#'+lang+'/'+id+'" style="--course-color:'+attr(color)+'"><span class="lx-card-top">'+art+'<span>'+esc(badge)+'</span></span><span class="lx-card-body"><b>'+esc(name)+'</b><small>'+esc(desc)+'</small><span class="lx-card-meta"><span>'+ic("book",13)+n+'개 레슨</span><em>'+Math.round(100*d/(n||1))+'%</em></span><span class="bar"><i style="width:'+(100*d/(n||1))+'%"></i></span></span></a>';}).join("")+'</div>';
}

function track(lang,t){
 const m=META[lang],[id,badge,name,desc,color]=info(lang,t),list=data(lang)[t],d=doneIn(lang,t);
 const ts=tracksOf(lang),at=ts.findIndex(x=>x[0]===t),prev=ts[at-1],next=ts[at+1];
 return '<div class="lx-top"><a href="#'+lang+'">'+ic("left",15)+esc(m.name)+' 홈</a><span class="tag">'+list.length+'개 레슨</span></div>'+
 head(level(t)?badge:m.eng,name,desc,'',color)+
 '<section class="panel lx-list" style="--course-color:'+attr(color)+'"><div class="lx-list-head"><h2>레슨 목록</h2><span class="micro">'+d+' / '+list.length+' 완료</span></div>'+
 list.map((l,i)=>{const s=store()[lkey(lang,t,i)],state_=s?.done?"완료":s?"학습 중":"";
  return '<a class="lx-row" href="#'+routeOf(lang,t,i)+'"><span class="row-num'+(s?.done?' lx-ok':'')+'">'+(s?.done?ic("check",15):num(i+1))+'</span>'+sceneThumb(l.title+" "+(l.goal||""),l.kind,lang+":"+t+"-"+i)+'<span class="grow"><b>'+esc(l.title)+'</b><small>'+esc(l.kind)+' · '+esc(l.minutes)+'분 · '+esc(l.goal)+'</small></span>'+(state_?'<span class="tag">'+state_+'</span>':'')+ic("chev",16)+'</a>';}).join("")+'</section>'+
 '<nav class="lx-pager" aria-label="코스 이동">'+(prev?'<a href="#'+lang+'/'+prev[0]+'">'+ic("left",15)+esc(fullName(prev))+'</a>':'<span></span>')+(next?'<a href="#'+lang+'/'+next[0]+'">'+esc(fullName(next))+ic("arrow",15)+'</a>':'')+'</nav>';
}

function lesson(lang,t,i){
 const m=META[lang],l=data(lang)[t][i],k=lkey(lang,t,i),badge=label(lang,t),color=info(lang,t)[4];
 if(current!==k){current=k;sess(k);store()[lang+":last"]=t+"/"+i;showKo=true;showPy=true;activity();}
 const s=sess(k),step=Math.min(Math.max(s.step||0,0),3);
 return '<div class="lx-top"><a href="#'+lang+'/'+t+'">'+ic("left",15)+esc(badge)+' 목록</a><span class="tag">'+esc(l.kind)+' · '+esc(l.minutes)+'분</span></div>'+
 head(badge+" · LESSON "+num(i+1),l.title,l.goal,(s.done?'<span class="tag lx-done-tag">'+ic("check",13)+' 완료한 레슨</span>':'')+sceneHead(l.title+" "+(l.goal||""),l.kind,lang+":"+t+"-"+i),color)+
 '<div class="steps" aria-label="레슨 단계">'+LABELS.map((x,n)=>'<button type="button" data-lx-step="'+n+'" '+(n>(s.max||0)?"disabled":"")+' class="'+(step===n?"on":"")+'" '+(step===n?'aria-current="step"':'')+'><span>'+num(n+1)+'</span>'+x+'</button>').join("")+'</div>'+
 '<article class="panel lx-study lx-'+lang+'">'+[concept,examples,quiz,output][step](lang,l,s)+'</article>';
}
function footer(step,disabled=false){return '<div class="study-footer"><span>'+num(step+1)+' / 04</span><button type="button" class="btn primary" data-lx-act="advance" '+(disabled?"disabled":"")+'>'+NEXT[step]+' '+ic("arrow",16)+'</button></div>';}
const EN=lang=>META[lang]?.gloss?' lang="'+META[lang].gloss+'"':'';
function concept(lang,l){const m=META[lang];
 return '<h2>핵심 개념</h2><p class="explain"'+EN(lang)+'>'+esc(l.teach)+'</p><h3>핵심 어휘</h3>'+
 l.words.map(([w,p,ko])=>'<div class="lx-word"><div class="grow"><b class="lx-t" lang="'+m.lang+'">'+esc(w)+'</b><small class="lx-pron">'+esc(p)+'</small></div><span class="lx-mean"'+EN(lang)+'>'+esc(ko)+'</span>'+sound(lang,w)+bookmarkButton(w,p,ko,lang)+'</div>').join("")+footer(0);}
function examples(lang,l){const m=META[lang],zh=lang==="zh";
 return '<h2>예문 듣고 따라 하기</h2><p class="explain">'+(m.gloss?'예문을 듣고 소리 내어 따라 읽으세요. 뜻을 가리고 한국어로 다시 말해 보세요.':'예문을 듣고 소리 내어 따라 읽으세요. 한국어 뜻을 가리고 '+m.name+'로 다시 말해 보세요.')+'</p>'+
 '<div class="exercise-tools"><button type="button" class="btn" data-lx-say="'+attr(l.lines.map(x=>x[0]).join("\n"))+'" data-lx-lang="'+lang+'">'+ic("volume",16)+'전체 듣기</button>'+
 (zh?'<label class="switch-label"><input type="checkbox" id="lx-py" '+(showPy?"checked":"")+'>병음 보기</label>':'')+
 '<label class="switch-label"><input type="checkbox" id="lx-ko" '+(showKo?"checked":"")+'>'+(m.gloss?'뜻 보기':'한국어 뜻 보기')+'</label></div>'+
 l.lines.map(([x,p,ko],n)=>'<div class="lx-line"><span class="row-num">'+num(n+1)+'</span><div class="grow"><div class="lx-t" lang="'+m.lang+'">'+esc(x)+'</div>'+(zh&&showPy&&p?'<p class="lx-py">'+esc(p)+'</p>':'')+(showKo?'<p class="lx-ko"'+EN(lang)+'>'+esc(ko)+'</p>':'')+'</div>'+sound(lang,x)+'</div>').join("")+footer(1);}
function quiz(lang,l,s){
 return '<h2>이해도 확인</h2><p class="explain">정답을 고르면 해설이 나옵니다. 모든 문제를 맞히면 다음 단계로 넘어갈 수 있습니다.</p>'+
 l.quiz.map(([q,choices,answer,why],idx)=>{const pick=s.answers[idx],right=pick===answer;
  return '<section class="question"><span class="micro">문제 '+(idx+1)+'</span><h3'+EN(lang)+'>'+esc(q)+'</h3><div class="answers">'+choices.map((ch,j)=>'<button type="button" data-lx-quiz="'+idx+'" data-lx-choice="'+j+'" '+(right?"disabled":"")+' class="'+(pick===j?(right?"correct":"wrong"):"")+'"><span class="option-n">'+num(j+1)+'</span><span class="grow"'+EN(lang)+'>'+esc(ch)+'</span>'+(right&&j===pick?ic("check",15):"")+'</button>').join("")+'</div>'+
  (pick!==undefined?'<div class="feedback '+(right?"good":"bad")+'"><strong>'+(right?"정답입니다.":"다시 골라 보세요.")+'</strong> '+quizWhy(EN(lang),q,choices,answer,why,pick,"q/"+lang)+'</div>'+(globalThis.PolyglotReport?.button({q,options:choices,answer,explain:why},pick)||''):'')+'</section>';}).join("")+footer(2,!allRight(l,s));}
function output(lang,l,s){const m=META[lang];
 return '<h2>나의 '+m.name+'로 표현하기</h2><div class="task-box"><p'+EN(lang)+'>'+esc(l.task)+'</p></div><label for="lx-draft" class="micro">내 답안</label><textarea id="lx-draft" maxlength="6000" lang="'+m.lang+'" placeholder="'+m.name+'로 답안을 작성하세요. 말하기 과제는 먼저 소리 내어 말한 뒤 적어 보세요.">'+esc(s.draft)+'</textarea>'+
 (!s.seen?'<button type="button" class="btn lx-compare" data-lx-act="sample" '+(!s.draft?.trim()?"disabled":"")+'>모범 답안과 비교하기 '+ic("chev",15)+'</button>':
 '<div class="lx-sample"><small>모범 답안</small><div class="lx-t" lang="'+m.lang+'">'+esc(l.sample)+'</div><div class="exercise-tools">'+sound(lang,l.sample,"모범 답안 듣기")+'</div></div><h3>스스로 점검하기</h3><div class="criteria">'+l.criteria.map((c,j)=>'<label><input type="checkbox" data-lx-criterion="'+j+'" '+(s.checks[j]?"checked":"")+'><span'+EN(lang)+'>'+esc(c)+'</span></label>').join("")+'</div>')+
 '<div class="study-footer"><span>04 / 04</span><button type="button" class="btn primary" data-lx-act="finish" '+(!canFinish(l,s)?"disabled":"")+'>'+(s.done?"다시 완료 표시":"레슨 완료")+' '+ic("check",16)+'</button></div>';}

function page(lang,a,b){
 if(!META[lang]||!data(lang))return head(META[lang]?.eng||"","레슨을 불러오지 못했습니다","페이지를 새로고침해 주세요.");
 if(!a){current="";return home(lang);}
 if(!data(lang)[a])return missing(lang);
 if(b===undefined||b===""){current="";return track(lang,a);}
 if(!/^\d+$/.test(b)||!data(lang)[a][Number(b)])return missing(lang);
 return lesson(lang,a,Number(b));
}
function here(){
 const [lang,t,i]=location.hash.slice(1).replace(/^\//,"").split("/");
 const l=META[lang]&&/^\d+$/.test(i||"")?data(lang)?.[t]?.[Number(i)]:null;
 if(!l||current!==lkey(lang,t,Number(i)))return null;
 return {lang,t,i:Number(i),l,s:sess(current)};
}

function say(text,lang){
 if(META[lang])PolyglotVoice.play(lang,String(text).split(/\n+/).map(x=>{const m=/^\s*([A-Z])\s*[:：]\s*(.*)$/.exec(x);return m?{s:m[1],t:m[2]}:x;}));
}

function finish(c){
 if(!canFinish(c.l,c.s))return;c.s.done=todayKey();activity();render(false);
 const nx=nextAfter(c.lang,c.t,c.i);
 openDialog('<div class="empty-panel lx-finish"><span>'+ic("check",32)+'</span><h2>레슨을 완료했습니다</h2><p>'+esc(c.l.title)+'</p><div class="group"><a class="btn" data-dismiss href="#'+c.lang+'/'+c.t+'">목록으로</a>'+(nx?'<a class="btn primary" data-dismiss href="#'+routeOf(c.lang,...nx)+'">다음 레슨 '+ic("arrow",15)+'</a>':'')+'</div></div>');
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-lx-say],[data-lx-step],[data-lx-act],[data-lx-quiz]");if(!b||b.disabled)return;const x=b.dataset;
 if(x.lxSay!==undefined){say(x.lxSay,x.lxLang);return;}
 const c=here();if(!c)return;
 if(x.lxStep!==undefined){const n=Number(x.lxStep);if(n>=0&&n<=3&&n<=(c.s.max||0)){c.s.step=n;persist();render();}}
 else if(x.lxQuiz!==undefined){const q=c.l.quiz[Number(x.lxQuiz)],j=Number(x.lxChoice);if(!q||!(j>=0&&j<q[1].length))return;c.s.answers[Number(x.lxQuiz)]=j;
  /* As in the Japanese course, a wrong answer becomes a memory card. */
  if(j!==q[2])state.cards["q:"+c.lang+":"+c.t+"-"+c.i+":"+x.lxQuiz]={type:"quiz",front:q[0],back:q[1][q[2]],reason:q[3]||"",stage:0,due:todayKey(),lang:c.lang,...globalThis.PolyglotWhy?.keep("",{q:q[0],options:q[1],answer:q[2]},q[3],j,"q/"+c.lang)};
  activity();render(false);}
 else if(x.lxAct==="advance"){const st=c.s.step||0;if(st>=3||(st===2&&!allRight(c.l,c.s)))return;c.s.max=Math.max(c.s.max||0,st+1);c.s.step=st+1;activity();render();}
 else if(x.lxAct==="sample"){if(c.s.draft?.trim()){c.s.seen=true;persist();render(false);}}
 else if(x.lxAct==="finish")finish(c);
});
document.addEventListener("change",e=>{
 const t=e.target;
 if(t.id==="lx-ko"){showKo=t.checked;render(false);}
 else if(t.id==="lx-py"){showPy=t.checked;render(false);}
 else if(t.dataset?.lxCriterion!==undefined){const c=here();if(!c)return;c.s.checks[t.dataset.lxCriterion]=t.checked;persist();const f=document.querySelector('[data-lx-act="finish"]');if(f)f.disabled=!canFinish(c.l,c.s);}
});
document.addEventListener("input",e=>{
 if(e.target.id!=="lx-draft")return;const c=here();if(!c)return;c.s.draft=e.target.value;persist();
 const b=document.querySelector('[data-lx-act="sample"]');if(b)b.disabled=!c.s.draft.trim();
 const f=document.querySelector('[data-lx-act="finish"]');if(f)f.disabled=!canFinish(c.l,c.s);
});
window.addEventListener("hashchange",()=>{const [lang,,i]=location.hash.slice(1).split("/");if(!META[lang]||i===undefined)current="";});
/* Progress for the language hub: done / total and the next lesson to open. */
function stats(lang){
 if(!data(lang))return {done:0,total:0,next:null,started:false};
 const seq=sequence(lang),nx=nextLesson(lang),l=nx&&data(lang)[nx[0]][nx[1]];
 return {done:seq.filter(x=>isDone(lang,...x)).length,total:seq.length,started:Object.keys(store()).some(k=>k.startsWith(lang+":")&&k!==lang+":last"),
  next:nx?{href:"#"+routeOf(lang,...nx),title:l.title,label:label(lang,nx[0])+" · LESSON "+num(nx[1]+1),meta:l.kind+" · "+l.minutes+"분"}:null};
}
/* Courses of one language: level courses feed the roadmap, the others the practice panel. */
function courses(lang){
 if(!data(lang))return [];
 return tracksOf(lang).map(([id,badge,name,desc,color])=>({id,badge,name,desc,color,level:level(id),total:data(lang)[id].length,done:doneIn(lang,id),href:"#"+lang+"/"+id}));
}
/* Some questions had the wrong option marked as the answer. Review cards made from them get the right one.
   MEND: textbook questions, as [words of the question, right option (from 0), its text]. */
const MEND=[["考上大学了，全家一起去饭店",2,"庆祝（qìngzhù）"],["被学生们　② 王老师",1,"②①④③"]];
function mend(){
 let n=0;for(const v of Object.values(state.cards)){const m=v.type==="quiz"&&String(v.src).startsWith("book/zh/")&&MEND.find(m=>v.front?.includes(m[0]));
  if(m&&v.back!==(m[1]+1)+". "+m[2]){v.back=(m[1]+1)+". "+m[2];if(v.mine===m[1])for(const x of ["mine","mt","why","wk","wg"])delete v[x];n++;}}
 for(const [k,v] of Object.entries(state.cards)){const m=/^q:en:((?:daily|business))-(\d+):(\d+)$/.exec(k),q=m&&data("en")?.[m[1]]?.[m[2]]?.quiz[m[3]];
  if(q&&v.front===q[0]&&v.back!==q[1][q[2]]){v.back=q[1][q[2]];v.reason=q[3]||"";if(v.mine===q[2])for(const x of ["mine","mt","why","wk","wg"])delete v[x];n++;}}
 if(n)persist();
}
globalThis.KotobaLang={page,meta:META,grid,stats,courses,say,mend};
})();
