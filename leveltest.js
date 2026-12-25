"use strict";
/* Level tests: full mock exams at the real exam's level, sections, length and pass marks.
   Built from lt/<lang>/<id>/e<n>.json by lt/build.cjs into lt-<lang>-<id>.js (loaded when needed)
   and lt-index.js (rounds per test). Several rounds per level; a retake gets a round not yet taken.
   Routes: #lt/<lang> (my levels), #lt/<lang>/<id> (start or resume), #lt/<lang>/<id>/<n> (the exam),
   #lt/<lang>/<id>/r<n> (result with answers, only for a round already taken).
   State: state.lt["<lang>/<id>"] = [{n, d, t, total, max, groups:[{name,s,max}], pass, grade}]
          state.ltRun["<lang>/<id>/<n>"] = {start: ms, a: {"<section>-<question>": option}} */
(()=>{
const JLPT=(pass,three,minutes)=>({minutes,pass,groups:three
 ?[{g:"lang",name:"언어지식(문자·어휘·문법)",max:60,min:19},{g:"read",name:"독해",max:60,min:19},{g:"listen",name:"청해",max:60,min:19}]
 :[{g:"lang",name:"언어지식(문자·어휘·문법)·독해",max:120,min:38},{g:"listen",name:"청해",max:60,min:19}]});
const TESTS={
 ja:[["N5","JLPT N5",JLPT(80,false,90)],["N4","JLPT N4",JLPT(90,false,115)],["N3","JLPT N3",JLPT(95,true,140)],["N2","JLPT N2",JLPT(90,true,155)],["N1","JLPT N1",JLPT(100,true,165)]],
 /* HSK 1·2: listening and reading, 100 points each, 120 of 200 to pass (no section minimum).
    HSK 3–6: with writing (word order and word use as multiple choice), 180 of 300. */
 zh:[["HSK1","HSK 1급",{minutes:40,pass:120,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"독해",max:100,min:0}]}],
     ["HSK2","HSK 2급",{minutes:55,pass:120,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"독해",max:100,min:0}]}],
     ["HSK3","HSK 3급",{minutes:90,pass:180,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"독해",max:100,min:0},{g:"write",name:"쓰기",max:100,min:0}]}],
     ["HSK4","HSK 4급",{minutes:105,pass:180,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"독해",max:100,min:0},{g:"write",name:"쓰기",max:100,min:0}]}],
     ["HSK5","HSK 5급",{minutes:125,pass:180,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"독해",max:100,min:0},{g:"write",name:"쓰기",max:100,min:0}]}],
     ["HSK6","HSK 6급",{minutes:140,pass:180,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"독해",max:100,min:0},{g:"write",name:"쓰기",max:100,min:0}]}],
     /* H1–H6: the new HSK (HSK 3.0), the regular exam since 13 December 2026, after the structure published by the examining body
        (汉考国际, 考试结构与样题示例, December 2025). Pictures are described in words; the essays of levels 4–6 are in the writing practice. */
     ...[[40],[60,1],[83,1],[75,1],[70],[80]].map(([minutes,w],i)=>["H"+(i+1),"HSK 3.0 "+(i+1)+"급",{fresh:true,level:i+1,minutes,pass:w?180:120,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"독해",max:100,min:0},...(w?[{g:"write",name:"쓰기",max:100,min:0}]:[])]}])],
/* TOEIC (English): F is the full test (100 + 100 questions; each half scaled to 5–495 in steps of 5, an estimate of the
   official conversion). The others: one test per target score; LC and RC 100 points each, 120 of 200 (60%) to reach the level.
   The ids are the CEFR codes the English books and the level lock use (A1 = TOEIC 300 … C1 = TOEIC 900, C2 = TOEIC 990). */
 en:[["F","TOEIC 실전 모의시험",{full:true,minutes:120,step:5,groups:[{g:"listen",name:"Listening (LC)",max:495},{g:"read",name:"Reading (RC)",max:495}],grades:[300,450,600,750,900,950].map(s=>[s,s])}],
     ["A1","TOEIC 300",{minutes:40,pass:120,groups:[{g:"listen",name:"Listening (LC)",max:100,min:0},{g:"read",name:"Reading (RC)",max:100,min:0}]}],
     ["A2","TOEIC 450",{minutes:45,pass:120,groups:[{g:"listen",name:"Listening (LC)",max:100,min:0},{g:"read",name:"Reading (RC)",max:100,min:0}]}],
     ["B1","TOEIC 600",{minutes:50,pass:120,groups:[{g:"listen",name:"Listening (LC)",max:100,min:0},{g:"read",name:"Reading (RC)",max:100,min:0}]}],
     ["B2","TOEIC 750",{minutes:55,pass:120,groups:[{g:"listen",name:"Listening (LC)",max:100,min:0},{g:"read",name:"Reading (RC)",max:100,min:0}]}],
     ["C1","TOEIC 900",{minutes:60,pass:120,groups:[{g:"listen",name:"Listening (LC)",max:100,min:0},{g:"read",name:"Reading (RC)",max:100,min:0}]}],
     ["C2","TOEIC 990",{minutes:60,pass:120,groups:[{g:"listen",name:"Listening (LC)",max:100,min:0},{g:"read",name:"Reading (RC)",max:100,min:0}]}]],
 ko:[["I","TOPIK I",{full:true,minutes:100,groups:[{g:"listen",name:"듣기",max:100},{g:"read",name:"읽기",max:100}],grades:[[1,80],[2,140]]}],
     ["II","TOPIK II",{full:true,minutes:130,scale:1.5,groups:[{g:"listen",name:"듣기",max:100},{g:"read",name:"읽기",max:100}],grades:[[3,120],[4,150],[5,190],[6,230]]}],
     /* One-grade practice tests (not a real TOPIK form): L<grade>, listening and reading, 120 of 200 to pass. */
     ...[30,35,40,45,50,55].map((minutes,i)=>["L"+(i+1),"한국어 "+(i+1)+"급",{grade:i+1,minutes,pass:120,groups:[{g:"listen",name:"듣기",max:100,min:0},{g:"read",name:"읽기",max:100,min:0}]}])]
};
/* A test shows up once it has rounds. */
const shown=lang=>(TESTS[lang]||[]).filter(([id])=>rounds(lang,id));
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},VOICE={ja:"ja-JP",ko:"ko-KR",en:"en-US",zh:"zh-CN"};
const testOf=(lang,id)=>{const t=(TESTS[lang]||[]).find(x=>x[0]===id);return t?{id:t[0],name:t[1],...t[2]}:null;};
const rounds=(lang,id)=>(globalThis.PolyglotLTIndex||{})[lang+"/"+id]||0;
const data=(lang,id)=>(globalThis.PolyglotLTData||{})[lang+"/"+id];
const results=(lang,id,st)=>((st||state).lt||{})[lang+"/"+id]||[];
const runs=()=>state.ltRun||(state.ltRun={});
const has=lang=>(TESTS[lang]||[]).some(t=>rounds(lang,t[0]));
let loading={},timer=null;
/* TOPIK explanations follow the chosen explanation language (English, Japanese or Chinese) like the TOPIK books. */
const gl=()=>globalThis.PolyglotBook?.glossLang?.()||"en";
const explainOf=(lang,x)=>lang==="ko"?(x["explain_"+gl()]||x.explain||""):(x.explain||"");
const S=x=>'<span>'+esc(x)+'</span>',T=x=>globalThis.PolyglotI18n?PolyglotI18n.tr(x):x;
const H=(title,sub)=>'<header class="page-head"><div><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div></header>';

function ensure(lang,id){
 const k=lang+"/"+id;if(data(lang,id)||loading[k])return;loading[k]=1;
 const s=document.createElement("script");s.src="lt-"+lang+"-"+id+".js?v="+rounds(lang,id);
 s.onload=()=>{if(location.hash.startsWith("#lt/"))render(false);};s.onerror=()=>{delete loading[k];};document.head.append(s);
}
/* The round to give next: one in progress, else one never taken, else the one taken longest ago. */
function nextRound(lang,id){
 const n=rounds(lang,id),res=results(lang,id);
 for(let i=1;i<=n;i++)if(runs()[lang+"/"+id+"/"+i])return i;
 for(let i=1;i<=n;i++)if(!res.some(r=>r.n===i))return i;
 let best=1,when=Infinity;for(let i=1;i<=n;i++){const t=Math.max(...res.filter(r=>r.n===i).map(r=>r.t||0));if(t<when){when=t;best=i;}}
 return best;
}
const fmt=r=>r?r.total+" / "+r.max:"-";
function verdict(t,r){
 if(!r)return "";
 if(t.step)return r.grade?'<b class="lt-pass">TOEIC '+r.grade+' 수준</b>':'<b class="lt-fail">300점 미만</b>';
 if(t.grades){const g=r.grade;return g?'<b class="lt-pass">'+g+'급</b>':'<b class="lt-fail">급 미달</b>';}
 return r.pass?'<b class="lt-pass">합격</b>':'<b class="lt-fail">불합격</b>';
}
/* The learner's level table for one language. */
/* taken: only the tests that were taken. */
function table(lang,st,link=true,taken=false){
 if(!has(lang))return "";
 const rows=shown(lang).filter(([id])=>!taken||results(lang,id,st).length).map(([id])=>{
  const t=testOf(lang,id),res=results(lang,id,st),last=res[res.length-1],best=res.slice().sort((a,b)=>b.total-a.total)[0];
  return '<tr><th scope="row">'+(link?'<a href="#lt/'+lang+'/'+id+'">'+esc(t.name)+'</a>':esc(t.name))+'</th><td>'+res.length+'회</td><td>'+fmt(last)+'</td><td>'+fmt(best)+'</td><td>'+(t.grades?verdict(t,best):(res.some(r=>r.pass)?'<b class="lt-pass">합격</b>':res.length?'<b class="lt-fail">불합격</b>':'-'))+'</td></tr>';
 }).join("");
 return '<div class="lt-table-wrap"><table class="lt-table"><thead><tr><th>레벨</th><th>응시</th><th>최근 점수</th><th>최고 점수</th><th>판정</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="lt-est">'+estimate(lang,st)+'</p>';
}
function estimate(lang,st){
 const list=TESTS[lang]||[];
 if(lang==="ko"){let g=0;for(const [id] of list)for(const r of results(lang,id,st))g=Math.max(g,r.grade||(r.pass&&testOf(lang,id).grade)||0);return S(g?"추정 레벨: TOPIK "+g+"급":"추정 레벨: 아직 판정 전");}
 if(lang==="zh"){let g=0;for(const [id] of list)if(results(lang,id,st).some(r=>r.pass))g=Math.max(g,Number(id.slice(-1)));return S(g?"추정 레벨: HSK "+g+"급 합격 수준":"추정 레벨: 아직 판정 전");}
 let lv="";for(const [id,name,t] of list)if(!t.full&&(results(lang,id,st).some(r=>r.pass)||(lang==="en"&&results(lang,"F",st).some(r=>"TOEIC "+r.grade===name||r.grade>Number(name.slice(6))))))lv=name;
 return S(lv?"추정 레벨: "+lv+" 합격 수준":"추정 레벨: 아직 판정 전");
}
function section(lang){
 if(!has(lang))return "";
 /* Folded on the language home: one line with the estimated level; the table opens on demand. */
 return '<details class="panel lt-panel lt-fold"><summary><span class="lt-sum-title">'+ic("target",18)+'<b>내 레벨</b></span><span class="lt-sum-est">'+estimate(lang)+'</span><span class="lt-sum-more">표 보기</span></summary>'+table(lang)+'<p><a class="text-link" href="#lt/'+lang+'">레벨 테스트 보기'+ic("arrow",15)+'</a></p></details>';
}

/* ---------- pages ---------- */
/* Languages with both the whole real exam and tests of one level: title and note of each list. */
const SPLIT={
 ko:["TOPIK 모의시험","실제 TOPIK과 같은 문항 수로 풀고, 점수에 따라 급을 판정합니다.","급별 시험","한 급수의 문제만 모은 연습 시험입니다. 실제 TOPIK에는 없는 형식입니다."],
 en:["TOEIC 실전 모의시험","실제 TOEIC과 같은 200문항을 120분 동안 풀고, 점수로 수준을 판정합니다.","목표 점수별 시험","목표 점수 하나에 맞춘 짧은 시험입니다. 60% 이상 맞히면 합격입니다."],
 zh:["HSK 3.0 (지금 시험)","2026년 12월 13일 정기시험부터 쓰는 새 형식입니다. 4~6급의 작문은 쓰기 연습에 있습니다. 합격 기준 60%는 연습용입니다.","이전 형식 (HSK 2.0)","2026년 11월까지 쓰던 형식입니다. 문제를 더 풀고 싶을 때 이용하세요."]
};
function home(lang){
 const row=([id])=>{const t=testOf(lang,id),n=rounds(lang,id),res=results(lang,id),inRun=runs()[lang+"/"+id+"/"+nextRound(lang,id)];
  return '<a class="lv-row" href="#lt/'+lang+'/'+id+'"><span class="lv-row-icon">'+ic("clock",18)+'</span><span class="grow"><b>'+esc(t.name)+'</b><small><span>'+t.minutes+'분</span> · <span>'+n+'회분</span>'+(res.length?' · <span>응시 '+res.length+'회</span>':'')+'</small></span>'+(inRun?'<em>이어 풀기</em>':'')+ic("chev",15)+'</a>';};
 const all=shown(lang),full=all.filter(([,,t])=>t.full||t.fresh),single=all.filter(([,,t])=>!t.full&&!t.fresh),[ft,fn,st,sn]=SPLIT[lang]||[],box=(title,note,l)=>'<section class="panel lt-panel"><h2>'+title+'</h2>'+(note?'<p class="muted lt-note">'+note+'</p>':'')+'<div class="lv-list">'+l.map(row).join("")+'</div>';
 const again='<p class="muted lt-note">같은 레벨을 다시 보면 아직 풀지 않은 회차가 나옵니다. 정답과 해설은 제출한 뒤 결과 화면에서만 볼 수 있습니다.</p></section>';
 return H(S(LMETA[lang].name)+" "+S("레벨 테스트"),S("실제 시험과 같은 영역·문항 수·제한 시간으로 지금 내 레벨을 확인합니다."))+
  (full.length&&single.length?box(ft,fn,full)+'</section>'+box(st,sn,single):box("레벨 테스트","",all))+again+(globalThis.PolyglotPlace?.entry(lang)||"")+(globalThis.PolyglotBank?.entry(lang)||"")+
  '<section class="panel lt-panel"><h2>'+ic("target",18)+'내 레벨</h2>'+(table(lang)||'<p class="muted">아직 준비된 레벨 테스트가 없습니다.</p>')+'</section>';
}
function rules(t){
 if(t.step)return S("듣기와 독해를 각각 495점 만점으로 환산한 어림 점수입니다. 실제 시험의 환산표와는 조금 다를 수 있습니다.");
 if(t.grades)return (t.scale?S("쓰기를 제외한 듣기·읽기 점수를 300점 만점으로 환산")+" · ":"")+t.grades.map(([g,s])=>S(g+"급 "+s+"점 이상")).join(" · ");
 if(t.groups.every(g=>!g.min))return S("합격 기준")+": "+S("총점 "+t.groups.reduce((n,g)=>n+g.max,0)+"점 중 "+t.pass+"점 이상");
 return S("합격 기준")+": "+S("총점 "+t.groups.reduce((n,g)=>n+g.max,0)+"점 중 "+t.pass+"점 이상")+" · "+S("영역별 기준점 이상")+" ("+t.groups.map(g=>S(g.name)+" "+S(g.min+"점")).join(" · ")+")";
}
function start(lang,id){
 const t=testOf(lang,id),n=nextRound(lang,id),inRun=runs()[lang+"/"+id+"/"+n],res=results(lang,id);
 return H(S(t.name)+" "+S("레벨 테스트"),S("제한 시간 "+t.minutes+"분"))+
  '<section class="panel lt-panel"><p class="lt-est">'+rules(t)+'</p><p>'+S(inRun?"풀던 제"+n+"회를 이어서 풉니다. 남은 시간도 이어집니다.":"이번에 볼 회차는 제"+n+"회입니다.")+'</p>'+
  '<ul class="lt-list"><li>시작하면 타이머가 돌아가고, 시간이 끝나면 자동으로 제출됩니다.</li><li>고른 답은 바로 저장되어 창을 닫아도 이어서 풀 수 있습니다.</li><li>듣기 문제는 재생 버튼을 눌러 들은 뒤 답을 고르세요.</li></ul>'+PolyglotVoice.note(lang)+
  '<a class="btn primary" href="#lt/'+lang+'/'+id+'/'+n+'" data-lt-begin="'+lang+'/'+id+'/'+n+'">'+S(inRun?"이어서 풀기":"시험 시작")+ic("arrow",15)+'</a></section>'+
  (res.length?'<section class="panel lt-panel"><h2>응시 기록</h2><ul class="lt-hist">'+res.slice().reverse().map(r=>'<li><a href="#lt/'+lang+'/'+id+'/r'+r.n+'"><span>'+esc(r.d)+'</span><span>제'+r.n+'회</span><span>'+r.total+' / '+r.max+'</span>'+verdict(t,r)+'</a></li>').join("")+'</ul></section>':'');
}
let begun="";document.addEventListener("click",e=>{const b=e.target.closest("[data-lt-begin]");if(!b)return;begun=b.dataset.ltBegin;if(location.hash===b.getAttribute("href")){e.preventDefault();render();}},true);
const left=(t,run)=>Math.max(0,Math.round(t.minutes*60-(Date.now()-run.start)/1000));
/* Korean tests cannot be translated (translate="no" on questions, options, scripts and passages);
   only the explanations on the result page (the answer sheet) stay translatable. */
/* The question, with its picture when it asks about one (pic.js). */
const QT=(lang,x,html)=>globalThis.PolyglotPic?PolyglotPic.asked(lang,x,html):html(x.q);
const NT=lang=>lang==="ko"?' translate="no"':"";
function question(lang,key,x,si,qi,no,run,review){
 const k=si+"-"+qi,picked=run?.a?.[k],why=review&&picked!=null&&picked!==x.answer?globalThis.PolyglotWhy?.about("lt/"+lang+"/"+key,x,explainOf(lang,x),picked):null;
 const listen=x.script?'<div class="lt-listen"><button type="button" class="btn" data-lt-say="'+si+'-'+qi+'">'+ic("volume",15)+'듣기</button>'+(review?'<div class="lt-script" lang="'+ATTR[lang]+'"'+NT(lang)+'>'+x.script.map(l=>'<p><b>'+esc(l.s||"")+'</b> '+esc(l.t)+'</p>').join("")+(x.k?'<p class="muted" lang="ko">'+esc(x.k)+'</p>':'')+'</div>':'')+'</div>':'';
 return '<li class="bk-q'+(review?(picked===x.answer?" good":" bad"):"")+'" value="'+no+'"'+(review?' id="lt-q-'+no+'"':'')+' data-no-furi>'+listen+''+QT(lang,x,t=>'<p class="bk-qtext" lang="'+ATTR[lang]+'"'+NT(lang)+'>'+esc(t)+'</p>')+'<div class="bk-options'+(globalThis.PolyglotPic?.box(lang,x)||"")+'"'+NT(lang)+'>'+
  x.options.map((o,j)=>'<button type="button" class="bk-opt'+(review?(j===x.answer?" right":j===picked?" wrong":""):j===picked?" chosen":"")+'"'+(review?" disabled":' data-lt-pick="'+k+'" data-lt-opt="'+j+'"')+' aria-pressed="'+(j===picked)+'"><span class="bk-n">'+(j+1)+'</span>'+(globalThis.PolyglotPic?.option(lang,x,o)||"")+'<span lang="'+ATTR[lang]+'">'+esc(o)+'</span></button>').join("")+'</div>'+
  (review?'<p class="bk-explain"><b>'+(picked===x.answer?"정답입니다.":"정답은 "+(x.answer+1)+"번입니다.")+'</b> <span'+(lang==="ko"?' lang="'+gl()+'"':'')+'>'+esc(why?why.main:explainOf(lang,x))+'</span>'+(why?PolyglotWhy.box(x.options[picked],picked,why,lang==="ko"?' lang="'+gl()+'"':''):'')+'</p>'+(globalThis.PolyglotReport?.button({...x,explain:explainOf(lang,x)},picked)||''):'')+'</li>';
}
function sheet(lang,id,n,exam,run,review){
 let no=0;
 return exam.sections.map((s,si)=>'<section class="panel bk-sec lt-sec"><div class="bk-sec-head"><h2>'+(si+1)+'. '+esc(s.name)+'</h2><span class="bk-score">'+s.exercises.length+'문제</span></div>'+
  '<ol class="bk-qs">'+withPassages(s,(s.passages||[]).map((p,pi)=>'<div class="bk-passage lt-passage"><p class="bk-ref">'+ic("book",13)+'지문 '+(pi+1)+'</p><p lang="'+ATTR[lang]+'" class="lt-text"'+NT(lang)+'>'+esc(p.text)+'</p>'+(review&&p.k?'<p class="muted">'+esc(p.k)+'</p>':'')+'</div>'),(x,qi)=>question(lang,id,x,si,qi,++no,run,review))+'</ol></section>').join("");
}
/* A reading passage sits right above the first question that refers to it (unused passages go first). */
function withPassages(s,boxes,row){
 const used=new Set(s.exercises.map(x=>x.passage).filter(v=>v!=null)),shown=new Set();
 let out=boxes.filter((_,i)=>!used.has(i)).join("");
 s.exercises.forEach((x,i)=>{if(x.passage!=null&&boxes[x.passage]&&!shown.has(x.passage)){shown.add(x.passage);out+=boxes[x.passage];}out+=row(x,i);});
 return out;
}
function exam(lang,id,n){
 const t=testOf(lang,id),ex=data(lang,id)?.[n-1];if(!ex)return H(S(t.name),S("레벨 테스트를 불러오는 중입니다…"));
 const key=lang+"/"+id+"/"+n;let run=runs()[key];
 if(!run){run=runs()[key]={start:Date.now(),a:{}};begun="";persist();}
 const total=ex.sections.reduce((a,s)=>a+s.exercises.length,0),done=Object.keys(run.a).length;
 return H(S(t.name)+" "+S("레벨 테스트")+" · "+S("제"+n+"회"),S("제한 시간 "+t.minutes+"분")+" · "+S(total+"문제"))+
  '<div class="lt-bar"><span class="lt-time"><span>남은 시간</span> <b data-lt-timer="'+key+'"></b></span><button type="button" class="lt-count" data-exam-nos aria-label="문제 번호판" title="문제 번호판">'+ic("grid",15)+'<span><b class="lt-done">'+done+'</b> / '+total+'</span></button><button type="button" class="btn primary" data-lt-submit="'+key+'">제출하기</button></div>'+
  sheet(lang,id,n,ex,run,false)+
  '<div class="lt-end"><button type="button" class="btn primary" data-lt-submit="'+key+'">제출하고 채점하기</button></div>';
}
/* Wrong and skipped question numbers, each a link to its explanation below. */
function wrongList(ex,a){
 let no=0;const wrong=[],skipped=[];
 ex.sections.forEach((s,si)=>s.exercises.forEach((x,qi)=>{no++;const p=a[si+"-"+qi];if(p==null)skipped.push(no);else if(p!==x.answer)wrong.push(no);}));
 const links=l=>l.map(q=>'<a href="#lt-q-'+q+'" data-bk-jump="lt-q-'+q+'">'+q+'</a>').join("");
 return '<section class="panel bk-sec bk-summary">'+(wrong.length?'<p class="bk-sum-row"><span class="bk-sum-label bad">틀린 문제 '+wrong.length+'</span><span class="bk-sum-links">'+links(wrong)+'</span></p>':'')+
  (skipped.length?'<p class="bk-sum-row"><span class="bk-sum-label skp">풀지 않은 문제 '+skipped.length+'</span><span class="bk-sum-links">'+links(skipped)+'</span></p>':'')+
  (!wrong.length&&!skipped.length?'<p class="bk-sum-row"><b>모두 맞혔습니다.</b></p>':'<p class="bk-note">번호를 누르면 그 문제의 해설로 이동합니다.</p>')+'</section>';
}
function result(lang,id,n){
 const t=testOf(lang,id),res=results(lang,id).filter(r=>r.n===n),r=res[res.length-1];
 if(!r)return start(lang,id);
 const ex=data(lang,id)?.[n-1];
 /* The verdict and the score first; the parts below them, with the least each needs where the exam has one. */
 const min=!t.grades&&t.groups.some(g=>g.min),gap=!t.step&&!t.grades&&!r.pass&&t.pass>r.total?t.pass-r.total:0,miss=Object.keys(state.cards).some(k=>k.startsWith("q:lt/"+lang+"/"+id+"/"+n+"#"));
 /* Passed: the textbook of the next level, once it is open, is the way on. */
 const B=globalThis.PolyglotBook,all=B?.levels(lang)||[],at=all.indexOf(lang==="ko"?"TOPIK"+String(id).slice(1):id),up=r.pass&&!t.grades&&!t.step&&at>=0&&B.available(lang).includes(all[at+1])&&(viewer?.role!=="member"||!globalThis.PolyglotLock||PolyglotLock.open(lang)>at)?all[at+1]:"";
 const groups='<div class="lt-verd">'+verdict(t,r)+'<strong>'+r.total+'<small> / '+r.max+'</small></strong>'+(gap?'<span>'+S("합격까지 "+gap+"점")+'</span>':'')+'</div>'+
  (r.groups.length>1?'<div class="lt-table-wrap"><table class="lt-table"><thead><tr><th>영역</th><th>점수</th>'+(min?'<th>기준점</th>':'')+'</tr></thead><tbody>'+
  r.groups.map(g=>'<tr><th scope="row">'+esc(g.name)+'</th><td>'+g.s+' / '+g.max+'</td>'+(min?'<td>'+(g.min||0)+(g.s<g.min?' <b class="lt-fail">과락</b>':'')+'</td>':'')+'</tr>').join("")+'</tbody></table></div>':'');
 return H(S(t.name)+" "+S("제"+n+"회 결과"),S(r.d)+" "+S("응시"))+
  '<section class="panel lt-panel lt-result">'+groups+'<p class="lt-est">'+rules(t)+'</p><p class="lt-est">'+estimate(lang)+'</p>'+(ex&&r.a?globalThis.PolyglotBank?.weak(lang,t.full?"":lang==="ko"?"TOPIK"+t.grade:id,ex.sections,(si,qi)=>r.a[si+"-"+qi])||"":"")+'<div class="lt-actions"><a class="btn" href="#lt/'+lang+'">내 레벨 보기</a>'+(up?'':'<a class="btn'+(miss?"":" primary")+'" href="#lt/'+lang+'/'+id+'">다시 응시하기</a>')+(miss?'<button type="button" class="btn'+(up?"":" primary")+'" data-test-review="lt/'+lang+'/'+id+'/'+n+'">틀린 문제 복습하기</button>':'')+(up?'<a class="btn primary" href="#book/'+lang+'/'+up+'"><span>다음 교재</span><span>'+esc(B.label(lang,up))+'</span>'+ic("arrow",15)+'</a>':'')+'</div></section>'+
  (ex&&r.a?wrongList(ex,r.a)+'<h2 class="lt-review-head">정답과 해설</h2>'+sheet(lang,id,n,ex,{a:r.a},true):ex?'':'<p class="muted">문제를 불러오는 중입니다…</p>');
}
function page(lang,id,n){
 if(!TESTS[lang])return H(S("레벨 테스트"),S("이 언어의 레벨 테스트는 준비 중입니다."));
 if(!id)return home(lang);
 const t=testOf(lang,id);if(!t||!rounds(lang,id))return home(lang);
 if(n==null||n==="")return start(lang,id);
 const review=/^r\d+$/.test(n),num=Number(review?n.slice(1):n);
 if(!(num>=1&&num<=rounds(lang,id)))return start(lang,id);
 if(!data(lang,id))ensure(lang,id);
 if(review)return result(lang,id,num);
 /* However one gets here (a plan, a link, going back), the clock runs only from the button of the start page. */
 if(!runs()[lang+"/"+id+"/"+num]&&(nextRound(lang,id)!==num||begun!==lang+"/"+id+"/"+num))return start(lang,id);
 return exam(lang,id,num);
}

/* The questions answered wrong: [number, question, its passage]. */
function missed(ex,a){let no=0;const list=[];ex.sections.forEach((s,si)=>s.exercises.forEach((x,qi)=>{no++;const p=a[si+"-"+qi];if(p!=null&&p!==x.answer)list.push([no,x,s.passages?.[x.passage]?.text,p]);}));return list;}
/* Tests taken before missed questions became review cards: turned into cards once per learner, after sign-in, newest test
   first and ten cards a day. Tests that already have cards are left alone. A file that does not load is tried at the next sign-in. */
async function fillCards(){
 const W=globalThis.PolyglotWrong;if(!viewer||!W||state.settings.ltCards)return;
 const todo=[];for(const [k,list] of Object.entries(state.lt||{})){const [lang,id]=k.split("/"),by={};list.forEach(r=>{if(r.a)by[r.n]=r;});
  for(const r of Object.values(by))if(testOf(lang,id)&&!Object.keys(state.cards).some(c=>c.startsWith("q:lt/"+k+"/"+r.n+"#")))todo.push({lang,id,r});}
 todo.sort((a,b)=>(b.r.t||0)-(a.r.t||0));let made=0;
 for(const {lang,id,r} of todo){if(made>=W.room())break;
  if(!data(lang,id))await new Promise(ok=>{ensure(lang,id);const end=Date.now()+20000,w=setInterval(()=>{if(data(lang,id)||Date.now()>end){clearInterval(w);ok();}},150);});
  const ex=data(lang,id)?.[r.n-1];if(!ex){if(!data(lang,id))return;continue;}
  made+=W.addTest(lang,"lt/"+lang+"/"+id+"/r"+r.n,missed(ex,r.a).slice(0,W.room()),made);}
 state.settings.ltCards=1;persist();if(made&&/^#review/.test(location.hash))render(false);
}

/* ---------- scoring ---------- */
function submit(key){
 const [lang,id,ns]=key.split("/"),n=Number(ns),t=testOf(lang,id),ex=data(lang,id)?.[n-1],run=runs()[key];if(!t||!ex||!run)return;
 const tally={};
 ex.sections.forEach((s,si)=>s.exercises.forEach((x,qi)=>{const g=tally[s.group]||(tally[s.group]={c:0,n:0});g.n++;if(run.a[si+"-"+qi]===x.answer)g.c++;}));
 const groups=t.groups.map(g=>{const c=tally[g.g]||{c:0,n:0};return {name:g.name,s:!c.n?0:t.step?Math.max(t.step,Math.round(c.c/c.n*g.max/t.step)*t.step):Math.round(c.c/c.n*g.max),max:g.max,min:g.min};});
 let total=groups.reduce((a,g)=>a+g.s,0),max=groups.reduce((a,g)=>a+g.max,0);
 if(t.scale){total=Math.round(total*t.scale);max=Math.round(max*t.scale);}
 const rec={n,d:todayKey(),t:Date.now(),from:run.start,total,max,groups,a:run.a};
 if(t.grades){rec.grade=0;for(const [g,s] of t.grades)if(total>=s)rec.grade=g;rec.pass=rec.grade>0;}
 else rec.pass=total>=t.pass&&groups.every(g=>g.s>=g.min);
 const all=state.lt||(state.lt={}),had=all[lang+"/"+id]||[];all[lang+"/"+id]=PolyglotSync.results(had,[rec]);
 globalThis.PolyglotWrong?.addTest(lang,"lt/"+lang+"/"+id+"/r"+n,missed(ex,run.a));
 ex.sections.forEach((s,si)=>s.exercises.forEach((x,qi)=>{const p=run.a[si+"-"+qi];if(p!=null)globalThis.PolyglotBank?.note(lang,t.full?"":lang==="ko"?"TOPIK"+t.grade:id,x,s.name,p===x.answer);}));
 delete runs()[key];activity();persist();stopSpeech();
 location.hash="#lt/"+lang+"/"+id+"/r"+n;
}
/* lines: strings, or {s, t} lines of a script (each speaker gets a voice). */
function say(lang,lines){PolyglotVoice.play(lang,lines);}
function tick(){
 const el=document.querySelector("[data-lt-timer]");if(!el){clearInterval(timer);timer=null;return;}
 const key=el.dataset.ltTimer,[lang,id]=key.split("/"),run=runs()[key],t=testOf(lang,id);if(!t)return;
 /* Handed in on another device: this one shows what came of it. */
 if(!run){if(!document.querySelector("dialog[open]")){clearInterval(timer);timer=null;const n=key.split("/")[2];stopSpeech();if(results(lang,id).some(r=>r.n===Number(n)))location.hash="#lt/"+lang+"/"+id+"/r"+n;else render(false);}return;}
 const s=left(t,run);el.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
 if(s<=0){clearInterval(timer);timer=null;toast(T("시간이 끝나 자동으로 제출했습니다."));submit(key);}
}
function mount(){if(document.querySelector("[data-lt-timer]")){tick();if(!timer)timer=setInterval(tick,1000);}}
document.addEventListener("click",e=>{
 const p=e.target.closest("[data-lt-pick]");
 if(p){const el=document.querySelector("[data-lt-timer]");if(!el)return;const run=runs()[el.dataset.ltTimer];if(!run)return;
  run.a[p.dataset.ltPick]=Number(p.dataset.ltOpt);persist();
  p.closest(".bk-options").querySelectorAll(".bk-opt").forEach(b=>{const on=b===p;b.classList.toggle("chosen",on);b.setAttribute("aria-pressed",on);});
  const c=document.querySelector(".lt-done");if(c)c.textContent=Object.keys(run.a).length;return;}
 const s=e.target.closest("[data-lt-say]");
 if(s){const [lang,id,n]=(location.hash.slice(4)).split("/"),num=Number(String(n).replace("r","")),ex=data(lang,id)?.[num-1];const [si,qi]=s.dataset.ltSay.split("-").map(Number);
  const x=ex?.sections[si]?.exercises[qi];if(x?.script){const q=/[가-힣]/.test(x.q)&&lang!=="ko"?[]:[x.q];say(lang,[...q,...x.script,...q]);}return;}
 const sub=e.target.closest("[data-lt-submit]");
 if(sub){const key=sub.dataset.ltSubmit,[lang,id,n]=key.split("/"),ex=data(lang,id)?.[Number(n)-1],run=runs()[key];if(!ex||!run)return;
  askSubmit(()=>submit(key));}
});
globalThis.PolyglotLT={say,fillCards,page,mount,section,table,has,results,tests:l=>(TESTS[l]||[]).filter(t=>rounds(l,t[0])).map(t=>({id:t[0],name:t[1],grade:t[2].grade}))};
})();
