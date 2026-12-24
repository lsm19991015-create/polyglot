"use strict";
/* Reporting a faulty question. Every graded question carries a small button; what is reported goes to the admin.
     PolyglotReport.button(x, picked)   the button under a graded question; x: {q, options, answer, explain, from: "route#number" when it comes from elsewhere}
     #reports                           the admin's list, one card per question with everyone who reported it
   A member writes only to their own state (states/{uid}): state.reports[<question key>] =
     {t: time, r: route, n: number on the page, q, o: options, a: answer, p: picked, e: explanation, k: kinds, m: note}.
   The admin's answer is kept in the member's document, which only the admin writes:
     members/{uid}.reports.<question key> = {s: "fixed" | "kept", at: time}. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,LIMIT=40;
const KINDS=[["answer","정답이 틀렸습니다"],["two","맞는 답이 더 있습니다"],["odd","문제나 보기가 이상합니다"],["explain","해설이 틀렸습니다"],["other","그 밖의 문제"]];
const kindName=k=>KINDS.find(x=>x[0]===k)?.[1]||k;
const cut=(s,n)=>{s=String(s??"").trim();return s.length>n?s.slice(0,n-1)+"…":s;};
const mine=()=>state.reports||(state.reports={});
const seen=new Map();
/* The answer of the admin counts only for the report it was given to: a later report is open again. */
const answerOf=(r,given)=>given&&given.at>=(r.t||0)?given.s:"";
const label=k=>{const r=mine()[k];if(!r)return "문제 신고";const s=answerOf(r,viewer.reports?.[k]);return s==="fixed"?"신고한 문제를 고쳤습니다":s==="kept"?"신고를 확인했습니다":"신고했습니다";};
function button(x,picked){
 if(!viewer||!globalThis.PolyglotWhy)return "";
 const k=PolyglotWhy.hash(x);seen.set(k,{x,picked});if(seen.size>400)seen.delete(seen.keys().next().value);
 return '<div class="rp-row">'+(globalThis.PolyglotAsk?.button(k,x)||"")+'<button type="button" class="rp'+(mine()[k]?" on":"")+'" data-rp="'+k+'">'+ic("flag",13)+S(label(k))+'</button></div>';
}
/* ---------- the dialog ---------- */
/* The question's number as the page counts it. */
function numberOf(b){
 const li=b.closest("li");if(li?.parentElement?.tagName==="OL"){if(li.hasAttribute("value"))return li.value;return (li.parentElement.start||1)+[...li.parentElement.children].indexOf(li);}
 const q=b.closest(".question,.ks-quiz,.tl-q");return q?[...document.querySelectorAll("."+q.classList[0])].indexOf(q)+1:0;
}
let at=null;
function open(k,from){
 const s=seen.get(k);if(!s)return;const old=mine()[k];const src=/^(.+)#(\d+)$/.exec(s.x.from||"");at={k,...s,n:src?+src[2]:numberOf(from),r:src?.[1],from};
 openDialog('<form class="rp-form" data-rp-form><div class="modal-top"><h2>문제 신고</h2><button type="button" class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div>'+
  '<p class="rp-q" translate="no" data-no-furi>'+esc(cut(s.x.q,160))+'</p><fieldset><legend>어떤 점이 이상한가요?</legend>'+KINDS.map(([v,t])=>'<label><input type="checkbox" name="kind" value="'+v+'"'+(old?.k?.includes(v)?" checked":"")+'><span>'+t+'</span></label>').join("")+'</fieldset>'+
  '<label class="field"><span>자세한 내용 (선택)</span><textarea name="note" maxlength="300" rows="3">'+esc(old?.m||"")+'</textarea></label><p class="muted">이름과 함께 관리자에게 전달됩니다.</p>'+
  '<div class="group">'+(old?'<button type="button" class="btn" data-rp-off>신고 취소</button>':'<button type="button" class="btn" data-dismiss>닫기</button>')+'<button class="btn primary"'+(old?.k?.length?"":" disabled")+'>'+(old?"다시 보내기":"보내기")+'</button></div></form>');
}
/* Only the button changes, so an unfinished test or an open review card stays as it is. */
function repaint(k){document.querySelectorAll('[data-rp="'+k+'"]').forEach(b=>{b.classList.toggle("on",!!mine()[k]);b.querySelector("span").textContent=T8(label(k));});}
function send(f){
 const {x,picked,k,n,r}=at,kinds=[...f.querySelectorAll("[name=kind]:checked")].map(i=>i.value);if(!kinds.length)return;
 const all=mine(),old=Object.keys(all);if(!all[k]&&old.length>=LIMIT)delete all[old.sort((a,b)=>all[a].t-all[b].t)[0]];
 all[k]={t:Date.now(),r:(r||location.hash.slice(1)||"home").slice(0,120),...(n?{n}:{}),q:cut(x.q,400),o:(x.options||[]).map(o=>cut(o,120)),a:x.answer,...(picked!=null&&picked>=0?{p:picked}:{}),e:cut(x.explain,240),k:kinds,m:cut(f.note.value,300)};
 persist();closeDialog();repaint(k);toast(T8("신고했습니다. 확인한 뒤 고치겠습니다."));
}
document.addEventListener("change",e=>{const f=e.target.closest?.("[data-rp-form]");if(f&&e.target.name==="kind")f.querySelector(".btn.primary").disabled=!f.querySelector("[name=kind]:checked");});
document.addEventListener("submit",e=>{const f=e.target.closest?.("[data-rp-form]");if(f){e.preventDefault();send(f);}});

/* ---------- the admin's side ---------- */
let list=null,failed=false,tab="new",loadNo=0;
/* The reports of all members: one entry per question. An entry is open while anyone's report has no answer. */
function gather(members){
 const by={};
 for(const m of members)for(const [k,r] of Object.entries(m.reports||{})){if(!r?.q)continue;
  const g=by[k]||(by[k]={k,who:[],t:0});g.who.push({id:m.id,name:m.name,...r,s:answerOf(r,m.handled?.[k])});if(!g.r||r.t>g.t){g.t=r.t;g.r=r;}}
 return Object.values(by).map(g=>({...g,open:g.who.some(w=>!w.s)})).sort((a,b)=>b.who.length-a.who.length||b.t-a.t);
}
let asked=false;
async function load(){
 asked=true;const no=++loadNo;try{const l=gather(await PolyglotAccount.members());if(no!==loadNo)return;list=l;failed=false;}catch(e){console.warn(e);if(no!==loadNo)return;list=[];failed=true;}
 asked=false;if(/^#reports/.test(location.hash))render(false);
}
/* Where a question is, from its route: "HSK 3급 교재 · 복습 5 · 19번". */
function place(r){
 const [p,a,b,c]=r.r.split("/"),B=globalThis.PolyglotBook,LT=globalThis.PolyglotLT,code=langOfRoute(r.r),L=code?LMETA[code].name:"",exam={ja:"JLPT ",ko:"TOPIK ",en:"TOEIC ",zh:""}[a]||"";
 const part=x=>/^r\d/.test(x)?"복습 "+x.slice(1):/^t\d/.test(x)?"모의고사 "+x.slice(1):x+"과";
 const where=p==="book"?[exam+B.label(a,b)+" 교재",c?part(c):""]:p==="lt"?[(LT?.tests(a).find(t=>t.id===b)?.name||b)+" 레벨 테스트",c?c.replace("r","")+"회":""]:p==="review"?["복습 노트"]:p==="bank"?[L+" 유형별 문제"]:p==="grammar"?[L+" 문법 비교"]:p==="studio"?[L+" 장면 레슨"]:globalThis.PolyglotPlus?.has(p)?[L+" "+PolyglotPlus.kinds[p][0]]:[L+" 레슨"];
 return [...where,r.n?r.n+"번":""].filter(Boolean).map(S).join(" · ");
}
function entry(g){
 const r=g.r,picks=i=>g.who.filter(w=>w.p===i).length,kinds=KINDS.map(([k,t])=>[t,g.who.filter(w=>w.k?.includes(k)).length]).filter(x=>x[1]),notes=g.who.filter(w=>w.m);
 return '<article class="panel rp-card"><header><div class="grow"><small>'+place(r)+'</small><h2 translate="no" data-no-furi>'+esc(r.q)+'</h2></div><em>'+S(g.who.length+"명")+'</em></header>'+
  (r.o?.length?'<ol class="rp-opts" translate="no" data-no-furi>'+r.o.map((o,i)=>'<li'+(i===r.a?' class="right"':'')+'><span>'+esc(o)+'</span>'+(i===r.a?'<small translate="yes">정답</small>':'')+(picks(i)?'<small translate="yes">'+(i===r.a?'· ':'')+S("고른 사람 "+picks(i)+"명")+'</small>':'')+'</li>').join("")+'</ol>':'')+
  (r.e?'<p class="rp-ex" translate="no" data-no-furi>'+esc(r.e)+'</p>':'')+'<p class="rp-kinds">'+kinds.map(([t,n])=>'<span class="tag">'+S(t)+(n>1?' '+n:'')+'</span>').join("")+'</p>'+
  (notes.length?'<ul class="rp-notes" translate="no">'+notes.map(w=>'<li><b>'+esc(w.name)+'</b> '+esc(w.m)+'</li>').join("")+'</ul>':'<p class="muted" translate="no">'+esc(g.who.map(w=>w.name).join(", "))+'</p>')+
  '<div class="group"><a class="btn" href="#'+attr(r.r)+'">문제 보기</a>'+(g.open?'<button type="button" class="btn" data-rp-done="kept" data-k="'+g.k+'">문제 없음</button><button type="button" class="btn primary" data-rp-done="fixed" data-k="'+g.k+'">고쳤습니다</button>':'<span class="tag">'+(g.who.at(-1).s==="fixed"?"고친 문제":"문제 없음")+'</span>')+'</div></article>';
}
function page(){
 if(viewer.role!=="owner")return home();
 if(!list&&!asked)load();/* also when the page is opened directly or reloaded */
 const now=list?.filter(g=>g.open)||[],old=list?.filter(g=>!g.open)||[],show=tab==="new"?now:old;
 return '<div class="lx-top"><a href="#admin">'+ic("left",15)+'회원 관리</a></div>'+pageHead("신고된 문제","학습자가 알린 문제를 확인하고 처리합니다. 처리하면 신고한 사람에게도 표시됩니다.",now.length?'<button type="button" class="btn" data-rp-copy>'+ic("share",15)+'<span>목록 복사</span></button>':'')+
 (list?'<div class="tabbar rp-tabs">'+[["new","새 신고",now.length],["old","처리한 신고",old.length]].map(([k,t,n])=>'<button type="button" data-rp-tab="'+k+'" class="'+(tab===k?"on":"")+'" aria-pressed="'+(tab===k)+'">'+S(t)+' '+n+'</button>').join("")+'</div>'+
  (failed?'<section class="panel"><p class="empty-small">신고를 불러오지 못했습니다.</p><button type="button" class="btn" data-rp-load>다시 시도</button></section>':show.length?'<div class="rp-list">'+show.map(entry).join("")+'</div>':'<section class="panel empty-panel"><span>'+ic("check",32)+'</span><h2>'+(tab==="new"?"새로 들어온 신고가 없습니다":"처리한 신고가 없습니다")+'</h2></section>')
 :'<section class="panel"><p class="empty-small">신고를 불러오는 중입니다…</p></section>');
}
/* The open reports as plain text, without names, to hand to whoever edits the questions. */
function text(){
 return list.filter(g=>g.open).map((g,i)=>{const r=g.r,notes=g.who.filter(w=>w.m).map(w=>w.m);
  return (i+1)+". "+place(r).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&")+" (#"+r.r+")\n문제: "+r.q+(r.o?.length?"\n보기: "+r.o.map((o,j)=>(j+1)+") "+o).join("  "):"")+"\n정답: "+(r.o?.length?r.a+1:"")+(g.who.some(w=>w.p!=null)?"  고른 답: "+[...new Set(g.who.filter(w=>w.p!=null).map(w=>w.p+1))].join(", "):"")+(r.e?"\n해설: "+r.e:"")+"\n신고: "+[...new Set(g.who.flatMap(w=>w.k||[]))].map(kindName).join(", ")+" ("+g.who.length+"명)"+(notes.length?"\n내용: "+notes.join(" / "):"");}).join("\n\n");
}
async function done(b){
 const g=list.find(g=>g.k===b.dataset.k);if(!g)return;b.closest(".group").querySelectorAll("button").forEach(x=>x.disabled=true);const v={s:b.dataset.rpDone,at:Date.now()};
 try{for(const w of g.who)if(!w.s){await PolyglotAccount.setReport(w.id,g.k,v);w.s=v.s;}g.open=false;globalThis.PolyglotDesk?.set({r:list.filter(g=>g.open).length});toast(T8("신고를 처리했습니다."));}catch(e){console.warn(e);toast(T8("신고를 처리하지 못했습니다. 다시 시도해 주세요."));}
 render(false);
}
/* The line on the member page: how many questions wait for an answer. */
const count=members=>gather(members).filter(g=>g.open).length;
function notice(members){const n=count(members);return '<a class="panel rp-line'+(n?" hot":"")+'" href="#reports">'+ic("flag",18)+'<span class="grow"><b>신고된 문제</b><small>'+S(n?"확인할 문제 "+n+"개":"새로 들어온 신고가 없습니다")+'</small></span>'+ic("chev",15)+'</a>';}
document.addEventListener("click",async e=>{
 const t=e.target,b=t.closest?.("[data-rp]");if(b){e.preventDefault();open(b.dataset.rp,b);return;}
 if(t.closest?.("[data-rp-seen]")){for(const [,r,g] of news())r.seen=g.at;persist();return;}
 if(t.closest?.("[data-rp-off]")){delete mine()[at.k];persist();closeDialog();repaint(at.k);toast(T8("신고를 취소했습니다."));return;}
 const tb=t.closest?.("[data-rp-tab]");if(tb){tab=tb.dataset.rpTab;render(false);return;}
 if(t.closest?.("[data-rp-load]")){list=null;render(false);load();return;}
 const d=t.closest?.("[data-rp-done]");if(d){done(d);return;}
 if(t.closest?.("[data-rp-copy]"))try{await navigator.clipboard.writeText(text());toast(T8("신고 목록을 복사했습니다."));}catch{toast(T8("복사하지 못했습니다."));}
});
/* An answer from the admin shows at once on the questions on the page. */
const refresh=()=>document.querySelectorAll("[data-rp]").forEach(b=>repaint(b.dataset.rp));
/* The line on the language home when a reported question was looked at, until it is opened (or for two weeks). */
const news=()=>Object.entries(mine()).map(([k,r])=>[k,r,viewer.reports?.[k]]).filter(([,r,g])=>r?.q&&answerOf(r,g)&&r.seen!==g.at&&Date.now()-g.at<12096e5).sort((a,b)=>b[2].at-a[2].at);
function row(){
 const n=news();if(!n.length)return "";const [k,r]=n[0];
 return '<a class="task" href="#'+attr(r.r||"home")+'" data-rp-seen><span class="task-icon">'+ic("flag",18)+'</span><span class="grow"><b>'+S(label(k))+'</b><small><span translate="no" data-no-furi>'+esc(cut(r.q,60))+'</span>'+(n.length>1?' · '+S("그 밖에 "+(n.length-1)+"개"):'')+'</small></span>'+ic("chev",15)+'</a>';
}
globalThis.PolyglotReport={button,refresh,row,page,notice,count,load(){list=null;load();},text};
})();
