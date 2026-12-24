"use strict";
/* Written work corrected by a teacher. The learner sends a text from the writing practice (plus.js); the teacher sends
   back a corrected text and a comment, and the changes are shown word by word.
     PolyglotFix.box(lang, level, task, draft)   the panel under a writing task
     #fixes                                      the teacher's list of texts
   The learner writes only to their own state: state.sent["<lang>/<task>"] = {t: text, l: level, n: title, at: time, seen: time}.
   The answer is in the learner's member document, written by the teacher or the admin:
     members/{uid}.fixes["<lang>/<task>"] = {t: corrected text, m: comment, at: time}. It counts for the text sent before it. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},KEEP=20,MAX=4000;
const sent=()=>state.sent||(state.sent={}),staff=()=>viewer.role==="owner"||viewer.role==="teacher";
const answer=(s,fixes,k)=>{const f=fixes?.[k];return s&&f&&f.at>=s.at?f:null;};
const day=t=>todayKey(new Date(t));
/* ---------- what changed ---------- */
/* Words for Korean and English, single letters for Japanese and Chinese. Returns [[-1|0|1, text], …]. */
function diff(lang,a,b){
 const cut=t=>lang==="ja"||lang==="zh"?[...t]:t.match(/\s+|[^\s]+/g)||[],x=cut(a),y=cut(b);let p=0,q=0;
 while(p<x.length&&p<y.length&&x[p]===y[p])p++;
 while(q<x.length-p&&q<y.length-p&&x[x.length-1-q]===y[y.length-1-q])q++;
 const m=x.slice(p,x.length-q),n=y.slice(p,y.length-q),w=n.length+1,L=new Uint16Array((m.length+1)*w),mid=[];
 for(let i=m.length-1;i>=0;i--)for(let j=n.length-1;j>=0;j--)L[i*w+j]=m[i]===n[j]?L[(i+1)*w+j+1]+1:Math.max(L[(i+1)*w+j],L[i*w+j+1]);
 let i=0,j=0,del="",add="";const flush=()=>{if(del)mid.push([-1,del]);if(add)mid.push([1,add]);del=add="";};
 while(i<m.length||j<n.length){
  if(i<m.length&&j<n.length&&m[i]===n[j]){/* a space between two changed words belongs to the change */
   if((del||add)&&/^\s+$/.test(m[i])&&(i+1<m.length&&j+1<n.length&&m[i+1]!==n[j+1])){del+=m[i];add+=n[j];}else{flush();mid.push([0,m[i]]);}i++;j++;}
  else if(j>=n.length||i<m.length&&L[(i+1)*w+j]>=L[i*w+j+1])del+=m[i++];else add+=n[j++];}
 flush();return [[0,x.slice(0,p).join("")],...mid,[0,x.slice(x.length-q).join("")]].filter(v=>v[1]);
}
const marked=(lang,a,b)=>'<div class="fx-text" lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+(a===b?esc(a):diff(lang,a,b).map(([k,t])=>k<0?'<del>'+esc(t)+'</del>':k?'<ins>'+esc(t)+'</ins>':esc(t)).join(""))+'</div>';
const legend='<p class="fx-key" aria-hidden="true"><del>지운 말</del> <ins>고친 말</ins></p>';
const reply=(lang,s,f)=>(f.t&&f.t!==s.t?legend+marked(lang,s.t,f.t):'<p class="fx-good">'+ic("check",15)+S("고칠 곳이 없습니다")+'</p>'+marked(lang,s.t,s.t))+(f.m?'<div class="fx-say"><b>선생님 의견</b><p translate="no" data-no-furi>'+esc(f.m)+'</p></div>':'');
/* ---------- the learner ---------- */
let cur=null;
function box(lang,level,x,draft){
 const k=lang+"/"+x.id,s=sent()[k],f=answer(s,viewer.fixes,k),same=s&&s.t===draft.trim();cur={k,lang,level,x};
 if(f&&s.seen!==f.at){s.seen=f.at;setTimeout(persist);}
 const btn=(t,main)=>'<button type="button" class="btn'+(main?" primary":"")+'" data-fx="send">'+t+'</button>';
 return '<section class="panel bk-sec fx" id="fx-box"><div class="bk-sec-head"><h2>'+ic("pen",18)+'선생님 첨삭</h2>'+(s?'<span class="tag">'+(f?"첨삭 도착":"기다리는 중")+'</span>':'')+'</div>'+
  (f?reply(lang,s,f)+'<div class="group">'+btn("고쳐서 다시 보내기")+'</div>'
  :s?'<p>'+S(day(s.at)+"에 보냈습니다.")+' <span>선생님이 고치면 여기에 나타납니다.</span></p><div class="group"><button type="button" class="btn" data-fx="undo">보내기 취소</button>'+btn("지금 글로 다시 보내기")+'</div>'
  :'<p>'+(globalThis.PolyglotLock?.given()?'숙제입니다. 다 쓴 글을 선생님께 보내야 완료됩니다.':'다 쓴 글을 보내면 선생님이 고친 글과 의견을 돌려줍니다.')+'</p><div class="group">'+btn("선생님께 보내기",globalThis.PolyglotLock?.given())+'</div>')+'</section>';
}
/* For a row of the task list. */
const tag=(lang,x)=>{const k=lang+"/"+x.id,s=sent()[k];return s?answer(s,viewer.fixes,k)?'<em class="tl-pct">첨삭 도착</em>':'<em class="tl-pct">첨삭 기다리는 중</em>':"";};
const fresh=()=>Object.entries(sent()).filter(([k,s])=>{const f=answer(s,viewer.fixes,k);return f&&s.seen!==f.at;});
/* The line on the language home when a corrected text has come. */
function row(){
 const n=fresh();if(!n.length)return "";const [k,s]=n[0],[lang,id]=k.split("/");
 return '<a class="task" href="#'+(s.rec?PolyglotRecord.routeOf(k):"write/"+lang+"/"+s.l+"/"+id)+'"><span class="task-icon">'+ic(s.rec?"mic":"pen",18)+'</span><span class="grow"><b>'+(s.rec?"녹음에 답이 왔습니다":"첨삭이 도착했습니다")+'</b><small>'+S(s.n)+(n.length>1?' · '+S("그 밖에 "+(n.length-1)+"개"):'')+'</small></span>'+ic("chev",15)+'</a>';
}
function send(){
 const {k,level,x}=cur,t=(state.plus?.["write/"+k]?.t||"").trim().slice(0,MAX),s=sent()[k];
 if(t.length<5){toast(T8("먼저 글을 써 주세요."));return;}
 if(s&&s.t===t){toast(T8("보낸 글과 같습니다. 고친 뒤에 보내 주세요."));return;}
 const all=sent(),old=Object.keys(all).filter(x=>!all[x].rec);if(!s&&old.length>=KEEP)delete all[old.sort((a,b)=>all[a].at-all[b].at)[0]];
 all[k]={t,l:level,n:x.t,at:Date.now()};activity();render(false);toast(T8("선생님께 보냈습니다."));
}
/* ---------- the teacher ---------- */
let people=null,failed=false,tab="new";const TASKS={},form=new Map(),again=new Set();
const waiting=m=>Object.entries(m.sent||{}).filter(([k,s])=>s?.t&&!answer(s,m.fixes,k));
async function load(){
 try{people=(await PolyglotAccount.members()).filter(m=>m.status==="approved");failed=false;drafts();}catch(e){console.warn(e);people=[];failed=true;}
 await Promise.all([...new Set(people.flatMap(m=>Object.keys(m.sent||{}).map(k=>k.split("/")[0])))].filter(l=>!TASKS[l]).map(l=>fetch("plus/write-"+l+".json").then(r=>r.json()).then(d=>{TASKS[l]=d;}).catch(()=>{})));
 globalThis.PolyglotDesk?.set({t:count(people)});if(location.hash==="#fixes")render(false);
}
/* A text without a mistake goes back with one press; the button says so. */
const giveText=(i,v)=>i.s.rec?v.m.trim()?"의견 보내기":"잘 읽었다고 보내기":v.t.trim()===i.s.t&&!v.m.trim()?"고칠 곳 없음으로 보내기":"첨삭 보내기";
/* A correction under way is kept on this device until it is sent: the page may be left or loaded again. */
const DRAFT="polyglot-fix-drafts",save=()=>{try{form.size?localStorage.setItem(DRAFT,JSON.stringify({id:viewer.id,l:[...form]})):localStorage.removeItem(DRAFT);}catch{}};
function drafts(){try{const d=JSON.parse(localStorage.getItem(DRAFT));if(d?.id===viewer.id)for(const [k,v] of d.l)if(!form.has(k))form.set(k,v);}catch{}
 const all=new Map(items().map(i=>[i.id,i]));for(const k of [...form.keys()]){const i=all.get(k);if(!i||form.get(k).of&&form.get(k).of!==i.s.at)form.delete(k);else if(i.f)again.add(k);}}
const items=()=>people.flatMap(m=>Object.entries(m.sent||{}).filter(([,s])=>s?.t).map(([k,s])=>({m,k,s,id:m.id+"|"+k,f:answer(s,m.fixes,k)})));
function card(i){
 const {m,k,s,f,id}=i,[lang,no]=k.split("/"),x=TASKS[lang]?.find(x=>x.id===no),edit=!f||again.has(id),v=form.get(id)||{t:f?.t||s.t,m:f?.m||""};
 const p=t=>t.split("\n").map(l=>'<p lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+esc(l)+'</p>').join("");
 return '<article class="panel fx-card" data-fx-id="'+attr(id)+'"><header><div class="grow"><b translate="no">'+esc(m.name)+'</b><small>'+S(LMETA[lang]?.name||"")+' '+S(globalThis.PolyglotBook?.label(lang,s.l)||s.l)+' · '+S(s.n||"")+'</small></div><small>'+esc(day(s.at))+'</small></header>'+
  (x?'<details class="bk-trans"><summary>문제와 모범 답안 보기</summary><div class="bk-passage pl-text">'+p(x.p)+'</div>'+(x.data?'<table class="pl-table" lang="'+ATTR[lang]+'" translate="no">'+x.data.map((r,i)=>'<tr>'+r.map((v,j)=>(i&&j?'<td>':'<th>')+esc(v)+(i&&j?'</td>':'</th>')).join("")+'</tr>').join("")+'</table>':'')+'<h3>모범 답안</h3><div class="bk-passage pl-text">'+p(x.m||"")+'</div></details>':'')+
  (s.rec?PolyglotRecord.player(m.id,k)+'<details class="bk-trans"><summary>읽은 글 보기</summary><div class="bk-passage pl-text">'+p(s.t)+'</div></details>'+
   (edit?'<label class="tl-field"><span class="micro">의견</span><textarea data-fx-in="m" rows="3" maxlength="1000">'+esc(v.m)+'</textarea></label><div class="group">'+(f?'<button type="button" class="btn" data-fx="close">닫기</button>':'')+'<button type="button" class="btn primary" data-fx="give">'+S(giveText(i,v))+'</button></div>'
   :PolyglotRecord.said(f)+'<div class="group"><button type="button" class="btn" data-fx="again">다시 고치기</button></div>')
  :edit?'<div class="fx-src"><b>학생이 쓴 글</b><div class="fx-text" lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+esc(s.t)+'</div></div>'+
   '<label class="tl-field"><span class="micro">고친 글</span><textarea data-fx-in="t" rows="'+Math.min(14,Math.max(4,Math.ceil(s.t.length/45)+s.t.split("\n").length))+'" maxlength="'+MAX+'" lang="'+ATTR[lang]+'" spellcheck="false">'+esc(v.t)+'</textarea></label><div class="fx-live">'+(v.t!==s.t?legend+marked(lang,s.t,v.t):'')+'</div>'+
   '<label class="tl-field"><span class="micro">의견</span><textarea data-fx-in="m" rows="3" maxlength="1000">'+esc(v.m)+'</textarea></label><div class="group">'+(f?'<button type="button" class="btn" data-fx="close">닫기</button>':'')+'<button type="button" class="btn primary" data-fx="give">'+S(giveText(i,v))+'</button></div>'
  :reply(lang,s,f)+'<div class="group"><button type="button" class="btn" data-fx="again">다시 고치기</button></div>')+'</article>';
}
function page(){
 if(!staff())return home();
 const top='<div class="lx-top"><a href="#homework">'+ic("left",15)+'숙제 관리</a></div>'+pageHead("쓰기 첨삭","학생이 보낸 글을 고쳐서 돌려줍니다. 고친 곳은 학생 화면에 색으로 표시됩니다.");
 if(!people){load();return top+'<section class="panel"><p class="empty-small">학생이 보낸 글을 불러오는 중입니다…</p></section>';}
 if(failed)return top+'<section class="panel"><p class="empty-small">학생이 보낸 글을 불러오지 못했습니다.</p><button type="button" class="btn" data-fx="load">다시 시도</button></section>';
 const all=items(),now=all.filter(i=>!i.f).sort((a,b)=>a.s.at-b.s.at),old=all.filter(i=>i.f).sort((a,b)=>b.f.at-a.f.at),show=tab==="new"?now:old;
 return top+'<div class="tabbar rp-tabs">'+[["new","기다리는 글",now.length],["old","돌려준 글",old.length]].map(([k,t,n])=>'<button type="button" data-fx-tab="'+k+'" class="'+(tab===k?"on":"")+'" aria-pressed="'+(tab===k)+'">'+S(t)+' '+n+'</button>').join("")+'</div>'+
  (show.length?'<div class="rp-list">'+show.map(card).join("")+'</div>':'<section class="panel empty-panel"><span>'+ic("pen",32)+'</span><h2>'+(tab==="new"?"기다리는 글이 없습니다":"돌려준 글이 없습니다")+'</h2></section>');
}
/* The line on the homework and member pages. */
const count=members=>members.filter(m=>m.status==="approved").reduce((n,m)=>n+waiting(m).length,0);
function notice(members){const n=count(members);return '<a class="panel rp-line'+(n?" hot":"")+'" href="#fixes">'+ic("pen",18)+'<span class="grow"><b>쓰기 첨삭</b><small>'+S(n?"기다리는 글 "+n+"개":"기다리는 글이 없습니다")+'</small></span>'+ic("chev",15)+'</a>';}
async function give(b,i){
 const v=form.get(i.id)||{t:i.f?.t||i.s.t,m:i.f?.m||""},t=v.t.trim(),m=v.m.trim();
 if(!t){toast(T8("고친 글을 써 주세요."));return;}
 b.disabled=true;const f={t,m,at:Date.now()};
 /* Answers to texts the learner no longer keeps are dropped, so the member document stays small. */
 const drop=Object.keys(i.m.fixes||{}).filter(k=>!k.startsWith("ask:")&&!i.m.sent[k]);/* ask:… are answers to questions (ask.js) */
 try{await PolyglotAccount.setField(i.m.id,["fixes",i.k],f);for(const k of drop){await PolyglotAccount.setField(i.m.id,["fixes",k],null);delete i.m.fixes[k];}
  (i.m.fixes||(i.m.fixes={}))[i.k]=f;form.delete(i.id);again.delete(i.id);toast(T8("첨삭을 보냈습니다."));globalThis.PolyglotDesk?.set({t:count(people)});save();render(false);}
 catch(e){console.warn(e);b.disabled=false;toast(T8(e?.code==="permission-denied"?"첨삭을 보낼 권한이 아직 설정되지 않았습니다. 관리자에게 문의하세요.":"첨삭을 보내지 못했습니다. 다시 시도해 주세요."));}
}
document.addEventListener("click",e=>{
 const tb=e.target.closest?.("[data-fx-tab]");if(tb){tab=tb.dataset.fxTab;render(false);return;}
 const b=e.target.closest?.("[data-fx]");if(!b)return;const k=b.dataset.fx,c=b.closest("[data-fx-id]"),i=c&&items().find(i=>i.id===c.dataset.fxId);
 if(k==="send")send();else if(k==="undo"){delete sent()[cur.k];persist();render(false);toast(T8("보내기를 취소했습니다."));}
 else if(k==="load"){people=null;render(false);}
 else if(k==="again"){again.add(i.id);render(false);}else if(k==="close"){again.delete(i.id);form.delete(i.id);save();render(false);}
 else if(k==="give")give(b,i);
});
let live=0;
document.addEventListener("input",e=>{
 const a=e.target.dataset?.fxIn;if(!a)return;const c=e.target.closest("[data-fx-id]"),i=items().find(i=>i.id===c.dataset.fxId),v=form.get(i.id)||{t:i.f?.t||i.s.t,m:i.f?.m||""};v[a]=e.target.value;v.of=i.s.at;form.set(i.id,v);save();{const g=c.querySelector("[data-fx=give] span");if(g)g.textContent=T8(giveText(i,v));}
 if(a==="t"){clearTimeout(live);live=setTimeout(()=>{c.querySelector(".fx-live").innerHTML=v.t!==i.s.t?legend+marked(i.k.split("/")[0],i.s.t,v.t):"";},250);}
});
addEventListener("hashchange",()=>{if(location.hash==="#fixes"&&viewer&&staff())people=null;});
globalThis.PolyglotFix={box,tag,row,page,notice,count,diff};
})();
