"use strict";
/* What waits for the site owner, on the home page and in the menu: sign-ups, learners to place and reported questions on "회원
   관리", texts to correct on "숙제 관리". Teachers see the texts to correct.
   The members are read once after the page has settled and at most once an hour (the counts are kept on the device, as the
   learners' records are large); the member pages hand over what they have read (take). */
(()=>{
let got=null,at=0,busy=false;const OLD=36e5,KEY="polyglot-desk",S=t=>'<span>'+esc(t)+'</span>',owner=()=>typeof viewer!=="undefined"&&viewer?.role==="owner",staff=()=>owner()||typeof viewer!=="undefined"&&viewer?.role==="teacher";
function take(all){
 got=!owner()?{p:0,t:globalThis.PolyglotFix?.count?.(all)||0,r:0,l:0}:{p:all.filter(m=>m.status==="pending").length,t:globalThis.PolyglotFix?.count?.(all)||0,r:globalThis.PolyglotReport?.count?.(all)||0,l:typeof memberPlaced==="function"?all.filter(m=>memberPlaced(m).length).length:0};at=Date.now();keep();draw();
}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({got,at,id:viewer.id}));}catch{}};
/* One of the numbers has changed on its own page: {t: texts} or {r: reports}. */
function set(x){if(!staff()||!got)return;Object.assign(got,x);keep();draw();}
try{const k=JSON.parse(localStorage.getItem(KEY));if(k?.got){got=k.got;at=k.at;got.id=k.id;}}catch{}
const count=k=>!got||got.id&&got.id!==viewer?.id?0:k==="admin"?got.p+got.r+(got.l||0):k==="homework"?got.t:got.p+got.t+got.r+(got.l||0);
async function look(){
 if(!staff()||busy||Date.now()-at<OLD||document.hidden||navigator.connection?.saveData)return;busy=true;
 try{take(await PolyglotAccount.members());}catch(e){console.warn(e);at=Date.now();}busy=false;
}
/* One line above the learner's own page; nothing when nothing waits. */
function row(){
 if(!staff()||!count())return "";const one=got.p||got.l?"admin":got.t&&!got.r?"fixes":got.r&&!got.t?"reports":"admin";
 return '<a class="panel rp-line hot dk-line" href="#'+one+'">'+ic("list",18)+'<span class="grow"><b>확인할 일이 있습니다</b><small>'+[[got.p,"가입 신청 "+got.p+"명"],[got.l,"급수를 열어 줄 학생 "+got.l+"명"],[got.t,"첨삭할 글 "+got.t+"개"],[got.r,"신고된 문제 "+got.r+"개"]].filter(x=>x[0]).map(x=>S(x[1])).join(" · ")+'</small></span>'+ic("chev",15)+'</a>';
}
const badge=k=>{const n=count(k);return '<em class="nav-badge" data-desk="'+k+'"'+(n?'':' hidden')+'>'+(n>99?"99+":n)+'</em>';};
function draw(){
 document.querySelectorAll("[data-desk]").forEach(b=>{b.outerHTML=badge(b.dataset.desk);});
 const box=document.querySelector("#dk");if(box)box.innerHTML=row();
}
const later=()=>setTimeout(look,2500);
addEventListener("hashchange",later);document.addEventListener("visibilitychange",()=>{if(!document.hidden)later();});later();
globalThis.PolyglotDesk={take,set,badge,place:()=>staff()?'<div id="dk">'+row()+'</div>':""};
})();
