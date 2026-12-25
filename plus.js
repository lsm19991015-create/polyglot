"use strict";
/* Practice with content of its own, one file per kind and language in plus/ (loaded when opened):
     #write/<lang>[/<level>[/<id>]]   writing tasks of the exams: a draft with a counter, checks, and a model answer
     #read/<lang>[/<level>[/<id>]]    short texts by level with questions
     #oral/<lang>[/<set>[/<no>]]      speaking exams: question, preparation time, recording, model answer
     #life/ko[/<id>]                  Korean for living and working in Korea (EPS-TOPIK, social integration programme)
     #photo/en[/<no>]                 TOEIC Part 1 with real photographs (photos.js)
     #story/<lang>[/<series>[/<no>]]  stories in ten episodes with the same characters
     #kanji, #sound, #idiom           kanji.js and drill.js
   State: state.plus["<kind>/<lang>/<id>"] = {s: percent or 1, d: day}, and for writing {t: draft, c: "101" checks}. */
(()=>{
const KINDS={comic:["네 컷 만화","그림으로 상황을 보고 말풍선의 말을 익힙니다.","image"],hear:["그림 듣기","문장을 듣고 알맞은 그림을 고릅니다.","image"],write:["쓰기 연습","시험의 쓰기 문제를 직접 써 보고 모범 답안과 비교합니다.","pen"],read:["짧은 글 읽기","급수에 맞는 짧은 글을 읽고 확인 문제를 풉니다.","book"],oral:["말하기 시험","준비 시간과 답변 시간에 맞춰 녹음하고 모범 답안과 비교합니다.","mic"],life:["생활·취업 한국어","한국에서 살고 일할 때 필요한 대화와 단어입니다. EPS-TOPIK과 사회통합프로그램 준비에 맞췄습니다.","brief"],story:["이어지는 이야기","같은 인물이 나오는 열 편짜리 이야기를 한 편씩 읽고 듣습니다.","textbook"],kanji:["한자 익히기","급수별 한자의 뜻과 음, 읽기, 획순을 익히고 화면에 써 봅니다.","pen"],sound:["발음 구별","헷갈리는 두 소리를 듣고 구별합니다.","headphones"],idiom:["관용구와 속담","뜻과 유래, 쓰는 상황을 익히고 퀴즈로 확인합니다.","chat"],real:["실전 자료","메뉴판, 안내문, 문자, 계약서처럼 실제로 만나는 글을 읽고 문제를 풉니다.","brief"],msg:["상황별 메시지","같은 일을 친구, 윗사람, 고객에게 각각 어떻게 쓰는지 비교합니다.","chat"],branch:["선택형 대화","내가 고른 말에 따라 상대의 반응과 결말이 달라집니다.","chat"],job:["직무 표현","일터마다 꼭 필요한 단어와 대화입니다.","brief"],trap:["자주 틀리는 말","뜻이 다르거나 그대로 옮기면 어색한 표현을 바로잡습니다.","search"],near:["비슷한 단어","뜻이 겹치는 단어의 차이를 예문으로 비교합니다.","search"],onom:["소리·단위 말","소리와 모습을 흉내 내는 말과 물건을 세는 말입니다.","search"],note:["요약 노트","시험 직전에 볼 내용만 모았습니다. 인쇄해서 가져갈 수 있습니다.","list"],photo:["사진 묘사","실제 사진을 보고 가장 알맞은 설명을 듣고 고릅니다.","image"]};
const OF={write:["ja","ko","en","zh"],read:["ja","ko","en","zh"],oral:["ja","ko","en","zh"],life:["ko"],photo:["en"],story:["ja","ko","en","zh"],kanji:["ja","zh"],sound:["ja","ko","en","zh"],idiom:["ja","ko","en","zh"]};
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},S=t=>'<span>'+esc(t)+'</span>',B=()=>globalThis.PolyglotBook,V=()=>globalThis.PolyglotVoice;
const T=(lang,t,cls="")=>'<span lang="'+ATTR[lang]+'" translate="no"'+(cls?' class="'+cls+'"':'')+'>'+esc(t)+'</span>';
const T8=x=>globalThis.PolyglotI18n?.tr(x)??x;
const store=()=>state.plus||(state.plus={});
const MORE=["comic","hear","real","msg","branch","job","trap","near","onom","note"];
const has=(kind,lang)=>MORE.includes(kind)?!!globalThis.PolyglotMore?.has(kind,lang):!!OF[kind]?.includes(lang)&&(kind!=="photo"||!!globalThis.PolyglotPhotos)&&(kind!=="kanji"||!!globalThis.PolyglotKanji)&&(!["sound","idiom"].includes(kind)||!!globalThis.PolyglotDrill);
/* ---------- data ---------- */
const DATA={},busy={};
function data(kind,lang){
 const k=kind+"-"+lang;if(DATA[k])return DATA[k];
 if(!busy[k]){busy[k]=1;fetch("plus/"+k+".json").then(r=>{if(!r.ok)throw 0;return r.json();}).then(d=>{DATA[k]=d;}).catch(()=>{DATA[k]=null;toast(T8("자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."));}).finally(()=>{delete busy[k];if(DATA[k])render(false);});}
 return null;
}
const wait='<section class="panel"><p class="empty-small">자료를 불러오는 중입니다…</p></section>';
/* Korean is explained in the learner's own language, the others in Korean. */
const gl=(lang,v)=>typeof v==="string"?v:v?(v[B().glossLang()]||v.en||v.ko||""):"";
const glAttr=(lang,v)=>typeof v==="string"||!v?'':' lang="'+({zh:"zh-CN"}[B().glossLang()]||B().glossLang())+'"';
const G=(lang,v,tag="span",cls="")=>v?'<'+tag+glAttr(lang,v)+(cls?' class="'+cls+'"':'')+'>'+esc(gl(lang,v))+'</'+tag+'>':"";
/* ---------- levels ---------- */
const isOpen=(lang,l)=>!globalThis.PolyglotLock||PolyglotLock.free(lang,B().levels(lang).indexOf(l));
function levelOf(lang,all,l){
 if(all.includes(l))return l;const m=state.settings.toolLevel?.[lang];if(all.includes(m)&&isOpen(lang,m))return m;
 const c=state.bookLast?.[lang]?.l;if(all.includes(c)&&isOpen(lang,c))return c;return all.filter(x=>isOpen(lang,x)).at(-1)||all[0];
}
const tabs=(kind,lang,all,cur)=>'<div class="tabbar tl-tabs" role="navigation" aria-label="레벨">'+all.map(l=>'<a href="#'+kind+'/'+lang+'/'+l+'" class="'+(l===cur?"on":"")+'"'+(l===cur?' aria-current="page"':'')+'>'+(isOpen(lang,l)?"":PolyglotLock.icon)+esc(B().label(lang,l))+'</a>').join("")+'</div>';
const locked=lang=>'<section class="panel empty-panel"><h2>'+S("이 레벨은 아직 잠겨 있습니다")+'</h2><p>지금 레벨을 마치거나 레벨 테스트에 합격하면 열립니다.</p><a class="btn" href="#book/'+lang+'">교재 보기</a></section>';
const rec=(kind,lang,id)=>store()[kind+"/"+lang+"/"+id];
function keep(kind,lang,id,s,more={}){const k=kind+"/"+lang+"/"+id,o=store()[k]||{};store()[k]={...o,...more,s:Math.max(o.s||0,s),d:todayKey()};activity();}
/* b: the best score of the last day, for homework that only counts from the day it was given (homework.js). */
const today=(kind,lang,id,s)=>{const o=rec(kind,lang,id);return {b:o?.d===todayKey()?Math.max(o.b??0,s):s};};
/* A small picture for a row, a picture beside a text (pic.js). */
const pic=(f,k,o)=>globalThis.PolyglotPic?.slot(f,k,o)||"",mini=(f,k)=>pic(f,k,{cls:"pic-s"}),side=(f,k,alt,o)=>pic(f,k,{cls:"pic-r",alt,...o});
const row=(href,done,no,title,sub,side="",img="")=>'<a class="lesson-row" href="#'+href+'"><span class="row-num'+(done?" finished":"")+'">'+(done?ic("check",16):no)+'</span>'+img+'<span class="grow"><b>'+title+'</b><small>'+sub+'</small></span>'+side+ic("chev",16)+'</a>';
const picker=lang=>lang==="ko"&&B().glossPicker?B().glossPicker(""):"";
/* ---------- questions with choices ---------- */
const picked=new Map(),ans=k=>{if(!picked.has(k))picked.set(k,[]);return picked.get(k);};
/* q: [question, options, answer, explanation]; group is where the answers are kept. */
function quiz(lang,group,qs){
 const a=ans(group),end=qs.every((_,i)=>a[i]!=null),ok=qs.filter((q,i)=>a[i]===q[2]).length;
 return '<ol class="bk-qs">'+qs.map((q,i)=>{const done=a[i]!=null,x=done&&a[i]!==q[2]?{q:q[0],options:q[1],answer:q[2]}:null,w=x&&globalThis.PolyglotWhy?.about("p/"+lang,x,gl(lang,q[3]),a[i]);return '<li class="bk-q'+(done?(a[i]===q[2]?" good":" bad"):"")+'" value="'+(i+1)+'" data-no-furi><p class="bk-qtext" lang="'+ATTR[lang]+'" translate="no">'+esc(q[0])+'</p><div class="bk-options">'+
  q[1].map((o,j)=>'<button type="button" class="bk-opt'+(done&&j===q[2]?" right":"")+(done&&j===a[i]&&j!==q[2]?" wrong":"")+'" data-pl-pick="'+i+'" data-pl-opt="'+j+'"'+(done?" disabled":"")+'><span class="bk-n">'+(j+1)+'</span>'+T(lang,o)+'</button>').join("")+'</div>'+
  (done?'<p class="bk-explain"><b>'+(a[i]===q[2]?"정답입니다.":"정답은 "+(q[2]+1)+"번입니다.")+'</b> '+(w?'<span'+glAttr(lang,q[3])+'>'+esc(w.main)+'</span>'+PolyglotWhy.box(q[1][a[i]],a[i],w,lang==="ko"?' lang="'+({zh:"zh-CN"}[B().glossLang()]||B().glossLang())+'"':''):G(lang,q[3]))+'</p>'+(globalThis.PolyglotReport?.button({q:q[0],options:q[1],answer:q[2],explain:gl(lang,q[3])},a[i])||''):'')+'</li>';}).join("")+'</ol>'+
  (end?'<div class="bk-result"><b>'+qs.length+'문제 중 '+ok+'개를 맞혔습니다.</b><button type="button" class="btn" data-pl="again">다시 풀기</button></div>':'');
}
/* A title in the language being studied is not interface text. */
const titled=(lang,h)=>h.replace("<h1",'<h1 lang="'+ATTR[lang]+'" translate="no" data-no-furi');
/* ---------- reading ---------- */
function read(lang,level,id){
 const d=data("read",lang),h=(t,s)=>pageHead(t,s);if(!d)return h(LMETA[lang].name+" "+KINDS.read[0],"")+wait;
 const all=B().levels(lang).filter(l=>d[l]),lv=levelOf(lang,all,level),x=isOpen(lang,lv)&&d[lv].find((_,i)=>String(i+1)===id);
 if(!x)return h(LMETA[lang].name+" "+KINDS.read[0],KINDS.read[1])+tabs("read",lang,all,lv)+(isOpen(lang,lv)?'<section class="panel list-panel tl-units">'+d[lv].map((x,i)=>{const r=rec("read",lang,lv+"/"+(i+1));return row("read/"+lang+"/"+lv+"/"+(i+1),r,i+1,T(lang,x.t),(x.c?'<span class="tag">'+S("문화")+'</span> ':'')+(typeof x.tk==="string"?S(x.tk):G(lang,x.tk)),r?'<em class="tl-pct">'+r.s+'%</em>':'',mini("read-"+lang,lv+"/"+(i+1)));}).join("")+'</section>':locked(lang));
 return text(lang,"read/"+lang+"/"+lv+"/"+id,x,gl(lang,x.tk),d[lv][Number(id)]?["read/"+lang+"/"+lv+"/"+(Number(id)+1),"다음 글"]:null,side("read-"+lang,lv+"/"+id,gl(lang,x.tk)));
}
/* A text with its translation, words and questions; next: [route, name], shown once the questions are answered. */
function text(lang,key,x,sub,next,img=""){
 const a=ans(key),end=x.q.every((_,i)=>a[i]!=null);
 return '<div class="pl-page">'+titled(lang,pageHead(x.t,sub))+picker(lang)+'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+ic("book",18)+S("읽기")+'</h2><button type="button" class="round" data-pl-say="text" aria-label="지문 듣기" title="지문 듣기">'+ic("volume",15)+'</button></div>'+img+(globalThis.PolyglotTap?.tip()||"")+'<div class="bk-passage pl-text">'+x.x.split("\n").map(p=>'<p lang="'+ATTR[lang]+'" translate="no">'+esc(p)+'</p>').join("")+'</div>'+
  '<details class="bk-trans"><summary>해석 보기</summary>'+gl(lang,x.k).split("\n").map(p=>'<p'+glAttr(lang,x.k)+'>'+esc(p)+'</p>').join("")+'</details><details class="bk-trans"><summary>단어 보기</summary><ul class="pl-words">'+x.w.map(w=>'<li>'+T(lang,w[0],"pl-w")+(w[1]?'<small translate="no" lang="'+(lang==="zh"?"zh-Latn":ATTR[lang])+'">'+esc(w[1])+'</small>':'')+G(lang,w[2])+'</li>').join("")+'</ul></details></section>'+
  '<section class="panel bk-sec bk-quiz"><div class="bk-sec-head"><h2>'+ic("pen",18)+S("확인 문제")+'</h2></div>'+quiz(lang,key,x.q)+'</section>'+(next&&end?'<div class="group"><a class="btn primary" href="#'+next[0]+'">'+S(next[1])+ic("arrow",15)+'</a></div>':'')+'</div>';
}
/* ---------- stories ---------- */
function story(lang,id,no){
 const d=data("story",lang),title=LMETA[lang].name+" "+KINDS.story[0];if(!d)return pageHead(title,"")+wait;
 const s=d.find(x=>x.id===id),x=s?.eps[Number(no)-1],read=s=>s.eps.filter((_,i)=>rec("story",lang,s.id+"/"+(i+1))).length;
 if(!s)return pageHead(title,KINDS.story[1])+picker(lang)+'<section class="panel list-panel tl-units">'+d.map((s,i)=>{const n=read(s);return row("story/"+lang+"/"+s.id,n===s.eps.length,i+1,T(lang,s.t),'<span class="tag">'+esc(B().label(lang,s.l))+'</span> '+G(lang,s.n)+' '+S(n?n+"/"+s.eps.length+"화 읽음":"모두 "+s.eps.length+"화"),"",mini("story-"+lang,s.id+"/1"));}).join("")+'</section>';
 if(!x)return titled(lang,pageHead(s.t,""))+picker(lang)+'<p class="muted pl-note">'+G(lang,s.n)+'</p><section class="panel list-panel tl-units">'+s.eps.map((x,i)=>{const r=rec("story",lang,s.id+"/"+(i+1));return row("story/"+lang+"/"+s.id+"/"+(i+1),r,i+1,T(lang,x.t),G(lang,x.tk),r?'<em class="tl-pct">'+r.s+'%</em>':"",mini("story-"+lang,s.id+"/"+(i+1)));}).join("")+'</section>';
 return text(lang,"story/"+lang+"/"+s.id+"/"+no,x,gl(lang,x.tk),s.eps[Number(no)]?["story/"+lang+"/"+s.id+"/"+(Number(no)+1),"다음 화"]:null,side("story-"+lang,s.id+"/"+no,gl(lang,x.tk)));
}
/* ---------- writing ---------- */
const count=(lang,t)=>lang==="en"?(t.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length:[...t.replace(/\n/g,"")].length;
const unit=lang=>lang==="en"?"단어":"자";
const shown=new Set();let sheet=false;
/* -습니다 or -요 at the end of a sentence (다니다, 아니다 are not polite endings). */
const polite=t=>t.split(/[.!?\n]+/).some(x=>{x=x.trim();const c=x.at(-3);return /[아어해예에네지]요$|죠$/.test(x)||x.endsWith("니다")&&c&&(c.charCodeAt(0)-0xac00)%28===17;});
/* What can be checked without a teacher: length, words that must be used, and one style of ending in Korean. */
function checks(lang,x,t){
 const n=count(lang,t),out=[];if(x.min)out.push([n>=x.min&&n<=x.max,"분량 "+x.min+"~"+x.max+unit(lang)]);
 for(const w of x.req||[])out.push([new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/^(\w{4,})e?$/,"$1"),"i").test(t),w,1]);
 if(x.style==="plain")out.push([n>30&&!polite(t),"‘-다’로 끝나는 글말로 쓰기"]);
 return out;
}
const checkList=(lang,x,t)=>checks(lang,x,t).map(([ok,name,raw])=>'<li class="'+(ok?"ok":"")+'">'+ic(ok?"check":"pen",13)+(raw?S("낱말 쓰기")+' '+T(lang,name):S(name))+'</li>').join("");
/* Manuscript paper, twenty squares a line; Korean and Chinese essays are written on it. */
function paper(lang,t){const cells=[];for(const p of t.split("\n")){const c=[...(lang==="ko"||lang==="ja"?" ":"  ")+p];while(c.length%20)c.push("");cells.push(...c);}while(cells.length<100)cells.push("");return '<div class="pl-paper" lang="'+ATTR[lang]+'" translate="no" aria-label="원고지">'+cells.map(c=>'<i>'+esc(c.trim())+'</i>').join("")+'</div>';}
function write(lang,level,id){
 const d=data("write",lang),title=LMETA[lang].name+" "+KINDS.write[0];if(!d)return pageHead(title,"")+wait;
 const all=B().levels(lang).filter(l=>d.some(x=>x.l===l)),lv=levelOf(lang,all,level),list=d.filter(x=>x.l===lv),x=isOpen(lang,lv)&&list.find(x=>x.id===id);
 if(!x)return pageHead(title,KINDS.write[1])+tabs("write",lang,all,lv)+(isOpen(lang,lv)?'<section class="panel list-panel tl-units">'+list.map((x,i)=>{const r=rec("write",lang,x.id);return row("write/"+lang+"/"+lv+"/"+x.id,r?.s,i+1,S(x.t),S(x.type)+(x.min?' · '+S(x.min+"~"+x.max+unit(lang)):'')+(r?.t&&!r.s?' · '+S("쓰는 중"):''),globalThis.PolyglotFix?.tag(lang,x)||"");}).join("")+'</section>':locked(lang));
 const r=rec("write",lang,x.id)||{},t=r.t||"",key=lang+"/"+x.id,open=shown.has(key),blank=x.blank;
 const photo=x.photo&&globalThis.PolyglotPhotos?PolyglotPhotos.figure(x.photo):"";
 const field=blank?blank.map((b,i)=>'<label class="tl-field"><span class="micro">'+b+'</span><input type="text" data-pl-blank="'+i+'" lang="'+ATTR[lang]+'" autocomplete="off" spellcheck="false" value="'+attr(t.split("\n")[i]||"")+'"></label>').join(""):'<label class="tl-field"><span class="micro">내 글</span><textarea id="pl-draft" rows="'+(x.max>250||lang==="en"&&x.max>80?14:x.max>80?8:4)+'" lang="'+ATTR[lang]+'" spellcheck="false">'+esc(t)+'</textarea></label><div class="pl-count"><b id="pl-n">'+count(lang,t)+'</b> <span>'+unit(lang)+'</span>'+(x.paper?'<button type="button" class="btn" data-pl="paper" aria-pressed="'+sheet+'">'+S("원고지로 보기")+'</button>':'')+'</div><ul class="pl-checks" id="pl-checks">'+checkList(lang,x,t)+'</ul>'+(x.paper&&sheet?'<div id="pl-sheet">'+paper(lang,t)+'</div>':'');
 const self=(x.self||["과제에서 물은 내용을 모두 썼다","문장이 자연스럽게 이어진다","맞춤법과 문법을 다시 확인했다"]),c=r.c||"";
 return '<div class="pl-page">'+pageHead(x.t,x.type)+picker(lang)+'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+ic("list",18)+S("문제")+'</h2></div>'+photo+'<div class="bk-passage pl-text">'+x.p.split("\n").map(p=>'<p lang="'+ATTR[lang]+'" translate="no">'+esc(p)+'</p>').join("")+'</div>'+(x.data?'<table class="pl-table" lang="'+ATTR[lang]+'" translate="no">'+x.data.map((r,i)=>'<tr>'+r.map((v,j)=>(i&&j?'<td>':'<th>')+esc(v)+(i&&j?'</td>':'</th>')).join("")+'</tr>').join("")+'</table>':'')+(x.note?'<p class="muted pl-note">'+esc(x.note)+'</p>':'')+'</section>'+
  '<section class="panel bk-sec tl-card">'+field+'<div class="group"><button type="button" class="btn primary" data-pl="model">'+S(open?"모범 답안 숨기기":"다 썼어요. 모범 답안 보기")+'</button></div></section>'+(globalThis.PolyglotFix?.box(lang,lv,x,t)||"")+
  (open?'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+ic("check",18)+S("모범 답안")+'</h2><button type="button" class="round" data-pl-say="model" aria-label="듣기" title="듣기">'+ic("volume",15)+'</button></div><div class="bk-passage pl-text">'+x.m.split("\n").map(p=>'<p lang="'+ATTR[lang]+'" translate="no">'+esc(p)+'</p>').join("")+'</div>'+(x.k?'<details class="bk-trans"><summary>해석 보기</summary>'+gl(lang,x.k).split("\n").map(p=>'<p'+glAttr(lang,x.k)+'>'+esc(p)+'</p>').join("")+'</details>':'')+(x.why?'<p class="muted pl-note">'+esc(x.why)+'</p>':'')+
   (x.ex?'<h3>'+S("바로 쓸 수 있는 표현")+'</h3><ul class="pl-words">'+x.ex.map(e=>'<li>'+T(lang,e[0],"pl-w")+G(lang,e[1])+'</li>').join("")+'</ul>':'')+
   '<h3>'+S("스스로 점검하기")+'</h3><div class="pl-self">'+self.map((s,i)=>'<label><input type="checkbox" data-pl-self="'+i+'"'+(c[i]==="1"?" checked":"")+'><span>'+esc(s)+'</span></label>').join("")+'</div></section>':'')+'</div>';
}
let saveT=0;
function draft(lang,x,t){const k="write/"+lang+"/"+x.id,o=store()[k]||(store()[k]={});o.t=t.slice(0,4000);o.d=todayKey();clearTimeout(saveT);saveT=setTimeout(persist,900);}
/* ---------- speaking exams ---------- */
let mic=null,clip="",clock=null,phase="";/* phase: "" | prep | talk */
const has2=()=>navigator.mediaDevices?.getUserMedia&&globalThis.MediaRecorder;
function halt(drop){clearInterval(clock);clock=null;phase="";try{if(mic?.state==="recording"){if(drop)mic.onstop=()=>mic.stream.getTracks().forEach(t=>t.stop());mic.stop();}}catch{}mic=null;if(drop&&clip){URL.revokeObjectURL(clip);clip="";}}
function oral(lang,set,no){
 const d=data("oral",lang),title=LMETA[lang].name+" "+KINDS.oral[0];if(!d)return pageHead(title,"")+wait;
 const s=d.find(x=>x.id===set);
 if(!s)return pageHead(title,KINDS.oral[1])+[...new Set(d.map(s=>s.exam))].map(e=>'<h2 class="pl-h">'+S(e)+'</h2><section class="panel list-panel tl-units">'+d.filter(s=>s.exam===e).map((s,i)=>{const n=s.qs.filter((_,j)=>rec("oral",lang,s.id+"/"+(j+1))).length;return row("oral/"+lang+"/"+s.id,n===s.qs.length,i+1,S(s.t),S(s.qs.length+"문제")+(n?' · '+S("연습한 문제 "+n+"개"):''));}).join("")+'</section>').join("")+'<p class="muted tl-note">'+S("녹음한 소리는 이 기기에서만 재생되고 저장되거나 전송되지 않습니다.")+'</p>';
 const i=Math.min(Math.max(Number(no)||1,1),s.qs.length)-1,q=s.qs[i],id=s.id+"/"+(i+1),open=shown.has("oral/"+lang+"/"+id);
 const photo=q.photo&&globalThis.PolyglotPhotos?PolyglotPhotos.figure(q.photo):"";
 return '<div class="pl-page">'+pageHead(s.t,s.exam)+picker(lang)+(s.note?'<p class="muted pl-note">'+esc(s.note)+'</p>':'')+'<div class="tabbar pl-nos" role="navigation" aria-label="문제 번호">'+s.qs.map((_,j)=>'<a href="#oral/'+lang+'/'+s.id+'/'+(j+1)+'" class="'+(j===i?"on":"")+'"'+(j===i?' aria-current="page"':'')+'>'+(j+1)+'</a>').join("")+'</div>'+
  '<section class="panel bk-sec tl-card"><span class="tag">'+S(q.type)+'</span>'+photo+'<div class="bk-passage pl-text">'+q.p.split("\n").map(p=>'<p lang="'+ATTR[lang]+'" translate="no">'+esc(p)+'</p>').join("")+'</div>'+(q.k?'<details class="bk-trans"><summary>해석 보기</summary><p'+glAttr(lang,q.k)+'>'+esc(gl(lang,q.k))+'</p></details>':'')+
  '<div class="group"><button type="button" class="btn" data-pl-say="q">'+ic("volume",16)+S("문제 듣기")+'</button><button type="button" class="btn primary" data-pl="talk">'+S(phase==="prep"?"바로 말하기":phase==="talk"?"답변 마치기":clip?"다시 답하기":"답변 시작하기")+'</button></div>'+
  '<p class="pl-clock" id="pl-clock" role="timer">'+S("준비 "+q.prep+"초")+' · '+S("답변 "+q.sec+"초")+'</p>'+(clip?'<audio controls src="'+clip+'"></audio>':'')+(has2()?'':'<p class="muted">'+S("이 브라우저에서는 녹음할 수 없어 시간만 재어 드립니다.")+'</p>')+
  '<div class="group"><button type="button" class="btn" data-pl="omodel">'+S(open?"모범 답안 숨기기":"모범 답안 보기")+'</button></div></section>'+
  (open?'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+ic("check",18)+S("모범 답안")+'</h2><button type="button" class="round" data-pl-say="om" aria-label="듣기" title="듣기">'+ic("volume",15)+'</button></div><div class="bk-passage pl-text">'+q.m.split("\n").map(p=>'<p lang="'+ATTR[lang]+'" translate="no">'+esc(p)+'</p>').join("")+'</div>'+(q.mk?'<details class="bk-trans"><summary>해석 보기</summary><p'+glAttr(lang,q.mk)+'>'+esc(gl(lang,q.mk))+'</p></details>':'')+(q.ex?'<h3>'+S("바로 쓸 수 있는 표현")+'</h3><ul class="pl-words">'+q.ex.map(e=>'<li>'+T(lang,e[0],"pl-w")+G(lang,e[1])+'</li>').join("")+'</ul>':'')+(q.tip?'<p class="muted pl-note">'+esc(q.tip)+'</p>':'')+'</section>':'')+
  (i+1<s.qs.length?'<div class="group"><a class="btn" href="#oral/'+lang+'/'+s.id+'/'+(i+2)+'">'+S("다음 문제")+ic("arrow",15)+'</a></div>':'')+'</div>';
}
function count2(n,name,end){const at=Date.now()+n*1000,show=()=>{const l=Math.max(0,Math.ceil((at-Date.now())/1000)),e=document.querySelector("#pl-clock");if(e)e.innerHTML='<b>'+esc(T8(name))+' '+l+'</b>';if(l<=0){clearInterval(clock);clock=null;end();}};clearInterval(clock);clock=setInterval(show,250);show();}
async function talk(q,lang,id){
 if(phase==="talk"){finish(lang,id);return;}
 if(phase===""){stopSpeech();if(clip){URL.revokeObjectURL(clip);clip="";}phase="prep";render(false);count2(q.prep,"준비",()=>talk(q,lang,id));if(q.prep)return;}
 clearInterval(clock);clock=null;phase="talk";const at=location.hash;
 if(has2())try{const st=await navigator.mediaDevices.getUserMedia({audio:true});if(location.hash!==at||phase!=="talk"){st.getTracks().forEach(t=>t.stop());return;}const parts=[],m=new MediaRecorder(st);mic=m;m.ondataavailable=e=>parts.push(e.data);m.onstop=()=>{st.getTracks().forEach(t=>t.stop());clip=URL.createObjectURL(new Blob(parts,{type:m.mimeType}));render(false);};m.start();}
 catch{toast(T8("마이크를 쓸 수 없어 시간만 재어 드립니다."));}
 render(false);count2(q.sec,"말하는 중",()=>finish(lang,id));
}
function finish(lang,id){halt();keep("oral",lang,id,1);render(false);}
/* ---------- Korean for life and work ---------- */
function life(id){
 const lang="ko",d=data("life","ko");if(!d)return pageHead(KINDS.life[0],"")+wait;const x=d.find((_,i)=>String(i+1)===id);
 if(!x)return pageHead(KINDS.life[0],KINDS.life[1])+picker(lang)+[...new Set(d.map(x=>x.g))].map(g=>'<h2 class="pl-h">'+S(g)+'</h2><section class="panel list-panel tl-units">'+d.map((x,i)=>{if(x.g!==g)return "";const no=d.slice(0,i+1).filter(y=>y.g===g).length;const r=rec("life",lang,i+1);return row("life/ko/"+(i+1),r,no,T(lang,x.t),G(lang,x.k),r?'<em class="tl-pct">'+r.s+'%</em>':'',mini("life-ko",String(i+1)));}).join("")+'</section>').join("");
 const key="life/ko/"+id;
 return '<div class="pl-page">'+titled(lang,pageHead(x.t,""))+picker(lang)+'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+ic("chat",18)+S("대화")+'</h2><button type="button" class="round" data-pl-say="life" aria-label="대화 전체 듣기" title="대화 전체 듣기">'+ic("volume",15)+'</button></div>'+side("life-ko",id,gl(lang,x.k))+'<ol class="bk-lines">'+x.d.map((l,i)=>'<li><span class="bk-speaker" lang="ko">'+esc(l[0])+'</span><div class="grow">'+T(lang,l[1])+G(lang,l[2],"span","bk-k")+'</div><button type="button" class="round bk-say" data-pl-say="l'+i+'" aria-label="듣기" title="듣기">'+ic("volume",15)+'</button></li>').join("")+'</ol></section>'+
  '<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+ic("list",18)+S("꼭 필요한 말")+'</h2></div><ul class="pl-words">'+x.v.map(w=>'<li>'+T(lang,w[0],"pl-w")+G(lang,w[1])+'</li>').join("")+'</ul>'+(x.tip?'<div class="pl-tip">'+ic("info",15)+G(lang,x.tip,"p")+'</div>':'')+'</section>'+
  '<section class="panel bk-sec bk-quiz"><div class="bk-sec-head"><h2>'+ic("pen",18)+S("확인 문제")+'</h2></div>'+quiz(lang,key,x.q)+'</section></div>';
}
/* ---------- page and actions ---------- */
let shownAt="";
function page(kind,lang,a,b){
 if(!has(kind,lang)){if(MORE.includes(kind))return pageHead(KINDS[kind][0],"")+'<section class="panel"><p class="empty-small">아직 준비된 내용이 없습니다.</p></section>';lang=OF[kind][0];}
 const at=[kind,lang,a,b].join("/");if(at!==shownAt){halt(true);shownAt=at;}
 return '<div class="tl"'+(lang==="ja"?'':' data-no-furi')+' style="--course-color:'+LMETA[lang].color+'">'+(MORE.includes(kind)?PolyglotMore.page(kind,lang,a,b):kind==="read"?read(lang,a,b):kind==="write"?write(lang,a,b):kind==="oral"?oral(lang,a,b):kind==="life"?life(a):kind==="story"?story(lang,a,b):kind==="kanji"?PolyglotKanji.page(lang,a,b):kind==="sound"?PolyglotDrill.sound(lang,a):kind==="idiom"?PolyglotDrill.idiom(lang,a):globalThis.PolyglotPhotos?PolyglotPhotos.page(a):"")+'</div>';
}
/* The item on the page: {kind, lang, x, q (speaking), qs, key, id}. */
function now(){
 const [kind,lang,a,b]=location.hash.slice(1).split("/"),d=DATA[kind+"-"+lang];if(!KINDS[kind]||!d)return null;
 if(kind==="read"){const x=d[a]?.[Number(b)-1];return x&&{kind,lang,x,qs:x.q,key:"read/"+lang+"/"+a+"/"+b,id:a+"/"+b,text:x.x};}
 if(kind==="story"){const x=d.find(s=>s.id===a)?.eps[Number(b)-1];return x&&{kind,lang,x,qs:x.q,key:"story/"+lang+"/"+a+"/"+b,id:a+"/"+b,text:x.x};}
 if(MORE.includes(kind))return PolyglotMore.now(kind,lang,a,d);
 if(kind==="write"){const x=d.find(x=>x.id===b);return x&&{kind,lang,x};}
 if(kind==="life"){const x=d[Number(a)-1];return x&&{kind,lang,x,qs:x.q,key:"life/ko/"+a,id:a,text:""};}
 if(kind==="oral"){const s=d.find(x=>x.id===a),i=Math.max(Number(b)||1,1);return s?.qs[i-1]&&{kind,lang,x:s,q:s.qs[i-1],id:a+"/"+i};}
 return null;
}
document.addEventListener("click",e=>{
 const hit=k=>e.target.closest?.("[data-pl"+k+"]"),p=hit("-pick"),say=hit("-say"),act=hit("");if(!p&&!say&&!act)return;const c=now();if(!c)return;
 if(p){const i=Number(p.dataset.plPick),j=Number(p.dataset.plOpt),a=ans(c.key),q=c.qs[i];if(a[i]!=null)return;a[i]=j;
  if(j!==q[2])globalThis.PolyglotWrong?.add(c.lang,c.key,i+1,{q:q[0],options:q[1],answer:q[2],explain:gl(c.lang,q[3]),type:"reading"},c.text,j);
  if(c.qs.every((_,k)=>a[k]!=null))keep(c.kind,c.lang,c.id,Math.round(100*c.qs.filter((q,k)=>a[k]===q[2]).length/c.qs.length));else persist();render(false);return;}
 if(say){const k=say.dataset.plSay,l=/^l(\d+)$/.exec(k);(b=>b?(l,t)=>V().follow(say,b,l,t):V().play)(say.closest(".bk-sec-head")?.parentElement)(c.lang,k==="text"?c.x.x:k==="model"?c.x.m:k==="q"?c.q.p:k==="om"?c.q.m:k==="life"||k==="job"?c.x.d.map(l=>({s:l[0],t:l[1]})):l?c.x.d[l[1]][1]:"");return;}
 const k=act.dataset.pl;
 if(k==="again"){picked.delete(c.key);render(false);}
 else if(k==="paper"){sheet=!sheet;render(false);}
 else if(k==="model"){const id=c.lang+"/"+c.x.id;if(shown.has(id))shown.delete(id);else{shown.add(id);if((rec("write",c.lang,c.x.id)?.t||"").trim())keep("write",c.lang,c.x.id,1);}render(false);}
 else if(k==="omodel"){const id="oral/"+c.lang+"/"+c.id;shown.has(id)?shown.delete(id):shown.add(id);render(false);}
 else if(k==="talk")talk(c.q,c.lang,c.id);
});
document.addEventListener("input",e=>{
 const c=e.target.id==="pl-draft"||e.target.dataset?.plBlank!=null?now():null;if(!c)return;
 if(e.target.id!=="pl-draft"){draft(c.lang,c.x,[...document.querySelectorAll("[data-pl-blank]")].map(i=>i.value.replace(/\n/g," ")).join("\n"));return;}
 const t=e.target.value;draft(c.lang,c.x,t);document.querySelector("#pl-n").textContent=count(c.lang,t);const l=document.querySelector("#pl-checks");if(l)l.innerHTML=checkList(c.lang,c.x,t);const s=document.querySelector("#pl-sheet");if(s)s.innerHTML=paper(c.lang,t);
});
document.addEventListener("change",e=>{const i=e.target.dataset?.plSelf;if(i==null)return;const c=now();if(!c)return;const k="write/"+c.lang+"/"+c.x.id,o=store()[k]||(store()[k]={}),a=[...(o.c||"000").padEnd(3,"0")];a[i]=e.target.checked?"1":"0";o.c=a.join("");persist();});
globalThis.PolyglotPlus={page,has:k=>!!KINDS[k],of:has,kinds:KINDS,quiz,ans,keep,today,rec,row,now,kit:{pic,mini,side,T,G,gl,glAttr,titled,picker,data,wait,tabs,levelOf,isOpen,locked}};
})();
