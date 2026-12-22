"use strict";
/* Missed questions the admin enters for a member by number (회원 관리 → 레벨 → 틀린 문제 넣기), for tests taken before answers
   were stored. The admin writes only the numbers, in members/{uid}.missed.<key>={t:"book/ko/TOPIK2/t1",q:[6,8],at};
   the member's own page turns them into review cards at sign-in or at once (states/{uid} is writable by its owner only).
   What was already turned into cards is kept in state.settings.given, so numbers taken out later remove their cards. */
(()=>{
const keyOf=t=>t.replace(/\//g,"_"),TEST=/^(book\/\w+\/\w+\/t\d+|lt\/\w+\/\w+\/r\d+)$/;
const cardBase=t=>"q:"+t.replace(/\/r(\d+)$/,"/$1")+"#";
const books=()=>globalThis.PolyglotBookIndex||{},lts=()=>globalThis.PolyglotLTIndex||{};
const known=t=>{const [,l,lv,no]=t.split("/"),k=Number(no?.slice(1));return TEST.test(t)&&k>0&&k<=(t.startsWith("book")?books()[l+"/"+lv]?.tests||0:lts()[l+"/"+lv]||0);};
/* The questions of a test, numbered as on its page: [no, question, its passage]. */
const loading={};
async function questions(t){
 const [kind,l,lv,no]=t.split("/"),book=kind==="book",data=()=>book?globalThis.PolyglotBook.data(l,lv):(globalThis.PolyglotLTData||{})[l+"/"+lv];
 if(!data())await (loading[kind+l+lv]??=new Promise((ok,fail)=>{const s=document.createElement("script");s.src=(book?"book-":"lt-")+l+"-"+lv+".js?v="+(book?books()[l+"/"+lv].units:lts()[l+"/"+lv]);s.onload=ok;s.onerror=()=>{delete loading[kind+l+lv];s.remove();fail(Error("load"));};document.head.append(s);}));
 const test=book?data()?.tests.find(x=>x.no===no):data()?.[Number(no.slice(1))-1];if(!test)throw Error("no test");
 let n=0;return test.sections.flatMap(s=>s.exercises.map(x=>[++n,x,s.passages?.[x.passage]?.text]));
}
/* ---------- the member's side ---------- */
let busy=false,again=false;
async function apply(){
 if(!viewer||!globalThis.PolyglotWrong)return;if(busy){again=true;return;}busy=true;let made=0,changed=false;
 for(const [k,g] of Object.entries(viewer.missed||{})){
  const done=state.settings.given||(state.settings.given={});if(!g||!known(g.t||"")||!Array.isArray(g.q)||done[k]?.at===g.at)continue;
  const old=done[k]?.q||[];let add=g.q.filter(n=>!old.includes(n));
  if(add.length)try{const all=await questions(g.t);add=all.filter(([n])=>add.includes(n));}catch{continue;}
  for(const n of old)if(!g.q.includes(n))delete state.cards[cardBase(g.t)+n];
  made+=PolyglotWrong.addTest(g.t.split("/")[1],g.t,add,made);state.settings.given[k]={at:g.at,q:g.q};changed=true;
 }
 busy=false;
 if(changed){persist();if(/^#?(home|review.*)?$/.test(location.hash)&&!document.querySelector(".rv-card"))render(false);if(made)toast("틀린 문제 "+made+"개를 복습에 넣었습니다.");}
 if(again){again=false;apply();}
}
/* ---------- the admin's side ---------- */
const T=x=>globalThis.PolyglotI18n?PolyglotI18n.tr(x):x;
const nums=v=>[...new Set((String(v).match(/\d+/g)||[]).map(Number))].sort((a,b)=>a-b);
function tests(m){
 const out=[],taken=(r,s,n)=>r?{score:s+"/"+n,d:r.d||""}:{};
 for(const [k,b] of Object.entries(books()))for(let i=1;i<=b.tests;i++){const r=m.study?.book?.[k+"/t"+i],ok=r?.n?r:null;out.push({t:"book/"+k+"/t"+i,g:b.title,name:"모의고사 "+i,...taken(ok,r?.s,r?.n)});}
 for(const l of LANG_CODES)for(const x of globalThis.PolyglotLT?.tests(l)||[])for(let i=1;i<=(lts()[l+"/"+x.id]||0);i++){const r=(m.study?.lt?.[l+"/"+x.id]||[]).filter(r=>r.n===i).slice(-1)[0];out.push({t:"lt/"+l+"/"+x.id+"/r"+i,g:x.name,name:"제"+i+"회",...taken(r,r?.total,r?.max)});}
 return out;
}
function form(index,m,open){
 const all=tests(m),mine=all.filter(x=>x.score).sort((a,b)=>b.d.localeCompare(a.d)),groups=[...new Set(all.map(x=>x.g))];
 const opt=(x,full)=>'<option value="'+attr(x.t)+'">'+esc((full?T(x.g)+" · ":"")+T(x.name)+(x.score?" · "+x.score:""))+'</option>';
 const given=Object.entries(m.missed||{}).filter(([,g])=>g?.q?.length);
 return '<details class="gv" data-gv="'+index+'"'+(open?' open':'')+'><summary>틀린 문제 넣기</summary><p class="muted">예전에 본 시험의 틀린 문제 번호를 넣으면 이 회원의 복습 카드로 들어갑니다.</p>'+
  '<label><span>시험</span><select data-gv-test><option value="">시험 고르기</option>'+(mine.length?'<optgroup label="이 회원이 본 시험">'+mine.map(x=>opt(x,true)).join("")+'</optgroup>':'')+groups.map(g=>'<optgroup label="'+attr(g)+'">'+all.filter(x=>x.g===g).map(x=>opt(x)).join("")+'</optgroup>').join("")+'</select></label>'+
  '<label><span>틀린 문제 번호</span><input data-gv-nums inputmode="text" autocomplete="off" placeholder="6, 8, 9" disabled></label><div class="gv-list" aria-live="polite"></div><button type="button" class="btn primary" data-gv-save disabled>복습에 넣기</button>'+
  (given.length?'<ul class="gv-given">'+given.map(([k,g])=>{const x=all.find(x=>x.t===g.t);return '<li><div class="grow"><b>'+(x?'<span>'+esc(x.g)+'</span> · <span>'+esc(x.name)+'</span>':esc(g.t))+'</b><small><span>넣은 번호</span> '+g.q.join(", ")+'</small></div><button type="button" class="btn" data-gv-off="'+attr(k)+'">빼기</button></li>';}).join("")+'</ul>':'')+'</details>';
}
/* Shows the questions behind the numbers, so that a wrong test or number is noticed before saving. */
async function preview(box){
 const t=box.querySelector("[data-gv-test]").value,inp=box.querySelector("[data-gv-nums]"),list=box.querySelector(".gv-list"),btn=box.querySelector("[data-gv-save]");
 inp.disabled=!t;btn.disabled=true;if(!t){list.innerHTML="";return;}
 let all;try{all=await questions(t);}catch{list.innerHTML='<p class="muted">시험을 불러오지 못했습니다. 다시 골라 주세요.</p>';return;}
 if(box.querySelector("[data-gv-test]").value!==t)return;
 const q=nums(inp.value),bad=q.filter(n=>n<1||n>all.length);
 const short=x=>{const l=String(x.q||"").split("\n");return (l[1]||l[0]).trim();};
 list.innerHTML=bad.length?'<p class="gv-bad">1번부터 '+all.length+'번까지 넣을 수 있습니다.</p>':q.length?'<ol>'+q.map(n=>'<li value="'+n+'" translate="no" data-no-furi>'+esc(short(all[n-1][1]))+' <small>'+esc(all[n-1][1].options[all[n-1][1].answer])+'</small></li>').join("")+'</ol>':'<p class="muted">모두 '+all.length+'문제입니다. 번호를 쉼표로 나누어 넣어 주세요.</p>';
 btn.disabled=!q.length||!!bad.length;
}
async function save(box,k,t,q,text){
 const index=Number(box.dataset.gv),m=adminItems[index];if(!m)return;const g={t,q,at:Date.now()};
 box.querySelectorAll("button").forEach(b=>b.disabled=true);
 try{await PolyglotAccount.setMissed(m.id,k,g);(m.missed||(m.missed={}))[k]=g;toast(text);box.outerHTML=form(index,m,true);}
 catch{toast("저장하지 못했습니다. 다시 시도해 주세요.");box.querySelectorAll("[data-gv-off]").forEach(b=>b.disabled=false);preview(box);}
}
document.addEventListener("change",e=>{
 const s=e.target.closest?.("[data-gv-test]");if(!s)return;const box=s.closest(".gv"),m=adminItems[Number(box.dataset.gv)];
 box.querySelector("[data-gv-nums]").value=(m?.missed?.[keyOf(s.value)]?.q||[]).join(", ");preview(box);
});
document.addEventListener("input",e=>{const i=e.target.closest?.("[data-gv-nums]");if(i)preview(i.closest(".gv"));});
document.addEventListener("click",e=>{
 const s=e.target.closest("[data-gv-save]"),o=e.target.closest("[data-gv-off]"),box=(s||o)?.closest(".gv");if(!box)return;
 if(s){const t=box.querySelector("[data-gv-test]").value,q=nums(box.querySelector("[data-gv-nums]").value);save(box,keyOf(t),t,q,"틀린 문제를 넣었습니다. 회원이 학습실을 열면 복습에 나타납니다.");}
 if(o){const m=adminItems[Number(box.dataset.gv)],g=m?.missed?.[o.dataset.gvOff];if(g)save(box,o.dataset.gvOff,g.t,[],"넣은 문제를 뺐습니다.");}
});
globalThis.PolyglotGiven={apply,form};
})();
