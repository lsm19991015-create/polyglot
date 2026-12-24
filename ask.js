"use strict";
/* Questions for the teacher. Under a graded question and beside a point of grammar a learner can ask; a teacher or the admin
   answers, and the answer is told on the home page.
     PolyglotAsk.button(k, x)   the button; x: what the question is about {q, options, answer, explain}, k: its key
     #asks                      a learner's own questions, or the list of all of them for teachers
   The learner writes only to their own state: state.asks[<key>] =
     {t: the question, q: what it is about, o: options, a: answer, r: route, at: time, seen: time of the answer read, h: [[question, answer], …] asked before}.
   The answer is in the learner's member document beside the corrected texts (fix.js), as teachers may write there:
     members/{uid}.fixes["ask:<key>"] = {t: answer, at: time}. It counts for the question asked before it. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,KEEP=20,MAX=500,ID="ask:";
const mine=()=>state.asks||(state.asks={}),staff=()=>viewer?.role==="owner"||viewer?.role==="teacher";
const cut=(s,n)=>{s=String(s??"").trim();return s.length>n?s.slice(0,n-1)+"…":s;},day=t=>todayKey(new Date(t));
const answer=(r,fixes,k)=>{const f=fixes?.[ID+k];return r&&f?.t&&f.at>=r.at?f:null;};
const about=new Map();
const label=k=>{const r=mine()[k];return !r?"질문하기":answer(r,viewer.fixes,k)?"답변 보기":"질문했습니다";};
function button(k,x){
 if(viewer?.role!=="member"||viewer.trial)return "";about.set(k,x);if(about.size>400)about.delete(about.keys().next().value);
 return '<button type="button" class="rp qa'+(mine()[k]?" on":"")+'" data-qa="'+attr(k)+'">'+ic("chat",13)+S(label(k))+'</button>';
}
/* ---------- one question, as both sides see it ---------- */
const topic=(r,small)=>'<div class="qa-topic" translate="no" data-no-furi><p>'+esc(cut(r.q,small?120:600))+'</p>'+(!small&&r.o?.length?'<ol>'+r.o.map((o,i)=>'<li'+(i===r.a?' class="right"':'')+'>'+esc(o)+'</li>').join("")+'</ol>':'')+'</div>';
const talk=(r,f)=>'<div class="qa-talk" data-no-furi>'+[...(r.h||[]),[r.t,f?.t]].map(([q,a])=>'<div class="qa-q" translate="no">'+esc(q)+'</div>'+(a?'<div class="qa-a"><b>선생님</b><p translate="no">'+esc(a)+'</p></div>':'')).join("")+'</div>';
/* ---------- asking ---------- */
let cur=null;
function open(k){
 const x=about.get(k),r=mine()[k]||(x&&{q:x.q,o:x.options,a:x.answer,r:location.hash.slice(1)});if(!r)return;cur={k,x,r};const f=answer(r,viewer.fixes,k);
 if(f&&r.seen!==f.at){r.seen=f.at;persist();}
 openDialog('<form class="rp-form qa-form" data-qa-form><div class="modal-top"><h2>선생님께 질문하기</h2><button type="button" class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div>'+topic(r)+
  (r.t?talk(r,f):'')+(r.t&&!f?'<p class="muted">선생님의 답을 기다리는 중입니다.</p><div class="group"><button type="button" class="btn" data-qa-off>질문 취소</button><button type="button" class="btn primary" data-dismiss>닫기</button></div>'
  :'<label class="field"><span>'+(f?"더 물어보기":"궁금한 점")+'</span><textarea name="t" maxlength="'+MAX+'" rows="4"></textarea></label><p class="muted">이름과 함께 선생님께 전달됩니다.</p><div class="group"><button type="button" class="btn" data-dismiss>닫기</button><button class="btn primary" disabled>보내기</button></div>')+'</form>');
}
const repaint=k=>document.querySelectorAll('[data-qa="'+CSS.escape(k)+'"]').forEach(b=>{b.classList.toggle("on",!!mine()[k]);const t=b.querySelector("span");if(t)t.textContent=T8(label(k));});
function send(f){
 const t=f.t.value.trim().slice(0,MAX);if(!t)return;const {k,r}=cur,all=mine(),old=Object.keys(all),a=answer(all[k],viewer.fixes,k);
 if(!all[k]&&old.length>=KEEP)delete all[old.sort((x,y)=>!!answer(all[y],viewer.fixes,y)-!!answer(all[x],viewer.fixes,x)||all[x].at-all[y].at)[0]];
 all[k]={t,q:cut(r.q,500),o:(r.o||[]).map(o=>cut(o,120)),...(r.a!=null?{a:r.a}:{}),r:String(r.r||"home").slice(0,120),at:Date.now(),...(r.t?{h:[...(r.h||[]),[r.t,a?.t||""]].slice(-3)}:{})};
 persist();closeDialog();repaint(k);toast(T8("선생님께 질문을 보냈습니다."));if(location.hash==="#asks")render(false);
}
document.addEventListener("input",e=>{const f=e.target.closest?.("[data-qa-form]");if(f)f.querySelector("button.primary").disabled=!f.t.value.trim();const c=e.target.closest?.("[data-qa-id]");if(c)drafts.set(c.dataset.qaId,e.target.value);});
document.addEventListener("submit",e=>{const f=e.target.closest?.("[data-qa-form]");if(f){e.preventDefault();if(f.t)send(f);}});
const news=()=>Object.entries(mine()).map(([k,r])=>[k,r,answer(r,viewer.fixes,k)]).filter(([,r,f])=>f&&r.seen!==f.at);
/* The line on the language home when an answer has come. */
function row(){
 const n=news();if(!n.length)return "";
 return '<a class="task" href="#asks"><span class="task-icon">'+ic("chat",18)+'</span><span class="grow"><b>선생님이 답했습니다</b><small><span translate="no">'+esc(cut(n[0][1].t,50))+'</span>'+(n.length>1?' · '+S("그 밖에 "+(n.length-1)+"개"):'')+'</small></span>'+ic("chev",15)+'</a>';
}
function own(){
 const l=Object.entries(mine()).filter(([,r])=>r?.t).sort((a,b)=>b[1].at-a[1].at);
 const h='<div class="lx-top"><a href="#home">'+ic("left",15)+'홈</a></div>'+pageHead("내 질문","문제나 문법 옆의 '질문하기'를 누르면 선생님께 물어볼 수 있습니다.");
 const html=h+(l.length?'<div class="rp-list">'+l.map(([k,r])=>{const f=answer(r,viewer.fixes,k);return '<article class="panel qa-card"><header><a href="#'+attr(r.r||"home")+'">'+S("문제로 가기")+'</a><small>'+esc(day(r.at))+'</small></header>'+topic(r,1)+talk(r,f)+'<div class="group">'+(f?'<button type="button" class="btn" data-qa="'+attr(k)+'">더 물어보기</button>':'<span class="muted">선생님의 답을 기다리는 중입니다.</span>')+'</div></article>';}).join("")+'</div>':'<section class="panel empty-panel"><span>'+ic("chat",32)+'</span><h2>아직 보낸 질문이 없습니다</h2></section>');
 /* Read once shown. */
 const n=news();if(n.length)setTimeout(()=>{for(const [,r,f] of n)r.seen=f.at;persist();});
 return html;
}
/* ---------- the teacher ---------- */
let people=null,failed=false,tab="new";const drafts=new Map(),again=new Set();
const waiting=m=>Object.entries(m.study?.asks||{}).filter(([k,r])=>r.t&&!answer(r,m.fixes,k));
const count=l=>l.filter(m=>m.status==="approved").reduce((n,m)=>n+waiting(m).length,0);
async function load(){
 try{people=(await PolyglotAccount.members()).filter(m=>m.status==="approved");failed=false;}catch(e){console.warn(e);people=[];failed=true;}
 globalThis.PolyglotDesk?.set({q:count(people)});if(location.hash==="#asks")render(false);
}
const items=()=>people.flatMap(m=>Object.entries(m.study?.asks||{}).filter(([,r])=>r.t).map(([k,r])=>({m,k,r,id:m.id+"|"+k,f:answer(r,m.fixes,k)})));
function card({m,k,r,f,id}){
 const edit=!f||again.has(id);
 return '<article class="panel qa-card"><header><div class="grow"><b translate="no">'+esc(m.name)+'</b></div><small>'+esc(day(r.at))+'</small></header><details class="bk-trans" open><summary>'+S("물어본 문제")+'</summary>'+topic(r)+'<a class="text-link" href="#'+attr(r.r||"home")+'">'+S("문제로 가기")+ic("arrow",13)+'</a></details>'+talk(r,edit?null:f)+
  (edit?'<label class="tl-field" data-qa-id="'+attr(id)+'"><span class="micro">답변</span><textarea rows="4" maxlength="1500">'+esc(drafts.get(id)??f?.t??"")+'</textarea></label><div class="group"><button type="button" class="btn primary" data-qa-give="'+attr(id)+'">답변 보내기</button></div>'
  :'<div class="group"><button type="button" class="btn" data-qa-again="'+attr(id)+'">답변 고치기</button></div>')+'</article>';
}
function page(){
 if(!staff())return own();
 const top='<div class="lx-top"><a href="#homework">'+ic("left",15)+'숙제 관리</a></div>'+pageHead("학생 질문","학생이 문제나 문법을 보다가 보낸 질문에 답합니다.");
 if(!people){load();return top+'<section class="panel"><p class="empty-small">질문을 불러오는 중입니다…</p></section>';}
 if(failed)return top+'<section class="panel"><p class="empty-small">질문을 불러오지 못했습니다.</p><button type="button" class="btn" data-qa-load>다시 시도</button></section>';
 const all=items(),now=all.filter(i=>!i.f).sort((a,b)=>a.r.at-b.r.at),old=all.filter(i=>i.f).sort((a,b)=>b.f.at-a.f.at),show=tab==="new"?now:old;
 return top+'<div class="tabbar rp-tabs">'+[["new","기다리는 질문",now.length],["old","답한 질문",old.length]].map(([k,t,n])=>'<button type="button" data-qa-tab="'+k+'" class="'+(tab===k?"on":"")+'" aria-pressed="'+(tab===k)+'">'+S(t)+' '+n+'</button>').join("")+'</div>'+
  (show.length?'<div class="rp-list">'+show.map(card).join("")+'</div>':'<section class="panel empty-panel"><span>'+ic("chat",32)+'</span><h2>'+(tab==="new"?"기다리는 질문이 없습니다":"답한 질문이 없습니다")+'</h2></section>');
}
function notice(l){const n=count(l);return '<a class="panel rp-line'+(n?" hot":"")+'" href="#asks">'+ic("chat",18)+'<span class="grow"><b>학생 질문</b><small>'+S(n?"기다리는 질문 "+n+"개":"기다리는 질문이 없습니다")+'</small></span>'+ic("chev",15)+'</a>';}
async function give(b){
 const i=items().find(i=>i.id===b.dataset.qaGive),t=(drafts.get(i?.id)??i?.f?.t??"").trim();if(!i)return;if(!t){toast(T8("답변을 써 주세요."));return;}
 b.disabled=true;const f={t:t.slice(0,1500),at:Date.now()};
 /* Answers to questions the learner no longer keeps are dropped, so the member document stays small. */
 const drop=Object.keys(i.m.fixes||{}).filter(k=>k.startsWith(ID)&&!i.m.study.asks[k.slice(ID.length)]);
 try{await PolyglotAccount.setField(i.m.id,["fixes",ID+i.k],f);for(const k of drop){await PolyglotAccount.setField(i.m.id,["fixes",k],null);delete i.m.fixes[k];}
  (i.m.fixes||(i.m.fixes={}))[ID+i.k]=f;drafts.delete(i.id);again.delete(i.id);globalThis.PolyglotDesk?.set({q:count(people)});toast(T8("답변을 보냈습니다."));render(false);}
 catch(e){console.warn(e);b.disabled=false;toast(T8(e?.code==="permission-denied"?"답변을 보낼 권한이 아직 설정되지 않았습니다. 관리자에게 문의하세요.":"답변을 보내지 못했습니다. 다시 시도해 주세요."));}
}
document.addEventListener("click",e=>{
 const c=s=>e.target.closest?.(s),b=c("[data-qa]");if(b){e.preventDefault();e.stopPropagation();open(b.dataset.qa);return;}
 if(c("[data-qa-off]")){const {k,r}=cur;/* what was asked and answered before stays */if(r.h?.length){const [q,a]=r.h.at(-1);mine()[k]={...r,t:q,at:viewer.fixes?.[ID+k]?.at||r.at,h:r.h.slice(0,-1)};if(!a)delete mine()[k];}else delete mine()[k];persist();closeDialog();repaint(k);toast(T8("질문을 취소했습니다."));if(location.hash==="#asks")render(false);return;}
 const t=c("[data-qa-tab]");if(t){tab=t.dataset.qaTab;render(false);return;}
 if(c("[data-qa-load]")){people=null;render(false);return;}
 const g=c("[data-qa-give]");if(g){give(g);return;}
 const a=c("[data-qa-again]");if(a){again.add(a.dataset.qaAgain);render(false);}
});
addEventListener("hashchange",()=>{if(location.hash==="#asks"&&staff())people=null;});
globalThis.PolyglotAsk={button,row,page,notice,count,draft:()=>drafts.size>0,refresh:()=>document.querySelectorAll("[data-qa]").forEach(b=>repaint(b.dataset.qa))};
})();
