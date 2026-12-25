"use strict";
/* Practice from everyday life and expressions that are easily confused. Data: plus/<kind>-<lang>.json (loaded when opened);
   plus-index.js lists which exist, so a kind shows only where it has content.
     #real/<lang>[/<no>]          real-life documents (menu, notice, messages, contract …) with questions
     #msg/<lang>[/<no>]           one matter said to a friend, a superior and a customer
     #branch/<lang>[/<id>]        a conversation in which the learner chooses what to say; the reactions and the ending follow
     #job/<lang>[/<no>]           the language of a job: scene, words, manners
     #trap/<lang>[/<group>[/quiz]]   expressions learners get wrong
     #near/<lang>[/<group>[/quiz]]   words close in meaning
     #onom/<lang>[/<group>[/quiz]]   sound words and counters
     #note/<lang>[/<level>]       the last look before the exam, to print
   Scores: state.plus["<kind>/<lang>/<id>"] (plus.js). */
(()=>{
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},S=t=>'<span>'+esc(t)+'</span>',B=()=>globalThis.PolyglotBook,P=()=>globalThis.PolyglotPlus,K=()=>P().kit,D=()=>globalThis.PolyglotDrill;
const T=(lang,t,cls="")=>K().T(lang,t,cls),G=(lang,v,tag,cls)=>K().G(lang,v,tag,cls),say=(lang,t)=>D().say(lang,t);
const FAMILY=[["real","msg","branch","job"],["trap","near","onom"],["view","hear","comic"]];
const TAB={view:"그림 속 단어",hear:"그림 듣기",comic:"네 컷 만화",real:"실전 자료",msg:"메시지",branch:"선택형 대화",job:"직무 표현",trap:"자주 틀리는 말",near:"비슷한 단어",onom:"소리·단위 말"};
/* The words in pictures (views.js) are there for every language. */
const has=(kind,lang)=>kind==="view"?!!globalThis.PolyglotViews:!!globalThis.PolyglotPlusIndex?.more?.[kind]?.includes(lang);
/* The kinds of one family share a row of tabs, so the practice page needs one line for each family. */
const kindTabs=(kind,lang)=>{const f=FAMILY.find(f=>f.includes(kind));return f?'<div class="tabbar" role="navigation" aria-label="종류">'+f.filter(x=>has(x,lang)).map(x=>'<a href="#'+x+'/'+lang+'" class="'+(x===kind?"on":"")+'"'+(x===kind?' aria-current="page"':'')+'>'+S(TAB[x])+'</a>').join("")+'</div>':"";};
function head(kind,lang){const k=P().kinds[kind];return pageHead(LMETA[lang].name+" "+k[0],k[1])+kindTabs(kind,lang)+K().picker(lang);}
/* Kinds with a picture for each item (pics/<kind>-<lang>.json). */
const PICS=["msg","branch","job"],side=(kind,lang,id,alt,o)=>K().side(kind+"-"+lang,String(id),alt,o);
const lvTag=(lang,l)=>'<span class="tag">'+esc(B().label(lang,l))+'</span> ';
const pct=r=>r?'<em class="tl-pct">'+r.s+'%</em>':"";
const list=(kind,lang,d,title,sub)=>head(kind,lang)+'<section class="panel list-panel tl-units">'+d.map((x,i)=>{const id=x.id||String(i+1),r=P().rec(kind,lang,id);return P().row(kind+"/"+lang+"/"+id,r,i+1,title(x),sub(x),pct(r),PICS.includes(kind)?K().mini(kind+"-"+lang,id):"");}).join("")+'</section>';
const words=(lang,w)=>'<ul class="pl-words">'+w.map(w=>'<li>'+T(lang,w[0],"pl-w")+(w[1]?'<small translate="no" lang="'+(lang==="zh"?"zh-Latn":ATTR[lang])+'">'+esc(w[1])+'</small>':'')+G(lang,w[2])+'</li>').join("")+'</ul>';
const sec=(icon,name,body,extra="",cls="")=>'<section class="panel bk-sec'+cls+'"><div class="bk-sec-head"><h2>'+ic(icon,18)+S(name)+'</h2>'+extra+'</div>'+body+'</section>';
const quiz=(lang,key,q)=>sec("pen","확인 문제",P().quiz(lang,key,q),""," bk-quiz");
const paras=(lang,t,cls="bk-passage pl-text")=>'<div class="'+cls+'">'+t.split("\n").map(p=>'<p lang="'+ATTR[lang]+'" translate="no">'+esc(p)+'</p>').join("")+'</div>';
const trans=(lang,k,name="해석 보기")=>'<details class="bk-trans"><summary>'+name+'</summary>'+K().gl(lang,k).split("\n").map(p=>'<p'+K().glAttr(lang,k)+'>'+esc(p)+'</p>').join("")+'</details>';
const next=(kind,lang,no,d,name)=>d[no]?'<div class="group"><a class="btn" href="#'+kind+'/'+lang+'/'+(d[no].id||no+1)+'">'+S(name)+ic("arrow",15)+'</a></div>':"";

/* ---------- documents ---------- */
const FORM={menu:"메뉴판",notice:"안내문",sms:"문자",mail:"메일",ticket:"표",form:"신청서",receipt:"영수증",app:"앱 화면",label:"제품 표시",ad:"광고",schedule:"시간표",letter:"편지·계약서"};
function paper(lang,x){
 const out=[],P0='<p lang="'+ATTR[lang]+'"';let table=null;const c=t=>esc(t),end=()=>{if(table){out.push('<table>'+table.map((r,i)=>'<tr>'+r.map(v=>(i?'<td>':'<th>')+c(v)+(i?'</td>':'</th>')).join("")+'</tr>').join("")+'</table>');table=null;}};
 for(const l of x.b){const m=/^([#\-!=|<>~]) ?(.*)$/.exec(l),k=m?.[1],t=m?m[2]:l;
  if(k==="|"){(table||(table=[])).push(t.replace(/\|\s*$/,"").split("|").map(v=>v.trim()));continue;}end();
  if(k==="="){const i=t.search(/[:：]/);out.push('<p class="kv"><span>'+c(i<0?t:t.slice(0,i).trim())+'</span><b>'+c(i<0?"":t.slice(i+1).trim())+'</b></p>');}
  else out.push(k==="#"?'<h3>'+c(t)+'</h3>':k==="-"?P0+' class="li">'+c(t)+'</p>':k==="!"?P0+' class="im">'+c(t)+'</p>':k==="<"?P0+' class="in">'+c(t)+'</p>':k===">"?P0+' class="me">'+c(t)+'</p>':k==="~"?P0+' class="sm">'+c(t)+'</p>':P0+'>'+c(t)+'</p>');}
 end();return '<div class="rl-doc rl-'+x.f+'" lang="'+ATTR[lang]+'" translate="no">'+out.join("")+'</div>';
}
function real(lang,d,no){
 const x=d[no-1];if(!x)return list("real",lang,d,x=>T(lang,x.t),x=>lvTag(lang,x.l)+S(FORM[x.f])+' · '+G(lang,x.tk));
 return '<div class="pl-page">'+K().titled(lang,pageHead(x.t,K().gl(lang,x.tk)))+K().picker(lang)+'<section class="panel bk-sec">'+paper(lang,x)+trans(lang,x.k)+'<details class="bk-trans"><summary>단어 보기</summary>'+words(lang,x.w)+'</details></section>'+quiz(lang,"real/"+lang+"/"+no,x.q)+next("real",lang,no,d,"다음 자료")+'</div>';
}
/* ---------- the same matter, three people ---------- */
const WHO={friend:["친구에게","chat"],boss:["윗사람에게","brief"],client:["고객·처음 보는 사람에게","mail"]};
function msg(lang,d,no){
 const x=d[no-1];if(!x)return list("msg",lang,d,x=>G(lang,x.t),x=>lvTag(lang,x.l)+S("친구 · 윗사람 · 고객"));
 return '<div class="pl-page">'+pageHead("","").replace(/<h1[^>]*>.*?<\/h1>/,'<h1>'+G(lang,x.t)+'</h1>')+K().picker(lang)+x.v.map(([w,t,k,n],i)=>sec(PATHS[WHO[w][1]]?WHO[w][1]:"chat",WHO[w][0],(i?"":side("msg",lang,no,K().gl(lang,x.t)))+paras(lang,t,"bk-passage pl-text ms-text")+G(lang,n,"p","muted pl-note")+trans(lang,k),say(lang,t))).join("")+
  sec("list","바로 쓸 수 있는 표현",words(lang,x.w))+quiz(lang,"msg/"+lang+"/"+no,x.q)+next("msg",lang,no,d,"다음 상황")+'</div>';
}
/* ---------- a conversation with choices ---------- */
const runs=new Map();/* "<lang>/<id>" → [index chosen, …] */
/* Scene directions in brackets are read, not said. */
const spoken=t=>t.replace(/[（(][^（()）]*[)）]\s*/g,"")||t;
const MARK=["bad","so","good"],FACE=["angry","worried","laugh"];/* the other person's face after an answer */
function branch(lang,d,id){
 const x=d.find(x=>x.id===id);if(!x)return list("branch",lang,d,x=>T(lang,x.t),x=>lvTag(lang,x.l)+G(lang,x.tk));
 const key=lang+"/"+id,run=runs.get(key)||[];let at="a",sum=0,last=-1;const out=[];
 const line=n=>'<li class="br-in"><b lang="'+ATTR[lang]+'" translate="no">'+esc(x.who)+'</b><div>'+T(lang,n.l)+G(lang,n.k,"small")+'</div>'+say(lang,spoken(n.l))+'</li>';
 for(const i of run){const n=x.n[at],c=n.c[i];out.push(line(n),'<li class="br-me"><div>'+T(lang,c[0])+G(lang,c[1],"small")+'</div>'+say(lang,spoken(c[0]))+'</li>','<li class="br-why '+MARK[c[2]]+'">'+ic(c[2]===2?"check":"info",15)+G(lang,c[4])+'</li>');sum+=c[2];last=c[2];at=c[3];if(!at)break;}
 const n=at&&x.n[at],score=run.length?Math.round(50*sum/run.length):0,z=!n&&x.z.find(z=>score>=z[0]);
 return '<div class="pl-page">'+K().titled(lang,pageHead(x.t,K().gl(lang,x.tk)))+K().picker(lang)+'<section class="panel bk-sec"><div class="br-top">'+side("branch",lang,id,K().gl(lang,x.tk),{mood:FACE[n?last:z?.[0]>=80||score>=80?2:score>=50?1:0]||""})+'<div class="pl-tip dr-tip">'+ic("info",15)+G(lang,x.s,"p")+'</div></div><ol class="br-talk">'+out.join("")+(n?line(n):'')+'</ol>'+
  (n?'<div class="tl-q br-ask" id="br-ask"><p class="dr-ask">'+S("뭐라고 할까요?")+'</p><div class="bk-options">'+n.c.map((c,i)=>'<button type="button" class="bk-opt" data-br="'+i+'"><span class="bk-n">'+(i+1)+'</span>'+T(lang,c[0])+'</button>').join("")+'</div></div>'
  :'<div class="br-end" id="br-ask"><p class="tl-score"><b>'+score+'%</b></p><h2>'+G(lang,z[1])+'</h2>'+G(lang,z[2],"p")+'<div class="group"><button type="button" class="btn primary" data-br="again">'+S("다르게 말해 보기")+'</button><a class="btn" href="#branch/'+lang+'">'+S("목록으로")+'</a></div></div>')+'</section></div>';
}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-br]");if(!b)return;const [k,lang,id]=location.hash.slice(1).split("/"),x=k==="branch"&&K().data("branch",lang)?.find(x=>x.id===id);if(!x)return;const key=lang+"/"+id;
 if(b.dataset.br==="again"){runs.delete(key);render(false);scrollTo(0,0);return;}
 const run=[...(runs.get(key)||[]),Number(b.dataset.br)];runs.set(key,run);let at="a",sum=0;for(const i of run){const c=x.n[at].c[i];sum+=c[2];at=c[3];}
 if(!at)P().keep("branch",lang,id,Math.round(50*sum/run.length));persist();render(false);document.querySelector("#br-ask")?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
});
/* ---------- the language of a job ---------- */
function job(lang,d,no){
 const x=d[no-1];if(!x)return list("job",lang,d,x=>G(lang,x.g),x=>T(lang,x.t)+' · '+G(lang,x.k));
 return '<div class="pl-page">'+K().titled(lang,pageHead(x.t,K().gl(lang,x.k)))+K().picker(lang)+sec("chat","대화",side("job",lang,no,K().gl(lang,x.k))+'<ol class="bk-lines">'+x.d.map(l=>'<li><span class="bk-speaker" lang="'+ATTR[lang]+'" translate="no">'+esc(l[0])+'</span><div class="grow">'+T(lang,l[1])+G(lang,l[2],"span","bk-k")+'</div>'+say(lang,l[1])+'</li>').join("")+'</ol>','<button type="button" class="round" data-pl-say="job" aria-label="대화 전체 듣기" title="대화 전체 듣기">'+ic("volume",15)+'</button>')+
  sec("list","꼭 필요한 말",words(lang,x.v)+'<div class="pl-tip">'+ic("info",15)+G(lang,x.tip,"p")+'</div>')+quiz(lang,"job/"+lang+"/"+no,x.q)+next("job",lang,no,d,"다음 직무")+'</div>';
}
/* ---------- cards with a quiz ---------- */
const gName=(kind,lang,g)=>kind==="near"?S(B().label(lang,g.g)):G(lang,g.g);
function cards(kind,lang,d,no,sub){
 const i=Math.min(Math.max(Number(no)||1,1),d.length)-1,g=d[i],w=' lang="'+ATTR[lang]+'" translate="no" data-no-furi',at=kind+"/"+lang+"/"+(i+1);
 const body=x=>(x.b?'<p class="tr-bad"'+w+'>'+ic("close",15)+'<span>'+esc(x.b)+'</span></p>':'')+(kind==="trap"?x.x.map(e=>'<p class="tr-good">'+ic("check",15)+T(lang,e[0])+'</p>'+G(lang,e[1],"p","muted")).join(""):'')+G(lang,x.n,"p")+(kind==="near"?'<ul class="nr-list">'+x.x.map((e,i)=>'<li>'+K().pic("near-"+lang,x.p+"/"+(i+1),{cls:"pic-n"})+'<b'+w+'>'+esc(e[2])+'</b>'+G(lang,e[3])+'<p'+w+'>'+esc(e[0])+'</p>'+G(lang,e[1],"p","muted")+'</li>').join("")+'</ul>':kind==="onom"?x.x.map(e=>'<p class="dr-ex"'+w+'>'+esc(e[0])+'</p>'+G(lang,e[1],"p","muted")).join(""):'');
 if(sub==="quiz"){const key=at+"/quiz",make=()=>D().mix(g.items).slice(0,10).map(x=>({q:x.q[0],html:'<p class="dr-ask">'+S(/_{3}/.test(x.q[0])?"빈칸에 들어갈 말을 고르세요.":"알맞은 것을 고르세요.")+'</p><p class="dr-phrase"'+(/[가-힣]/.test(x.q[0])&&lang!=="ko"?'':w)+'>'+esc(x.q[0])+'</p>',opts:x.q[1],a:x.q[2],optAttr:w,plain:K().gl(lang,x.q[3]),after:G(lang,x.q[3],"p")+'<p class="muted">'+T(lang,x.p)+' '+G(lang,x.m)+'</p>'}));
  return '<div class="pl-page">'+pageHead(TAB[kind]+" 퀴즈","")+K().picker(lang)+D().view(key+"/"+B().glossLang(),make,{lang,at:key,back:at,done:s=>P().keep(kind,lang,(i+1)+"/quiz",s)})+'</div>';}
 const r=P().rec(kind,lang,(i+1)+"/quiz");
 return head(kind,lang)+'<div class="tabbar tl-tabs mr-sub" role="navigation" aria-label="묶음">'+d.map((g,j)=>'<a href="#'+kind+'/'+lang+'/'+(j+1)+'" class="'+(j===i?"on":"")+'"'+(j===i?' aria-current="page"':'')+'>'+gName(kind,lang,g)+'</a>').join("")+'</div>'+
  '<a class="panel tl-all" href="#'+at+'/quiz"><span class="tool-icon">'+ic("check",20)+'</span><span class="grow"><b>'+S("퀴즈 10문제")+'</b><small>'+(r?S("최고 점수 "+r.s+"%"):S("이 묶음에서 골라 풀기"))+'</small></span>'+ic("chev",16)+'</a>'+
  '<div class="dr-list">'+g.items.map(x=>'<details class="panel dr-idiom"><summary>'+(kind==="onom"?K().mini("onom-"+lang,x.p):"")+'<span class="grow"><b'+w+'>'+esc(x.p)+'</b>'+G(lang,x.m,"small")+'</span>'+ic("down",16)+'</summary><div>'+(x.r?'<p class="tl-pron" translate="no">'+esc(x.r)+'</p>':'')+(kind==="onom"?K().side("onom-"+lang,x.p,""):"")+body(x)+'<div class="group">'+(kind==="near"?x.x.map(e=>say(lang,e[0])).join(""):say(lang,x.x[0][0]))+'</div></div></details>').join("")+'</div>';
}
/* ---------- the last look before the exam ---------- */
function note(lang,d,level){
 const all=B().levels(lang).filter(l=>d[l]),lv=K().levelOf(lang,all,level),x=d[lv],name=lang==="zh"?"HSK 3.0 ":({ja:"JLPT ",ko:"TOPIK ",en:"TOEIC "}[lang]);
 return pageHead(name+B().label(lang,lv)+" "+"요약 노트",P().kinds.note[1])+K().tabs("note",lang,all,lv)+K().picker(lang)+(K().isOpen(lang,lv)?'<div class="nt-page">'+
  sec("clock","시간 배분",'<table class="pl-table nt-time">'+x.t.map(r=>'<tr><th>'+G(lang,r[0])+'</th><td>'+S(r[1])+'</td><td>'+G(lang,r[2])+'</td></tr>').join("")+'</table>')+
  sec("list","꼭 나오는 문형",'<ul class="nt-g">'+x.g.map(r=>'<li><b lang="'+ATTR[lang]+'" translate="no">'+esc(r[0])+'</b>'+G(lang,r[1])+'<small lang="'+ATTR[lang]+'" translate="no">'+esc(r[2])+'</small></li>').join("")+'</ul>')+
  sec("info","자주 걸리는 함정",'<ul class="nt-r">'+x.r.map(r=>'<li><b>'+esc(r[0])+'</b>'+G(lang,r[1])+'</li>').join("")+'</ul>')+
  sec("check","시험 전날과 당일",'<ul class="nt-c">'+x.c.map(c=>'<li>'+ic("check",14)+G(lang,c)+'</li>').join("")+'</ul>')+'</div>':K().locked(lang));
}
/* ---------- page ---------- */
function page(kind,lang,a,b){
 const d=K().data(kind,lang);if(!d)return head(kind,lang)+K().wait;const no=/^\d+$/.test(a||"")?Number(a):0;
 return kind==="real"?real(lang,d,no):kind==="msg"?msg(lang,d,no):kind==="branch"?branch(lang,d,a):kind==="job"?job(lang,d,no):kind==="note"?note(lang,d,a):["comic","hear"].includes(kind)?PolyglotComic.page(kind,lang,d,a,b):cards(kind,lang,d,a,b);
}
/* For plus.js: the item whose questions are on the page. */
function now(kind,lang,a,d){if(kind==="comic"){const x=d.find(x=>x.id===a);return x?{kind,lang,x,qs:x.q,key:kind+"/"+lang+"/"+a,id:a,text:""}:null;}const x=["real","msg","job"].includes(kind)&&d[Number(a)-1];return x?{kind,lang,x,qs:x.q,key:kind+"/"+lang+"/"+a,id:a,text:kind==="real"?x.b.join("\n"):""}:null;}
/* Rows for the practice page: the first kind of each family that has content. */
const rows=lang=>[["brief","실제 상황","안내문, 문자, 대화, 직무 표현"],["search","헷갈리는 표현","자주 틀리는 말, 비슷한 단어, 세는 말"]].map(([i,n,s],k)=>{const f=FAMILY[k].find(x=>has(x,lang));return f?[f+"/"+lang,i,n,s]:null;});
globalThis.PolyglotMore={page,has,now,rows,head,tabs:kindTabs,kit:{T,G,say,lvTag,pct,words,sec,quiz,next}};
})();
