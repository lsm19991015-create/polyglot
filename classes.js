"use strict";
/* Classes and notices (#classes, the admin only).
   members/{uid}.groups = ["월수반", …]   the classes a learner is in; a class exists while someone is in it, and the admin's
                                          own state.classes keeps the names of classes that are still empty
   members/{uid}.notice = {t, at, g}      the notice shown on the learner's home until they close it (state.noticeSeen = at) */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x;
let people=null,failed=false,busy=false;const open=new Set(),picking=new Set(),form={t:"",g:""};let month=todayKey().slice(0,7);
const names=()=>[...new Set([...(state.classes||[]),...(people||[]).flatMap(m=>m.groups||[])])].sort((a,b)=>a.localeCompare(b,"ko"));
const inside=g=>people.filter(m=>!g||m.groups?.includes(g));
async function load(){try{people=(await PolyglotAccount.members()).filter(m=>m.status==="approved"&&m.id!==viewer.id).sort((a,b)=>a.name.localeCompare(b.name,"ko"));failed=false;}catch(e){console.warn(e);people=[];failed=true;}if(location.hash==="#classes")render(false);}
/* Writes one field for several members; true when all were saved. */
async function save(list,field,value){
 if(busy)return false;busy=true;let ok=true;
 const r=await Promise.allSettled(list.map(async m=>{const v=value(m);await PolyglotAccount.setField(m.id,[field],v);m[field]=v||undefined;}));
 if(r.some(x=>x.status==="rejected")){ok=false;console.warn(r.find(x=>x.reason)?.reason);toast(T8("일부를 저장하지 못했습니다. 다시 시도해 주세요."));}
 busy=false;return ok;
}
/* This week at a glance: time, days, homework and the last day of each learner; the ones who studied least come first. */
function weekTable(who){
 const W=globalThis.PolyglotTime,hw=globalThis.PolyglotHomework,days=getWeek().map(d=>todayKey(d)),old=todayKey(dayShift(-7));
 const rows=who.map(m=>{const act=m.study?.activity||{},h=hw?hw.list(m.homework).map(x=>hw.status(x,m.study)):[];return {m,t:W?.week(m.study?.time)||0,d:days.filter(k=>act[k]).length,ok:h.reduce((n,s)=>n+s.done,0),all:h.reduce((n,s)=>n+s.all,0),last:Object.keys(act).sort().at(-1)||m.summary?.lastDay||""};}).sort((a,b)=>a.t-b.t||a.d-b.d||a.last.localeCompare(b.last));
 return '<div class="lt-table-wrap"><table class="lt-table cl-week"><thead><tr><th>이번 주</th><th>공부 시간</th><th>학습일</th><th>숙제</th><th>최근 학습</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row"><a href="#monthly/'+attr(r.m.id)+'" translate="no">'+esc(r.m.name)+'</a></th><td>'+(r.t?S(W.text(r.t)):'-')+'</td><td>'+S(r.d+"일")+'</td><td>'+(r.all?r.ok+' / '+r.all:'-')+'</td><td'+(r.last<old?' class="m-idle"':'')+'>'+(r.last?esc(r.last.slice(5).replace("-",".")):'<span>기록 없음</span>')+'</td></tr>').join("")+'</tbody></table></div>';
}
function groupCard(g){
 const who=inside(g);
 return '<details class="hw-row cl-row" data-cl-row="'+attr(g)+'"'+(open.has(g)?" open":"")+'><summary><b translate="no">'+esc(g)+'</b><span>'+S("학생 "+who.length+"명")+'</span></summary>'+(who.length?weekTable(who):'')+'<details class="cl-pick"'+(who.length&&!picking.has(g)?'':' open')+' data-cl-pick="'+attr(g)+'"><summary><span>학생 넣고 빼기</span>'+ic("down",14)+'</summary><div class="hw-people">'+people.map(m=>'<label><input type="checkbox" data-cl-in="'+attr(m.id)+'" data-g="'+attr(g)+'"'+(m.groups?.includes(g)?" checked":"")+'><span translate="no">'+esc(m.name)+'</span></label>').join("")+'</div></details><div class="group">'+(who.length?'<button type="button" class="btn" data-cl="print" data-g="'+attr(g)+'">'+ic("printer",15)+'<span>월간 보고서 인쇄</span></button>':'')+'<button type="button" class="btn" data-cl="drop" data-g="'+attr(g)+'">반 지우기</button></div></details>';
}
function page(){
 if(viewer.role!=="owner")return home();
 const top='<div class="lx-top"><a href="#admin">'+ic("left",15)+'회원 관리</a></div>'+pageHead("반과 공지","학생을 반으로 묶고 공지를 보냅니다. 숙제를 낼 때도 반 전체를 한 번에 고를 수 있습니다.");
 if(!people){load();return top+'<section class="panel"><p class="empty-small">학생 목록을 불러오는 중입니다…</p></section>';}
 if(failed)return top+'<section class="panel"><p class="empty-small">학생 목록을 불러오지 못했습니다.</p><button type="button" class="btn" data-cl="load">다시 시도</button></section>';
 const gs=names(),by=new Map();for(const m of people)if(m.notice?.t){const k=m.notice.at+"|"+m.notice.t;by.set(k,[...(by.get(k)||[]),m]);}
 return top+'<div class="hw"><section class="panel hw-over"><h2>반</h2>'+(gs.length?gs.map(groupCard).join(""):'<p class="empty-small">아직 만든 반이 없습니다.</p>')+
  '<form class="cl-new" data-cl-form><label class="field"><span>새 반 이름</span><input name="g" maxlength="20" required placeholder="예: 월수 저녁반"></label><button class="btn">'+ic("plusbox",16)+'<span>반 만들기</span></button></form></section>'+
  '<section class="panel hw-over"><h2>공지 보내기</h2><p class="muted">학생이 확인을 누를 때까지 첫 화면 위에 보입니다. 새 공지를 보내면 전 공지는 사라집니다.</p><label class="field"><span>내용</span><textarea id="cl-text" rows="3" maxlength="300">'+esc(form.t)+'</textarea></label>'+
  '<div class="cl-send"><label class="field"><span>받는 사람</span><select id="cl-to"><option value="">'+esc(T8("모든 학생 "+people.length+"명"))+'</option>'+gs.map(g=>'<option value="'+attr(g)+'"'+(form.g===g?" selected":"")+' translate="no">'+esc(g)+' ('+inside(g).length+')</option>').join("")+'</select></label><button type="button" class="btn primary" data-cl="send"'+(form.t.trim()?"":" disabled")+'>공지 보내기</button></div>'+
  (by.size?'<h3>지금 보이는 공지</h3><ul class="gv-given">'+[...by].sort((a,b)=>b[1][0].notice.at-a[1][0].notice.at).map(([k,ms])=>'<li><div class="grow"><b translate="no">'+esc(ms[0].notice.t)+'</b><small>'+esc(todayKey(new Date(ms[0].notice.at)))+' · '+(ms[0].notice.g?'<span translate="no">'+esc(ms[0].notice.g)+'</span> · ':'')+S("받은 학생 "+ms.length+"명")+' · '+S("확인 "+ms.filter(m=>m.noticeSeen>=m.notice.at).length+"명")+'</small></div><button type="button" class="btn" data-cl="end" data-k="'+attr(k)+'">내리기</button></li>').join("")+'</ul>':'')+'</section>'+
  '<section class="panel hw-over"><h2>월간 보고서</h2><p class="muted">학생마다 한 장씩 이어서 인쇄하거나 PDF 하나로 저장합니다.</p><div class="cl-send"><label class="field"><span>달</span><select id="cl-month">'+[0,-1,-2].map(n=>{const m=PolyglotMonthly.move(todayKey().slice(0,7),n);return '<option value="'+m+'"'+(m===month?" selected":"")+'>'+esc(T8(PolyglotMonthly.label(m)))+'</option>';}).join("")+'</select></label><button type="button" class="btn" data-cl="print" data-g=""'+(people.length?"":" disabled")+'>'+ic("printer",15)+'<span>모든 학생 인쇄</span></button></div></section></div>';
}
document.addEventListener("click",async e=>{
 const c=e.target.closest?.("[data-notice-ok]");if(c){state.noticeSeen={at:Number(c.dataset.noticeOk)};persist();c.closest(".nt").remove();return;}
 const b=e.target.closest?.("[data-cl]");if(!b)return;const k=b.dataset.cl,g=b.dataset.g;
 if(k==="load"){people=null;render(false);return;}
 if(k==="print"){PolyglotMonthly.printAll(inside(g),month);return;}
 if(k==="drop"){if(!confirm(T8("이 반을 지울까요? 학생과 학습 기록은 그대로 남습니다.")))return;if(await save(inside(g),"groups",m=>{const a=m.groups.filter(x=>x!==g);return a.length?a:null;})){state.classes=(state.classes||[]).filter(x=>x!==g);if(form.g===g)form.g="";persist();toast(T8("반을 지웠습니다."));}}
 if(k==="send"){const to=inside(form.g),n={t:form.t.trim(),at:Date.now(),...(form.g?{g:form.g}:{})};if(!n.t)return;if(!to.length){toast(T8("받을 학생이 없습니다."));return;}b.disabled=true;if(await save(to,"notice",()=>n)){form.t="";toast(T8("공지를 보냈습니다."));}}
 if(k==="end"){const to=people.filter(m=>m.notice&&m.notice.at+"|"+m.notice.t===b.dataset.k);if(await save(to,"notice",()=>null))toast(T8("공지를 내렸습니다."));}
 render(false);
});
document.addEventListener("change",async e=>{
 const i=e.target.closest?.("[data-cl-in]");if(e.target.id==="cl-to"){form.g=e.target.value;return;}if(e.target.id==="cl-month"){month=e.target.value;return;}if(!i)return;
 const m=people.find(m=>m.id===i.dataset.clIn),g=i.dataset.g,on=i.checked;if(busy){i.checked=!on;return;}
 /* An emptied class keeps its name. */
 const had=names();if(!await save([m],"groups",()=>{const a=(m.groups||[]).filter(x=>x!==g);if(on)a.push(g);return a.length?a:null;}))i.checked=!on;
 state.classes=had;persist();render(false);
});
document.addEventListener("input",e=>{if(e.target.id==="cl-text"){form.t=e.target.value;const b=document.querySelector('[data-cl="send"]');if(b)b.disabled=!form.t.trim();}});
document.addEventListener("submit",e=>{const f=e.target.closest?.("[data-cl-form]");if(!f)return;e.preventDefault();const g=f.g.value.trim().replace(/\s+/g," ");if(!g)return;if(names().includes(g)){toast(T8("같은 이름의 반이 있습니다."));return;}state.classes=[...names(),g];open.add(g);persist();render(false);toast(T8("반을 만들었습니다. 학생을 골라 넣으세요."));});
document.addEventListener("toggle",e=>{const p=e.target.dataset?.clPick;if(p!=null)e.target.open?picking.add(p):picking.delete(p);const g=e.target.dataset?.clRow;if(g!=null)e.target.open?open.add(g):open.delete(g);},true);
addEventListener("hashchange",()=>{if(location.hash==="#classes")people=null;});
/* The notice on the learner's home. */
const banner=()=>{const n=viewer.notice;return n?.t&&!(state.noticeSeen?.at>=n.at)?'<section class="panel nt" role="status">'+ic("info",18)+'<div class="grow"><small>'+S("공지")+' · '+esc(todayKey(new Date(n.at)))+'</small><p translate="no" data-no-furi>'+esc(n.t)+'</p></div><button type="button" class="btn" data-notice-ok="'+n.at+'">확인</button></section>':"";};
const line=()=>'<a class="panel rp-line" href="#classes">'+ic("list",18)+'<span class="grow"><b>반과 공지</b><small>학생을 반으로 묶고 공지를 보냅니다</small></span>'+ic("chev",15)+'</a>';
globalThis.PolyglotClasses={draft:()=>!!form.t.trim(),page,banner,line};
})();
