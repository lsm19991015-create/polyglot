"use strict";

/* The Japanese lessons; empty until their pack has come (packs.js). */
const DATABASE = {};
PolyglotPacks.on("ja",()=>Object.assign(DATABASE,window.KOTOBA_BEGINNER,window.KOTOBA_ADVANCED,window.KOTOBA_PRACTICE));
const LEVELS = ["N5", "N4", "N3", "N2", "N1"];
const COURSES = {
  N5: ["입문 일본어","문자부터 첫 문장까지","가나와 기초 표현을 읽고, 짧은 문장으로 나를 소개해 보세요."],
  N4: ["기초 일본어","생활 속 기본 표현","시제와 문형을 연결해 일상 속 부탁과 경험을 이야기해 보세요."],
  N3: ["중급 일본어","일상에서 의견 나누기","대화의 맥락과 글의 요점을 파악하고 자신의 의견을 전해 보세요."],
  N2: ["중상급 일본어","맥락과 뉘앙스 읽기","기사와 업무 대화에서 핵심을 읽고 상황에 맞는 표현을 골라 보세요."],
  N1: ["고급 일본어","논리와 의도 파악하기","복잡한 글의 논지와 숨은 의도를 읽고 설득력 있게 의견을 써 보세요."],
  daily: ["일상 회화","상황별 회화 연습","처음 만난 사람과의 인사부터 약속 잡기까지, 일본어로 직접 대답해 보세요."],
  business: ["실무 일본어","업무 상황별 실습","견적 문의부터 납기 조율과 회신 메일까지, 거래처와 주고받는 일본어를 연습하세요."]
};
const NAV = [
  ["home","home","학습 홈"],["courses","map","JLPT 코스"],["daily","chat","일상 회화"],
  ["business","brief","실무 일본어"],["review","bookmarked","복습 노트"],["records","chart","학습 기록"]
];
const PATHS = {
 textbook:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7h6M9 10.5h4"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
 chat:'<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 0 1-1-5 8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M7.5 10.5h.1m4.2 0h.1m4.2 0h.1" stroke-width="2.8"/>',
 image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 4 3 3-2.5 4 3.5"/>',brief:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a26 26 0 0 0 18 0m-9 0v3"/>',
 bookmarked:'<path d="M5 4a2 2 0 0 1 2-2h12v19H7a2 2 0 0 1-2-2V4Zm0 14h14M10 2v8l2.5-2 2.5 2V2"/>',
 chart:'<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/>', settings:'<path d="m10 3-.7 2.1-2 .9-2.1-.5-2 3.4 1.5 1.6v2.7L3.2 15l2 3.4 2.2-.5 2 .9.6 2.2h4l.6-2.2 2-.9 2.2.5 2-3.4-1.5-1.8v-2.6l1.5-1.7-2-3.4-2.2.5-2-.9L14 3Z"/><circle cx="12" cy="12" r="3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', left:'<path d="M20 12H5m6-6-6 6 6 6"/>',undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',chev:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>', book:'<path d="M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2ZM12 6v15"/>',
 grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',play:'<path d="m8 5 11 7-11 7z"/>', volume:'<path d="m11 4-6 5H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
 check:'<path d="m4 12 5 5L20 6"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', printer:'<path d="M7 8V3h10v5M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3"/><path d="M7 14h10v7H7z"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', close:'<path d="m5 5 14 14M19 5 5 19"/>',
 flame:'<path d="M11 2c2 6 10 8 8 15a7.4 7.4 0 0 1-14-1c-.7-4 1-7 4-10 0 4 1 5 2 6 2-3 2-6 0-10Z"/>',
 repeat:'<path d="m3 10 3-3 3 3M6 8v7a3 3 0 0 0 3 3h4m8-4-3 3-3-3m3 2V9a3 3 0 0 0-3-3h-4"/>',
 pen:'<path d="m14 6 4 4M3 21l5-1L21 7l-4-4L4 16Z"/>', search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', leaf:'<path d="M20 3C11 3 4 7 4 14a6 6 0 0 0 6 6c7 0 10-9 10-17ZM4 21 15 10"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5m-20 9 10 5 10-5" transform="translate(1 0) scale(.92 .87)"/>',
 headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',
 flag:'<path d="M5 21V3c5-3 8 4 14 0v10c-6 4-9-3-14 0"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
 brush:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.4-1-1.7-1-2.8 0-1 .8-1.8 1.9-1.8H17a4 4 0 0 0 4-4C21 6.200 17 3 12 3Z"/><path d="M7.500 11.500h.01M10 7.500h.01M15 7.500h.01" stroke-width="2.600"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
 share:'<path d="M12 15V3m-4 4 4-4 4 4"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2"/>',
 phone:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
 monitor:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6m-3-4v4"/>',
 plusbox:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8m-4-4h8"/>',
 dots:'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3"/>'
};
function ic(name,size=20){ return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(PATHS[name]||"")+'</svg>'; }
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const attr=esc;
const num = n => String(n).padStart(2,"0");
const keyFor = (course,i) => course+"-"+i;
const itemFor = key => {const [c,i] = (key||"").split("-");return DATABASE[c]?.[i];};
const todayKey=(date=new Date())=>date.getFullYear()+"-"+num(date.getMonth()+1)+"-"+num(date.getDate());
function dayShift(n,origin=new Date()){const d=new Date(origin);d.setDate(d.getDate()+n);return d;}
function getWeek(){const off=(new Date().getDay()+6)%7;return Array.from({length:7},(_,i)=>dayShift(i-off));}
const EMPTY={lang:{},studio:{},book:{},bookLast:{},done:{},sessions:{},cards:{},activity:{},last:"",settings:{name:"학습자",days:4,speed:1}};
let state=structuredClone(EMPTY);
let viewer=null, baseline=new Map(), pending=new Map(), saveTimer, saving=false;
function snapshot(){
 const result=new Map();
 for(const [field,obj] of Object.entries(state)){
  const entries=field==="last"?[["",obj]]:Object.entries(obj||{});
  for(const [key,value] of entries){const id=JSON.stringify([field,key]);result.set(id,JSON.stringify(value));}
 }
 return result;
}
function persist(){
 if(!viewer)return;globalThis.PolyglotTime?.fold();const next=snapshot();
 for(const id of new Set([...baseline.keys(),...next.keys()])){if(baseline.get(id)===next.get(id))continue;
  const [field,key]=JSON.parse(id);pending.set(id,next.has(id)?{field,key,value:JSON.parse(next.get(id))}:{field,key,remove:true});}
 baseline=next;clearTimeout(saveTimer);if(pending.size)saveTimer=setTimeout(flush,350);
}
/* After years of saved words a record comes near the 1 MB a server record may have, and could then not be saved any more.
   The words known longest (last stage, due farthest away) leave the review notes first, a few hundred at a time. */
let roomAt=0;function makeRoom(){
 const size=globalThis.PolyglotAccount?.size?.()||0;if(size<9e5||size===roomAt)return;roomAt=size;/* once for each saved record */
 const known=Object.entries(state.cards).filter(([,v])=>v?.type==="word").sort((a,b)=>(b[1].stage||0)-(a[1].stage||0)||String(b[1].due).localeCompare(String(a[1].due)));let free=size-8e5,n=0;
 for(const [k,v] of known){if(free<=0)break;free-=new Blob([JSON.stringify([k,v])]).size;delete state.cards[k];n++;}
 if(n){baseline=snapshot();toast(globalThis.PolyglotI18n?.tr("저장 공간이 거의 차서 가장 잘 아는 단어 "+n+"개를 복습 노트에서 정리했습니다.")??"");}
}
async function flush(){
 if(!pending.size)return;makeRoom();pending.clear();globalThis.PolyglotAccount?.save(state);return;
 if(saving||!pending.size)return;saving=true;const batch=Array.from(pending).slice(0,25);
 try{const r=await fetch("/api/state",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({ops:batch.map(x=>x[1])}),keepalive:true});
  if(r.status===401||r.status===403){location.replace("/");return;}if(!r.ok)throw Error();
  for(const [key,op] of batch)if(pending.get(key)===op)pending.delete(key);
  document.querySelector(".sync-error")?.remove();
 }catch{if(!document.querySelector(".sync-error")){const n=document.createElement("button");n.className="sync-error";n.textContent="학습 기록 저장 대기 중 · 다시 시도";n.onclick=flush;document.body.append(n);}}
 finally{saving=false;if(pending.size){clearTimeout(saveTimer);saveTimer=setTimeout(flush,document.querySelector(".sync-error")?5000:20);}}
}
let toastTimer,toastAt=0;
/* undo: puts back what was just done; the message then stays a little longer with a button. */
function toast(message,undo){
 const s=document.querySelector("#status"),hide=()=>s.classList.remove("show","act");s.textContent=message;s.classList.toggle("act",!!undo);
 if(undo){const b=document.createElement("button");b.type="button";b.textContent="되돌리기";b.onclick=()=>{hide();undo();};s.append(b);}
 s.classList.add("show");toastAt=Date.now();clearTimeout(toastTimer);toastTimer=setTimeout(hide,undo?6000:3000);
}
function activity(){const day=todayKey(),tz=new Date().getTimezoneOffset();if(state.settings.tz!==tz)state.settings.tz=tz;state.activity[day]=(state.activity[day]||0)+1;persist();
 /* After the answer itself is saved: a new badge may be due (learn.js). */
 setTimeout(()=>checkBadges(),60);}
function go(route){if(location.hash==="#"+route){render();}else{location.hash=route;}}
function primary(label,route){return '<a class="btn primary" href="#'+attr(route)+'">'+esc(label)+ic("arrow",17)+'</a>';}
function link(label,route){return '<a class="text-link" href="#'+attr(route)+'">'+esc(label)+ic("arrow",15)+'</a>';}
function audioButton(content,label="일본어 듣기"){return '<button type="button" class="round" data-speak="'+attr(content)+'" aria-label="'+attr(label)+'" title="'+attr(label)+'">'+ic("volume",17)+'</button>';}
/* Word cards: "w:<word>" for Japanese (as always), "w:<lang>:<word>" with a lang field for the other languages. */
const wordKeyOf=(w,lang)=>"w:"+(lang&&lang!=="ja"?lang+":":"")+w;
function bookmarkButton(jp,reading,ko,lang=""){const on=!!state.cards[wordKeyOf(jp,lang)];return '<button class="round '+(on?"saved":"")+'" data-save="'+attr(jp)+'" data-reading="'+attr(reading)+'" data-meaning="'+attr(ko)+'"'+(lang&&lang!=="ja"?' data-lang="'+lang+'"':'')+' aria-label="'+(on?"복습 노트에서 빼기":"복습 노트에 저장")+'" aria-pressed="'+on+'" title="'+(on?"저장됨":"복습 노트에 저장")+'">'+ic("bookmark",16)+'</button>';}
function toggleWord(jp,reading,ko,lang=""){const key=wordKeyOf(jp,lang);if(state.cards[key]){const old=state.cards[key];delete state.cards[key];toast("복습 노트에서 뺐습니다.",()=>{state.cards[key]=old;persist();showSaved(key);});}else{state.cards[key]={type:"word",front:jp,reading,back:ko,stage:0,due:todayKey(),...(lang&&lang!=="ja"?{lang}:{})};toast("복습 노트에 저장했습니다.");}persist();
 showSaved(key);}
/* Only the bookmarks change: drawing the page again would stop a lecture video that is playing. */
function showSaved(key){
 const on=!!state.cards[key];document.querySelectorAll("[data-save]").forEach(b=>{if(wordKeyOf(b.dataset.save,b.dataset.lang)!==key)return;b.classList.toggle("saved",on);b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",on?"복습 노트에서 빼기":"복습 노트에 저장");b.title=on?"저장됨":"복습 노트에 저장";});
 document.querySelectorAll(".nav-badge:not([data-desk])").forEach(b=>{const n=dueCount();b.textContent=n>99?"99+":n;b.hidden=!n;});}
let speechRun=0;
/* Listening speed for every voice on the site: x1 is normal, 0.1 steps from 0.1 to 2.
   Older saves kept 0.85 as "normal"; it reads as 1. speedControl() is the shared widget (sidebar, settings, studio). */
const SPEED_MIN=.1,SPEED_MAX=2,SPEED_PRESETS=[[.7,"천천히"],[1,"보통"],[1.3,"빠르게"]];
function speechRate(){let v=Number(state.settings.speed);if(!v||v===.85)v=1;return Math.min(SPEED_MAX,Math.max(SPEED_MIN,Math.round(v*10)/10));}
function setSpeechRate(v){v=Math.min(SPEED_MAX,Math.max(SPEED_MIN,Math.round(Number(v)*10)/10));if(!v)v=1;state.settings.speed=v;persist();
 document.querySelectorAll(".spd-chip-val").forEach(x=>x.textContent=v.toFixed(1)+"×");document.querySelectorAll("[data-speed-box]").forEach(b=>{b.querySelector(".spd-val").textContent=v.toFixed(1)+"×";
  b.querySelectorAll("[data-speed-set]").forEach(x=>x.classList.toggle("on",Number(x.dataset.speedSet)===v));
  const dn=b.querySelector('[data-speed-step="-1"]'),up=b.querySelector('[data-speed-step="1"]');if(dn)dn.disabled=v<=SPEED_MIN;if(up)up.disabled=v>=SPEED_MAX;});}
function speedControl(compact){const v=speechRate();
 return '<div class="spd'+(compact?" spd-compact":"")+'" data-speed-box role="group" aria-label="듣기 속도"><span class="spd-label">'+ic("volume",14)+'<span>듣기 속도</span></span>'+
  '<div class="spd-row"><button type="button" class="spd-btn" data-speed-step="-1" aria-label="속도 낮추기"'+(v<=SPEED_MIN?" disabled":"")+'>−</button><b class="spd-val" aria-live="polite">'+v.toFixed(1)+'×</b><button type="button" class="spd-btn" data-speed-step="1" aria-label="속도 높이기"'+(v>=SPEED_MAX?" disabled":"")+'>+</button></div>'+
  (compact?'':'<div class="spd-presets">'+SPEED_PRESETS.map(([x,t])=>'<button type="button" data-speed-set="'+x+'" class="'+(x===v?"on":"")+'"><span>'+t+'</span></button>').join("")+'</div>')+'</div>';}
document.addEventListener("click",e=>{const s=e.target.closest("[data-speed-step],[data-speed-set]");if(!s)return;e.preventDefault();
 if(s.dataset.speedSet)setSpeechRate(s.dataset.speedSet);else setSpeechRate(speechRate()+Number(s.dataset.speedStep)*.1);});
function stopSpeech(){speechRun++;if("speechSynthesis" in window)window.speechSynthesis.cancel();}
if("speechSynthesis" in window)window.speechSynthesis.getVoices();
function speak(value){PolyglotVoice.play("ja",String(value).split(/\n+/));}
function courseDone(c){return (DATABASE[c]||[]).filter((l,i)=>state.done[keyFor(c,i)]).length;}
function recommended(){if(itemFor(state.last)&&!state.done[state.last])return state.last;
  if(itemFor(state.last)){const c=state.last.split("-")[0];const next=DATABASE[c].findIndex((l,i)=>!state.done[keyFor(c,i)]);if(next>=0)return keyFor(c,next);}
  for(const c of [...LEVELS,"daily","business"]){const i=(DATABASE[c]||[]).findIndex((l,n)=>!state.done[keyFor(c,n)]);if(i>=0)return keyFor(c,i);}return "N5-0";
}
function lessonRoute(key){return "lesson/"+key.replace("-","/");}
function doneCount(){return Object.keys(state.done).filter(k=>itemFor(k)).length;}
function badge(c){return LEVELS.includes(c)?"JLPT "+c:COURSES[c][0];}
/* Situation pictures (scene-pick.js). */
const sceneThumb=(text,kind,key)=>globalThis.PolyglotScene?PolyglotScene.thumb(text,kind,key):"";
const sceneHead=(text,kind,key)=>globalThis.PolyglotScene?'<span class="scene-head" aria-hidden="true">'+PolyglotScene.svg(text,kind,key)+'</span>':"";
const sceneById=(id,key)=>globalThis.PolyglotScene?PolyglotScene.sceneFor(key,id):"";
function titleBlock(title,sub,extra=""){return '<div class="section-head"><div><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+extra+'</div>';}
const expressions=[
 ["お疲れさまです。","おつかれさまです","수고하십니다.","직장 동료에게 인사할 때"],
 ["お世話になっております。","おせわになっております","늘 신세 지고 있습니다.","거래처에 보내는 메일의 첫인사"],
 ["承知いたしました。","しょうちいたしました","알겠습니다.","거래처의 요청을 이해했다고 답할 때"],
 ["少々お待ちください。","しょうしょうおまちください","잠시만 기다려 주세요.","전화나 미팅에서 기다려 달라고 할 때"],
 ["お先に失礼します。","おさきにしつれいします","먼저 실례하겠습니다.","동료보다 먼저 퇴근할 때"],
 ["念のため確認いたします。","ねんのためかくにんいたします","혹시 모르니 확인하겠습니다.","착오를 막기 위해 다시 확인할 때"],
 ["ご都合はいかがですか。","ごつごうはいかがですか","시간 괜찮으신가요?","상대에게 일정이 맞는지 물을 때"]
];
function phraseToday(){return expressions[Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000)%expressions.length];}

