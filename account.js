"use strict";
/* Accounts for Polyglot: sign-in (email or Google), sign-up requests approved by the admin,
   and each member's learning state saved in Firestore (members/{uid}, states/{uid}). */
(()=>{
const cfg=globalThis.POLYGLOT_FIREBASE;
const h=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LEGACY="polyglot-learning-state-v1";
let auth,db,user=null,admin=false,stateRef=null,unwatch=null,started=false,onReady=null,applyName="",mode="login",busy=false;
const layout=()=>document.querySelector("#layout");
const ERR={
 "auth/invalid-email":"이메일 주소 형식이 올바르지 않습니다.",
 "auth/missing-email":"이메일을 입력해 주세요.",
 "auth/email-already-in-use":"이미 가입된 이메일입니다. 로그인해 주세요.",
 "auth/weak-password":"비밀번호는 6자 이상으로 정해 주세요.",
 "auth/missing-password":"비밀번호를 입력해 주세요.",
 "auth/invalid-credential":"이메일 또는 비밀번호가 맞지 않습니다.",
 "auth/invalid-login-credentials":"이메일 또는 비밀번호가 맞지 않습니다.",
 "auth/wrong-password":"이메일 또는 비밀번호가 맞지 않습니다.",
 "auth/user-not-found":"가입되지 않은 이메일입니다.",
 "auth/user-disabled":"사용이 중지된 계정입니다. 관리자에게 문의해 주세요.",
 "auth/too-many-requests":"시도가 너무 많았습니다. 잠시 뒤 다시 시도해 주세요.",
 "auth/network-request-failed":"인터넷 연결을 확인해 주세요.",
 "auth/popup-closed-by-user":"Google 로그인 창이 닫혔습니다.",
 "auth/cancelled-popup-request":"Google 로그인 창이 닫혔습니다.",
 "auth/unauthorized-domain":"이 주소에서는 로그인을 사용할 수 없습니다. 관리자에게 알려 주세요.",
 "auth/account-exists-with-different-credential":"같은 이메일로 다른 방식의 계정이 있습니다. 처음 가입한 방식으로 로그인해 주세요.",
 "permission-denied":"권한이 없습니다. 관리자 승인 상태를 확인해 주세요.",
 "unavailable":"서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요."
};
const msg=e=>ERR[e?.code]||"문제가 생겼습니다. 다시 시도해 주세요.";

/* ---------- screens before the app opens ---------- */
const MARK='<img src="assets/mark.svg" alt="">';
const LANGS=[["あ","일본어","JLPT N5~N1 · 회화 · 실무","#bc5139"],["한","한국어","TOPIK 1~6급 · 여행 · 직무","#3a6d8c"],["En","영어","TOEIC · CEFR A1~C1 · 회화 · 비즈니스","#4d7a5e"],["中","중국어","HSK 1~6급 · 회화 · 비즈니스","#9a4f5c"]];
function shell(panel){
 return '<div class="acc-shell"><header class="acc-nav"><a class="brand" href="./">'+MARK+'<span><strong>폴리글롯</strong><small>POLYGLOT</small></span></a>'+(globalThis.PolyglotI18n?PolyglotI18n.picker("acc-ui-lang"):"")+'</header>'+
 '<main id="main" class="acc-main"><section class="acc-hero"><span class="acc-label">폴리글롯 외국어 학습실</span><h1>첫 글자부터<br>실무 외국어까지</h1>'+
 '<p>일본어·한국어·영어·중국어를 장면으로 읽고 듣고 말하며, 나의 속도로 익히는 외국어 학습실입니다.</p>'+
 '<ul class="acc-langs">'+LANGS.map(([g,n,d,c])=>'<li style="--c:'+c+'"><b aria-hidden="true">'+h(g)+'</b><span><strong>'+n+'</strong><small>'+d+'</small></span></li>').join("")+'</ul></section>'+
 '<section class="acc-card" aria-live="polite">'+panel+'</section></main></div>';
}
function show(panel){const l=layout();if(l)l.innerHTML=shell(panel);document.title="폴리글롯 · 외국어 학습실";}
function note(text,kind="error"){const n=document.querySelector("#acc-note");if(n){n.textContent=text;n.className="acc-note "+kind;n.hidden=!text;}}
const googleBtn=label=>'<button type="button" class="acc-google" data-acc="google"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>'+label+'</button>';
function loginPanel(){
 const join=mode==="join";
 return '<div class="acc-tabs" role="tablist"><button type="button" role="tab" data-acc="tab-login" aria-selected="'+!join+'">로그인</button><button type="button" role="tab" data-acc="tab-join" aria-selected="'+join+'">가입 신청</button></div>'+
 (join?'<h2>가입 신청</h2><p class="acc-sub">신청하면 관리자가 확인한 뒤 승인합니다. 승인 후 같은 계정으로 로그인하면 바로 학습을 시작할 수 있어요.</p>':'<h2>로그인</h2><p class="acc-sub">승인된 계정으로 로그인하세요. 처음이라면 가입 신청을 해 주세요.</p>')+
 '<form id="acc-form" novalidate>'+(join?'<label class="acc-field">이름<input id="acc-name" type="text" required maxlength="50" autocomplete="name" placeholder="홍길동"></label>':'')+
 '<label class="acc-field">이메일<input id="acc-email" type="email" required autocomplete="email" placeholder="name@company.com"></label>'+
 '<label class="acc-field">비밀번호<input id="acc-password" type="password" required minlength="6" autocomplete="'+(join?"new-password":"current-password")+'" placeholder="'+(join?"6자 이상":"")+'"><button type="button" class="acc-eye" data-acc="eye" aria-pressed="false">보기</button></label>'+
 '<p id="acc-note" class="acc-note" hidden></p>'+
 '<button class="acc-primary" type="submit">'+(join?"가입 신청하기":"로그인")+'</button></form>'+
 (join?'':'<button type="button" class="acc-link" data-acc="reset">비밀번호를 잊으셨나요?</button>')+
 '<div class="acc-or"><span>또는</span></div>'+googleBtn(join?"Google 계정으로 가입 신청":"Google 계정으로 로그인")+
 /* Google may refuse sign-in inside a program window; an email password works everywhere. */
 (!join&&globalThis.PolyglotApp?.inProgram()?'<p class="acc-sub acc-tip">Google 로그인이 열리지 않으면 이메일을 적고 "비밀번호를 잊으셨나요?"를 눌러 비밀번호를 만든 뒤 로그인하세요.</p>':'');
}
function statusPanel(m){
 const info={pending:["가입 승인 대기 중","관리자가 신청을 확인하고 있습니다. 승인되면 이 화면이 자동으로 학습실로 바뀝니다."],declined:["가입 신청이 거절되었습니다","이용을 원하시면 학습실 관리자에게 문의해 주세요."],revoked:["현재 이용이 정지되었습니다","이용 재개는 학습실 관리자에게 문의해 주세요."]}[m.status]||["계정을 확인하는 중입니다",""];
 return '<h2>'+info[0]+'</h2><p class="acc-sub">'+h(m.name)+' · '+h(m.email||user?.email)+'</p><p>'+info[1]+'</p><div class="acc-actions"><button type="button" class="acc-secondary" data-acc="recheck">상태 다시 확인</button><button type="button" class="acc-link" data-acc="logout">다른 계정으로 로그인</button></div>'+(m.status==="pending"?tryPanel():"");
}
/* While waiting for the approval: the first unit of each language. The app runs with viewer.trial, which opens nothing else
   (app.js) and keeps the record on this device only; the first sign-in after the approval takes it over (loadState). */
const FIRST=[["ja","N5","일본어"],["ko","TOPIK1","한국어"],["en","A1","영어"],["zh","HSK1","중국어"]],
 tryRoute=r=>FIRST.some(([c,l])=>r==="book/"+c+"/"+l+"/1");
function tryPanel(){
 return '<section class="acc-try"><h3>기다리는 동안 첫 과를 공부해 보세요</h3><p class="acc-sub">여기서 공부한 기록은 승인된 뒤에도 그대로 이어집니다.</p><div>'+FIRST.map(([c,l,n])=>{const k=c+"/"+l,done=current?.trial&&state.book?.[k+"/1"];
  return '<a href="#book/'+k+'/1"><strong>'+n+'</strong><small>'+(done?"학습 완료":"1과")+'</small></a>';}).join("")+'</div></section>';
}
let waits=null;
function tryOut(u,m){
 waits=m;if(started){show(statusPanel(m));return;}
 started=true;current={...viewerOf(u,m),role:"member",trial:true};onReady({viewer:current,saved:kept(u.uid)?.data||{}});
}
function applyPanel(){
 return '<h2>가입 신청</h2><p class="acc-sub">'+h(user.email)+' 계정으로 신청합니다. 관리자가 이름과 이메일을 확인한 뒤 승인합니다.</p><form id="acc-apply"><label class="acc-field">이름<input id="acc-name" type="text" required maxlength="50" autocomplete="name" value="'+h(user.displayName||"")+'"></label><p id="acc-note" class="acc-note" hidden></p><button class="acc-primary">가입 신청하기</button></form><div class="acc-actions"><button type="button" class="acc-link" data-acc="logout">다른 계정으로 로그인</button></div>';
}
/* Opening the app shows only the mark, not the sign-in page: most visits are by learners already signed in. */
const loading=t=>{const l=layout();if(l)l.innerHTML='<main id="main" class="splash"><img src="assets/mark.svg" alt=""><strong>폴리글롯</strong><span class="acc-spin" aria-hidden="true"></span><p role="status">'+h(t)+'</p></main>';};

/* ---------- sign-in flow ---------- */
const provider=u=>u?.providerData?.[0]?.providerId==="google.com"?"google":"password";
/* Only the owner and, where the rules allow it, teachers may list the members: a teacher is known by their own record. */
const ownerOf=(lists,snap)=>lists&&!(snap?.exists&&snap.data().teacher===true);
/* The owner's own record says so, and teachers' lists leave it out. Only the owner may write that field. */
const seen=(ref,m)=>ref.update({lastSeen:firebase.firestore.FieldValue.serverTimestamp(),...(admin&&m.owner!==true?{owner:true}:{})}).catch(()=>{});
async function checkAdmin(){try{await db.collection("members").limit(1).get();return true;}catch(e){if(e?.code==="permission-denied")return false;throw e;}}
/* ---------- opening from the device ----------
   A learner who has used this device before sees the site at once, from the copy kept here ("polyglot-me": who they are;
   "polyglot-cache:<uid>": their record). Meanwhile the account and the record on the server are checked. Nothing is written
   to the server before that: what is done in those seconds is put on top of the newer record (app.js, onFresh). */
const ME="polyglot-me",me=()=>{try{const x=JSON.parse(localStorage.getItem(ME));return x?.id?x:null;}catch{return null;}};
const kept=id=>{try{return JSON.parse(localStorage.getItem("polyglot-cache:"+id)||"null");}catch{return null;}};
/* What the owner and teachers have read of the learners' records stays on their device (IndexedDB) until they sign out, so the
   next visit fetches only the records written since. All are read again twice a day and with "새로 고침". form: the shape they
   were kept in, from the program text of members(). */
let recs=new Map(),recFull=0,recAt=0;const BOX="polyglot-members";
const recBox=f=>new Promise((ok,no)=>{const r=indexedDB.open(BOX,1);r.onupgradeneeded=()=>r.result.createObjectStore("m");r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction("m","readwrite"),q=f(t.objectStore("m"));t.oncomplete=()=>{d.close();ok(q.result);};t.onerror=t.onabort=()=>{d.close();no(t.error);};};});
const keepRecs=v=>recBox(m=>m.put(v,"all")).then(()=>localStorage.setItem(BOX,"1")).catch(()=>{});
async function keptRecs(form){try{const v=localStorage.getItem(BOX)&&await recBox(m=>m.get("all"));if(v&&v.id===user.uid&&v.form===form&&!recFull){recs=new Map(v.l);recFull=v.full;recAt=v.at;}}catch{}}
const dropRecs=()=>{recs.clear();recFull=0;try{if(localStorage.getItem(BOX)){localStorage.removeItem(BOX);recBox(m=>m.clear()).catch(()=>{});}}catch{}};
const remember=v=>{try{localStorage.setItem(ME,JSON.stringify(v));}catch{}},forget=()=>{dropRecs();try{localStorage.removeItem(ME);}catch{}};
let hold=false,onFresh=null,isReady,ready=new Promise(ok=>isReady=ok);
const viewerOf=(u,m)=>({id:u.uid,role:admin?"owner":m.teacher===true?"teacher":"member",name:m.name,email:u.email||"",levels:m.levels||{},homework:m.homework||{},missed:m.missed||{},reports:m.reports||{},...given(m)});
function openKept(){
 const v=me(),c=v&&kept(v.id);if(!v||!c?.data)return false;
 hold=true;started=true;user={uid:v.id,email:v.email,kept:true};admin=v.role==="owner";current=v;first=c.data;firstText=JSON.stringify(c.data);firstTime=c.t;firstSync=c.s||0;firstDirty=!!c.d;onReady({viewer:v,saved:c.data});return true;
}
let first=null,firstText="",firstTime=0,firstSync=0,firstDirty=false,tries=0;
/* A suspended or removed member may not read their record any more: that is an answer, not a failed connection. */
const barred=e=>{if(e?.code==="permission-denied")return null;throw e;};
/* Listens to a record from the start: its first answer is what the page opens with, and on() goes on with the later ones.
   Reading first and listening afterwards fetched every record twice. */
function hear(ref){
 let then=null,last=null,ok,no;const first=new Promise((a,b)=>{ok=a;no=b;});first.catch(()=>{});
 const stop=ref.onSnapshot({includeMetadataChanges:true},s=>{if(!last&&s.metadata.fromCache)return;last=s;ok(s);then?.(s);},no);
 return {first,stop,on(f){then=f;if(last)f(last);}};
}
/* The check behind a page opened from the device. */
async function verify(u){
 const ref=db.collection("members").doc(u.uid),me=hear(ref),mine=hear(db.collection("states").doc(u.uid));
 try{
  const [lists,snap,doc]=await Promise.all([checkAdmin(),me.first.catch(barred),mine.first.catch(barred)]),isAdmin=ownerOf(lists,snap);
  const m=snap?.exists?snap.data():null;if(!m||m.status!=="approved"&&!isAdmin){forget();location.reload();return;}
  if(!doc)throw Error("no record");
  user=u;admin=isAdmin;stateRef=db.collection("states").doc(u.uid);
  const v=viewerOf(u,m),was=JSON.stringify(current);Object.assign(current,v);remember(v);if(v.role==="member")dropRecs();
  seen(ref,m);
  lastSummary=doc.exists&&doc.data().summary||{};
  const text=doc.exists?doc.data().data||"{}":"",at=doc.exists?doc.data().updatedAt||0:0;let newer=false;
  if(text===firstText||!text||firstSync&&at===firstSync||!firstSync&&at<=firstTime){
   /* Nobody else has written since: what is here is the newest. */
   known(text,at);if(text!==firstText&&!queued)queued=first;
  }else{
   /* Another device was used. What was done here goes on top: since the page opened, or, when earlier work had not been sent
      either, everything that is here. */
   newer=true;known(text,at);take(text,firstSync&&firstDirty?null:JSON.parse(firstText));
  }
  woke();hold=false;isReady();if(queued)queue(queued);else if(!newer)mark();watch(ref,"left",me);listen(mine);
  if(!newer&&was!==JSON.stringify(current)&&typeof render==="function"&&!document.activeElement?.matches("input,textarea"))render(false);
 }catch(e){
  /* No connection: the page goes on from the device and the check is made again. */
  me.stop();mine.stop();
  console.warn(e);setTimeout(()=>verify(u),Math.min(60000,4000*2**tries++));
 }
}
async function enter(u){
 if(user?.kept){if(user.uid===u.uid){verify(u);return;}forget();location.reload();return;}
 /* Approved (or declined) while the first unit is open. */
 if(current?.trial){try{flush();sessionStorage.setItem("polyglot-joined","1");}catch{}location.reload();return;}
 user=u;loading("계정을 확인하는 중입니다…");const ears=[];
 try{
  const ref=db.collection("members").doc(u.uid),mine=db.collection("states").doc(u.uid);
  ears.push(hear(ref),hear(mine));let [me,own]=ears;
  const [lists,got,record]=await Promise.all([checkAdmin(),me.first,own.first.catch(()=>null)]);admin=ownerOf(lists,got);let snap=got;
  /* A record still to be made or approved is read again after that. */
  if(!snap.exists||snap.data().status!=="approved"||!record){me.stop();own.stop();me=own=null;}
  if(!snap.exists){
   const name=(applyName||u.displayName||"").trim();
   if(!admin&&!name){applyName="";show(applyPanel());return;}
   await ref.set({name:(name||u.email.split("@")[0]).slice(0,50),email:u.email||"",status:admin?"approved":"pending",provider:provider(u),createdAt:firebase.firestore.FieldValue.serverTimestamp()});
   applyName="";snap=await ref.get();
  }
  let m=snap.data();
  if(admin&&m.status!=="approved"){await ref.update({status:"approved"});m={...m,status:"approved"};}
  if(m.status!=="approved"){m.status==="pending"?tryOut(u,m):show(statusPanel(m));watch(ref,"approved");return;}
  seen(ref,m);
  stateRef=mine;
  const saved=await loadState(record);
  watch(ref,"left",me);isReady();
  /* role: owner (the admin), teacher (a member the admin gave teacher rights: teacher prints and answer keys) or member. */
  const viewer=viewerOf(u,m);current=viewer;remember(viewer);
  if(!started){started=true;onReady({viewer,saved});listen(own);/* only now: another device may already have written, and its record is put on top of this one */try{if(sessionStorage.getItem("polyglot-joined")){sessionStorage.removeItem("polyglot-joined");toast("가입이 승인되었습니다. 이제 모든 학습을 이용할 수 있습니다.");}}catch{}}else location.reload();
 }catch(e){console.warn(e);ears.forEach(x=>x.stop());show('<h2>학습실을 열지 못했습니다</h2><p>'+h(msg(e))+'</p><div class="acc-actions"><button type="button" class="acc-secondary" data-acc="recheck">다시 시도</button><button type="button" class="acc-link" data-acc="logout">로그아웃</button></div>');}
}
/* What teachers and the admin leave for a learner: corrected texts (fix.js), a notice and classes (classes.js), comments
   on monthly reports (monthly.js). */
const given=m=>({fixes:m?.fixes||{},notice:m?.notice||null,groups:m?.groups||[],talk:m?.talk||{}});
/* Pending members open the app as soon as they are approved; approved members leave it if access is revoked. */
let current=null;
/* Teacher rights given or taken by the admin apply at once, without reloading. */
function watch(ref,kind,ear){
 unwatch?.();const heard=s=>{const d=s.data(),st=d?.status;if(kind==="approved"&&(st==="approved"||current?.trial&&st&&st!=="pending"))enter(user);if(kind==="left"&&st!=="approved"){forget();location.reload();}
  if(kind==="left"&&st==="approved"&&current&&current.role!=="owner")current.role=d?.teacher===true?"teacher":"member";
  /* Levels opened by the admin (members/{uid}.levels) apply at once. */
  /* Homework given or removed by a teacher shows up at once. */
  if(kind==="left"&&current){const hw=JSON.stringify(d?.homework||{});if(hw!==JSON.stringify(current.homework||{})){current.homework=d?.homework||{};if(started&&typeof render==="function"&&/^#?(home|homework|ja|ko|en|zh)?$/.test(location.hash.replace("#","")))render(false);}}
  if(kind==="left"&&current){const lv=JSON.stringify(d?.levels||{});if(lv!==JSON.stringify(current.levels||{})){current.levels=d?.levels||{};if(started&&typeof render==="function")render(false);}}
  if(kind==="left"&&current&&JSON.stringify(d?.reports||{})!==JSON.stringify(current.reports||{})){current.reports=d?.reports||{};globalThis.PolyglotReport?.refresh();if(started&&/^#?(home|ja|ko|en|zh)?$/.test(location.hash))render(false);}
  if(kind==="left"&&current){const g=given(d),old=given(current);if(JSON.stringify(g)!==JSON.stringify(old)){Object.assign(current,g);globalThis.PolyglotAsk?.refresh();if(started&&/^#?(home|ja|ko|en|zh|write\/.*)?$/.test(location.hash.replace("#",""))&&!document.activeElement?.matches("input,textarea"))render(false);}}
  /* Missed questions entered by the admin (given.js). */
  if(kind==="left"&&current&&JSON.stringify(d?.missed||{})!==JSON.stringify(current.missed||{})){current.missed=d?.missed||{};if(started)globalThis.PolyglotGiven?.apply();}};
 if(ear){unwatch=ear.stop;ear.on(heard);}else unwatch=ref.onSnapshot(heard,()=>{});
}
async function loadState(got){
 const doc=got||await stateRef.get(),here=kept(user.uid);let server=null;lastSummary=doc.exists&&doc.data().summary||{};
 if(doc.exists){const v=doc.data();try{server={t:v.updatedAt||0,data:JSON.parse(v.data||"{}")};known(v.data||"{}",server.t);}catch{}}
 if(here?.data){
  if(!server||(here.s?here.d&&here.s===server.t:here.t>server.t)){queue(here.data);return here.data;}
  if(here.s&&here.d){const both=PolyglotSync.merge(null,here.data,server.data);cache(both);queue(both);return both;}
 }
 if(server){keepCopy(server.data,0);return server.data;}
 /* First sign-in: bring over records kept in this browser before accounts existed. */
 try{const old=JSON.parse(localStorage.getItem(LEGACY)||"null");if(old&&typeof old==="object"){cache(old);queue(old);localStorage.removeItem(LEGACY);return old;}}catch{}
 return {};
}

/* ---------- saving ---------- */
let timer=null,queued=null,last=0,writing=false,sending=null;
let lastSummary={};
/* A language whose lessons are not loaded (packs.js) keeps the numbers of the last save. */
function summary(st){
 const out={updated:Date.now()};
 try{for(const c of ["ja","ko","en","zh"]){const s=PolyglotPacks.has(c)?globalThis.langStats?.(c):lastSummary[c];if(s)out[c]={done:s.done,total:s.total};}}catch{}
 const days=Object.keys(st.activity||{}).sort();out.lastDay=days[days.length-1]||"";
 return lastSummary=out;
}
/* The copy on this device: s is the date of the server's record it is based on, d that something in it was not sent yet. */
function keepCopy(st,d,text=JSON.stringify(st)){try{localStorage.setItem("polyglot-cache:"+user.uid,JSON.stringify({t:Date.now(),s:syncAt,d}).slice(0,-1)+',"data":'+text+"}");}catch{}}
const cache=(st,text)=>keepCopy(st,1,text),mark=()=>{const c=kept(user.uid);if(c?.data)keepCopy(c.data,0);};
/* The server's record as last seen or written here. */
/* A record is known by its date and its text: two devices that answer the same news can write in the same millisecond. */
const markOf=(text,at)=>{let h=0;for(let i=0;i<text.length;i++)h=Math.imul(h,31)+text.charCodeAt(i)|0;return at+":"+text.length+":"+h;};
/* sent: what this page wrote itself. An answer can get lost on the way: its own record is not another device's. */
let syncText="",syncAt=0,sized=["",0];const sent=new Set();
/* past: every record this page has already known. The news of an older one can come late, after a newer one was
   saved from here: taking that for another device's work would undo what was just done. */
const past=new Set(),known=(text,at)=>{syncText=text;syncAt=at;past.add(markOf(text,at));bases.delete(at);bases.set(at,text);if(bases.size>4)bases.delete(bases.keys().next().value);};
/* Every save sends the whole record and gets it back, so a large one (900 cards: 140 KB) is sent less often while studying:
   every 2 to 15 seconds. The copy on the device is always kept at once, and leaving the page sends what waits (flushNow). */
const gap=()=>Math.min(15000,Math.max(2000,syncText.length*.06));
function queue(st){queued=st;if(!timer)timer=setTimeout(write,Math.max(0,gap()-(Date.now()-last)));}
function save(st,text){if(!user)return;cache(st,text);if(hold)queued=st;else if(stateRef)queue(st);}
/* Another device has written: its record is taken in and what was done here since the last common record goes on top. */
function adopt(text,at){
 const k=markOf(text,at),own=sent.has(k);if(text!==syncText&&(past.has(k)||own&&sent.has(markOf(syncText,syncAt))&&at<syncAt))return;
 if(text===syncText||own){known(text,at);return;}const base=syncText?JSON.parse(syncText):null;known(text,at);
 take(text,base);
}
/* What was waiting to be sent is the record from before they were put together: sending that would undo the other device's work. */
function take(text,base){const r=onFresh?.(JSON.parse(text),base);if(!r)return;if(queued)queued=r.unsent?r.state:null;keepCopy(r.state,r.unsent?1:0);}
let stop=null;
function listen(ear){
 stop?.();const heard=s=>{const v=s.data();if(!v||hold||writing||s.metadata.hasPendingWrites||s.metadata.fromCache)return;adopt(v.data||"{}",v.updatedAt||0);};if(ear){stop=ear.stop;ear.on(heard);}else stop=stateRef.onSnapshot(heard,()=>{});
}
/* quick: the page is being closed, there is no time to ask first. Not right after the page or the connection came back: what
   another device did meanwhile may not have arrived yet. Then it is asked first, and at worst sent from here the next time. */
let awake=0;const woke=()=>{awake=Date.now();};addEventListener("online",woke);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")woke();});
async function write(quick){
 timer=null;if(hold||!queued||!stateRef)return;if(writing){timer=setTimeout(write,500);return;}
 const st=queued,text=JSON.stringify(st),at=Date.now(),doc={data:text,summary:summary(st),updatedAt:at};queued=null;last=at;writing=true;sending=st;sent.add(markOf(text,at));const my=db;let other=null;
 try{
  if(quick===true&&navigator.onLine&&Date.now()-awake>10000)await stateRef.set(doc);
  else other=await db.runTransaction(async t=>{const d=await t.get(stateRef),v=d.exists?d.data():null;if(v&&(v.data||"{}")!==syncText&&!sent.has(markOf(v.data||"{}",v.updatedAt||0)))return v;t.set(stateRef,doc);return null;});
  if(my!==db)return;/* given up meanwhile (reopen) */
  document.querySelector(".sync-error")?.remove();
  if(!other){known(text,at);if(!queued){const now=JSON.stringify(st);keepCopy(st,now===text?0:1,now);}}/* st is the living record: it may have changed meanwhile */
 }
 catch(e){console.warn(e);if(my!==db)return;if(!queued)queued=st;if(DEAD.test(e?.message))setTimeout(reopen,0);if(!document.querySelector(".sync-error")){const n=document.createElement("button");n.className="sync-error";n.textContent="학습 기록 저장 대기 중 · 다시 시도";n.onclick=()=>{clearTimeout(timer);write();};document.body.append(n);}timer=setTimeout(write,8000);}
 finally{if(my===db)writing=false;}
 /* Another device was faster: its record is taken in, and what remains to be sent is saved again from there. */
 if(other)adopt(other.data||"{}",other.updatedAt||0);
}
/* The database program can stop by itself after a connection has come and gone ("INTERNAL ASSERTION FAILED") and then answers
   nothing more. It is opened anew, and what waits on this device is sent. */
const DEAD=/INTERNAL ASSERTION FAILED|client has already been terminated/;let reopened=0;
function openDb(){
 db=firebase.firestore();const emu=new URLSearchParams(location.search).get("emulator");
 if(emu&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname))db.useEmulator("127.0.0.1",8080);
}
function reopen(){
 if(!db)return;const wait=reopened+15000-Date.now();if(wait>0){setTimeout(()=>{if(document.querySelector(".sync-error"))reopen();},wait);return;}
 reopened=Date.now();try{db.terminate().catch(()=>{});}catch{}
 openDb();writing=false;clearTimeout(timer);timer=null;if(!user||user.kept)return;/* still being checked: verify() tries again */
 if(!started){enter(user);return;}if(!stateRef)return;
 stateRef=db.collection("states").doc(user.uid);watch(db.collection("members").doc(user.uid),"left");listen();
 const c=kept(user.uid);if(c?.d&&c.data)queue(queued||c.data);
}
for(const e of ["error","unhandledrejection"])addEventListener(e,x=>{if(DEAD.test(x.message||x.reason?.message||""))reopen();});
function flushNow(){if(queued){clearTimeout(timer);write(true);}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){try{flush();}catch{}flushNow();}});
/* A tab that is closed hands what may not have been sent to the other open tabs of this browser: they share the copy on the
   device and would write over it. from: what is still to be sent, on top of the server's record of the date s. If the closed
   tab opens again at once (a reload), it sends it itself. */
const tabs=typeof BroadcastChannel==="function"?new BroadcastChannel("polyglot-tabs"):null,bases=new Map(),waitFor=new Map();let tab="";
try{tab=sessionStorage.getItem("polyglot-tab")||Math.random().toString(36).slice(2);sessionStorage.setItem("polyglot-tab",tab);}catch{}
addEventListener("pagehide",()=>{
 /* What was answered in the last moment is taken along (core.js). */
 try{flush();}catch{}const st=queued||(writing?sending:null);if(st&&user){if(!hold)cache(st);tabs?.postMessage({tab,uid:user.uid,s:hold?firstSync:syncAt,from:JSON.stringify(st)});}flushNow();
});
if(tabs){tabs.onmessage=e=>{const m=e.data;if(!m)return;if(m.back){clearTimeout(waitFor.get(m.back));return;}if(!m.from||m.uid!==user?.uid)return;
  waitFor.set(m.tab,setTimeout(()=>{if(hold||!stateRef||m.from===syncText||[...past].some(k=>k.slice(k.indexOf(":"))===markOf(m.from,"")))return;
   const r=onFresh?.(JSON.parse(m.from),bases.has(m.s)?JSON.parse(bases.get(m.s)):null);if(r){cache(r.state);queue(r.state);}},1200));};
 tabs.postMessage({back:tab});}

/* ---------- events on the sign-in screens ---------- */
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-acc]");if(!b)return;const act=b.dataset.acc;if(!auth&&!/^(eye|tab-)/.test(act))await opened;
 if(act==="eye"){e.preventDefault();const i=document.querySelector("#acc-password"),on=i.type==="password";i.type=on?"text":"password";b.setAttribute("aria-pressed",String(on));b.textContent=on?"가리기":"보기";return;}
 if(act==="tab-login"||act==="tab-join"){mode=act==="tab-join"?"join":"login";show(loginPanel());return;}
 if(act==="logout"){forget();unwatch?.();await auth.signOut();return;}
 if(act==="recheck"){if(user)enter(user);return;}
 if(act==="reset"){const email=document.querySelector("#acc-email")?.value.trim();if(!email){note("비밀번호를 재설정할 이메일을 먼저 입력해 주세요.");return;}
  try{await auth.sendPasswordResetEmail(email);note("비밀번호 재설정 메일을 보냈습니다. 메일함을 확인해 주세요.","ok");}catch(err){note(msg(err));}return;}
 if(act==="google"){if(busy)return;busy=true;
  if(mode==="join")applyName="";
  try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());}
  catch(err){if(err?.code==="auth/popup-blocked"||err?.code==="auth/operation-not-supported-in-this-environment"){await auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider()).catch(x=>note(msg(x)));}else note(msg(err));}
  finally{busy=false;}}
});
document.addEventListener("submit",async e=>{
 if(e.target.id==="acc-apply"){e.preventDefault();const name=document.querySelector("#acc-name").value.trim();if(!name){note("이름을 입력해 주세요.");return;}applyName=name;enter(user);return;}
 if(e.target.id!=="acc-form")return;e.preventDefault();if(busy)return;
 const email=document.querySelector("#acc-email").value.trim(),pw=document.querySelector("#acc-password").value,name=document.querySelector("#acc-name")?.value.trim();
 if(mode==="join"&&!name){note("이름을 입력해 주세요.");return;}
 const btn=e.target.querySelector("button[type=submit]");busy=true;btn.disabled=true;note("");await opened;
 try{
  if(mode==="join"){applyName=name;const c=await auth.createUserWithEmailAndPassword(email,pw);c.user.updateProfile({displayName:name}).catch(()=>{});}
  else await auth.signInWithEmailAndPassword(email,pw);
 }catch(err){applyName="";note(msg(err));btn.disabled=false;}
 finally{busy=false;}
});

/* ---------- API used by the app ---------- */
const LIBS=["app","auth","firestore"].map(x=>"vendor/firebase-"+x+"-compat.js");let lib=Promise.resolve();
const load=()=>globalThis.firebase?.firestore?Promise.resolve():Promise.all(LIBS.map(f=>new Promise(ok=>{const s=document.createElement("script");s.src=f;s.async=false;s.onload=s.onerror=ok;document.head.append(s);})));
/* Signing in, once its program is here. */
let isOpened,opened=new Promise(ok=>isOpened=ok);
function connect(){
  if(!cfg||!globalThis.firebase){show('<h2>학습실을 열지 못했습니다</h2><p>로그인 기능을 불러오지 못했습니다. 새로고침해 주세요.</p>');return;}
  firebase.initializeApp(cfg);auth=firebase.auth();openDb();auth.languageCode="ko";
  const emu=new URLSearchParams(location.search).get("emulator");
  if(emu&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){auth.useEmulator("http://127.0.0.1:9099",{disableWarnings:true});}
  auth.getRedirectResult().catch(err=>{if(err?.code)note(msg(err));});
  auth.onAuthStateChanged(u=>{if(u)enter(u);else{user=null;forget();unwatch?.();if(started){location.reload();return;}if(!document.querySelector("#acc-form"))show(loginPanel());}});
 isOpened();
}
globalThis.PolyglotAccount={
 tryRoute,waiting(){show(statusPanel(waits));},
 /* The size of the learner's record on the server in bytes; it can not be larger than 1 MB there. */
 size(){if(sized[0]!==syncText)sized=[syncText,syncText.length<3e5?syncText.length:new Blob([syncText]).size];return sized[1];},
 /* The next members() reads everything again. */
 again(){recFull=-1;},
 async start(ready,fresh){
  onReady=ready;onFresh=fresh;const here=openKept();
  if(!here&&!document.querySelector("#acc-form"))loading("학습실을 여는 중입니다…");
  /* Signing in needs 480 KB of program: a page opened from the device draws itself first. */
  if(here)await new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,60)));
  lib=load();await lib;
  /* Offline, or the files did not come: the page goes on from the device, and they are asked for again. */
  if(here&&!globalThis.firebase){setTimeout(async function again(){lib=load();await lib;globalThis.firebase?connect():setTimeout(again,20000);},15000);return;}
  connect();
 },
 save,
 isAdmin:()=>admin,
 email:()=>user?.email||"",
 canResetPassword:()=>provider(user)==="password",
 async rename(name){await ready;if(user)await db.collection("members").doc(user.uid).update({name}).catch(()=>{});},
 async resetPassword(){await ready;await auth.sendPasswordResetEmail(user.email);},
 async signOut(){flushNow();await new Promise(r=>setTimeout(r,300));forget();await lib;if(auth)await auth.signOut();else location.reload();},
 /* The records of all learners are large (some 60 KB each). They are read whole at first and every ten minutes; in between only
    those written since the last look are asked for (with ten minutes to spare, as the date comes from the learner's device). */
 async members(){await ready;
  const form=markOf(this.members.toString(),0);if(recFull===0)await keptRecs(form);
  const now=Date.now(),part=recFull>0&&now-recFull<432e5,states=db.collection("states");
  const [ms,ss]=await Promise.all([db.collection("members").get(),(part?states.where("updatedAt",">",recAt-36e5):states).get()]);
  if(!part){recs.clear();recFull=now;}recAt=now;
  /* Of the practices of plus.js only the scores homework shows, not what learners wrote there. */
  const scores=p=>Object.fromEntries(Object.entries(p||{}).filter(([k])=>/^(kanji|sound|idiom|story)\//.test(k)));
  /* A record is written by its learner, so it is not trusted here: marks that could become part of a page are taken out of
     every name and value, and what a learner wrote in words (texts, reports; always shown escaped) is made sure to be words. */
  const plain=v=>typeof v==="string"?v.replace(/[<>"`]/g,""):Array.isArray(v)?v.map(plain):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[plain(k),plain(x)])):v;
  const fields=v=>{const o=plain(v);return o&&typeof o==="object"&&!Array.isArray(o)?o:{};},word=t=>t==null?"":String(t);
  /* rows: the entries that are records, each value of the kind it should be: n number, s words, l list, o fields. */
  const kind={n:v=>Number.isFinite(+v)&&typeof v!=="object"?+v:0,s:v=>typeof v==="object"?"":word(v),l:v=>Array.isArray(v)?v:[],o:fields};
  const shape=(r,is)=>{const o={...r};for(const k in is)if(o[k]!=null)o[k]=kind[is[k]](o[k]);else delete o[k];return o;};
  const rows=(o,is)=>Object.fromEntries(Object.entries(fields(o)).filter(([,r])=>r&&typeof r==="object"&&!Array.isArray(r)).map(([k,r])=>[k,shape(r,is)]));
  const values=(o,k)=>Object.fromEntries(Object.entries(fields(o)).map(([d,v])=>[d,kind[k](v)]));
  const SCORE={s:"n",n:"n",b:"n",u:"n",d:"s",a:"l",h:"l"},scored=o=>Object.fromEntries(Object.entries(rows(o,SCORE)).map(([k,r])=>[k,{...r,d:r.d||"",s:r.s||0,...(r.h?{h:r.h.filter(x=>x&&typeof x==="object").map(x=>shape(x,SCORE))}:{}),...(r.a?{a:r.a.map(kind.l)}:{})}]));
  const tests=o=>Object.fromEntries(Object.entries(fields(o)).filter(([,l])=>Array.isArray(l)).map(([k,l])=>[k,l.filter(r=>r&&typeof r==="object").map(r=>({d:"",t:0,n:1,total:0,max:1,a:{},...shape(r,{n:"n",d:"s",t:"n",total:"n",max:"n",grade:"n",a:"o"}),groups:kind.l(r.groups).filter(g=>g&&typeof g==="object").map(g=>({name:"",s:0,max:1,min:0,...shape(g,{name:"s",s:"n",max:"n",min:"n"})}))}))]));
  const written=(o,is,f)=>Object.fromEntries(Object.entries(o&&typeof o==="object"?o:{}).filter(([,r])=>r&&typeof r==="object").map(([k,r])=>[plain(k),{...shape(fields(r),is),...f(r)}]));
  /* The parts of each learner's state the level table and level lock need: level tests and textbook progress. */
  for(const d of ss.docs){const v=d.data(),old=recs.get(d.id);if(old&&old[2]===v.updatedAt)continue;let x=null;try{x=JSON.parse(v.data||"{}");}catch{}if(!x||typeof x!=="object")x={};
   recs.set(d.id,[{lt:tests(x.lt),book:scored(x.book),drill:scored(x.drill),plus:scores(scored(x.plus)),lang:rows(x.lang,{}),studio:fields(x.studio),bank:fields(x.bank),done:fields(x.done),
     types:Object.fromEntries(Object.entries(rows(x.types,{})).map(([k,r])=>[k,values(r,"s")])),bookLast:rows(x.bookLast,{l:"s",no:"s"}),place:rows(x.place,{l:"s",d:"s",s:"n",n:"n",t:"n"}),activity:values(x.activity,"n"),time:values(x.time,"n"),
     sent:written(x.sent,{l:"s"},r=>({l:kind.s(plain(r.l)),t:kind.s(r.t),n:kind.s(r.n),at:kind.n(r.at),...(r.rec?{rec:1}:{})})),asks:written(x.asks,{a:"n"},r=>({t:kind.s(r.t),q:kind.s(r.q),r:kind.s(plain(r.r)),o:kind.l(r.o).map(kind.s),h:kind.l(r.h).filter(Array.isArray).map(l=>l.map(kind.s)),at:kind.n(r.at)})),
     settings:{tz:Number.isFinite(x.settings?.tz)?x.settings.tz:undefined},noticeSeen:kind.n(x.noticeSeen?.at||0)},
    written(x.reports,{n:"n",a:"n",p:"n"},r=>({r:kind.s(plain(r.r)),q:kind.s(r.q),m:kind.s(r.m),e:kind.s(r.e),o:kind.l(r.o).map(kind.s),k:kind.l(r.k).map(kind.s),t:kind.n(r.t)})),v.updatedAt||0,v.summary?fields(v.summary):null]);}
  keepRecs({id:user.uid,form,at:recAt,full:recFull,l:[...recs]});
  return ms.docs.filter(d=>admin||d.data().owner!==true).map(d=>{const m=d.data(),[study,reports,,sum]=recs.get(d.id)||[];return {reports:reports||{},handled:m.reports||{},id:d.id,name:m.name||"",email:m.email||"",status:m.status||"pending",teacher:m.teacher===true,provider:m.provider||"",created:m.createdAt?.toMillis?.()||0,seen:m.lastSeen?.toMillis?.()||0,summary:sum,levels:m.levels||{},homework:m.homework||{},missed:m.missed||{},...given(m),sent:study?.sent||{},noticeSeen:study?.noticeSeen||0,study:study||{lt:{},book:{},lang:{},studio:{},drill:{},bank:{},types:{},bookLast:{}}};}).sort((a,b)=>({pending:0,approved:1,revoked:2,declined:3}[a.status]-{pending:0,approved:1,revoked:2,declined:3}[b.status])||b.created-a.created);
 },
 async setStatus(id,to){await ready;await db.collection("members").doc(id).update({status:to});},
 /* One homework (homework.js) in the learner's member document; null removes it. */
 async setHomework(id,hw,data){await ready;await db.collection("members").doc(id).update({["homework."+hw]:data||firebase.firestore.FieldValue.delete()});},
 /* Question numbers missed in one test (given.js); the member's page makes review cards of them. */
 async setMissed(id,key,data){await ready;await db.collection("members").doc(id).update({["missed."+key]:data});},
 /* The admin's answer to one reported question (report.js). */
 async setReport(id,key,data){await ready;await db.collection("members").doc(id).update({["reports."+key]:data});},
 /* One field of a member's document, given as a path (fix.js, classes.js, monthly.js); null removes it. */
 async setField(id,path,data){await ready;await db.collection("members").doc(id).update(new firebase.firestore.FieldPath(...path),data??firebase.firestore.FieldValue.delete());},
 /* Recordings (record.js), one document each; bytes come and go as they are. */
 async canRecord(){await ready;try{await db.collection("recordings").doc(user.uid+"_check").get();return true;}catch(e){if(e?.code==="permission-denied")return false;throw e;}},
 async putRecording(id,b,type){await ready;await db.collection("recordings").doc(id).set({b:firebase.firestore.Blob.fromUint8Array(b),type,at:Date.now()});},
 async getRecording(id){await ready;const d=await db.collection("recordings").doc(id).get();return d.exists?{b:d.data().b.toUint8Array(),type:String(d.data().type||"")}:null;},
 async dropRecording(id){await ready;await db.collection("recordings").doc(id).delete();},
 async setTeacher(id,on){await ready;await db.collection("members").doc(id).update({teacher:!!on});},
 /* The level a learner may study up to in one language (index into the exam's levels); null returns it to automatic. */
 async setLevel(id,lang,idx){await ready;await db.collection("members").doc(id).update({["levels."+lang]:idx==null?firebase.firestore.FieldValue.delete():idx});}
};
/* Someone new sees the sign-in form as soon as this file is here, before the rest of the program; where a record is kept,
   the learner is probably still signed in, and the mark stays until that is known. */
try{if(!me()&&!Object.keys(localStorage).some(k=>k.startsWith("polyglot-cache:")))show(loginPanel());}catch(e){console.warn(e);}
})();
