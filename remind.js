"use strict";
/* Reminders without a server of our own:
   - a calendar entry that repeats (a Google Calendar link or an .ics file), which works on every phone;
   - a notification from the site: while it is open, and in the installed app on Android and computers also when it is
     closed (sw.js, periodic background sync; the browser decides when, about once a day);
   - the number of cards due and homework left on the installed app's icon.
   Kept on this device only: localStorage "polyglot-remind" = {on, time: "20:00", days: "all"|"work"}. What sw.js needs
   to know is put in its cache as remind.json. */
(()=>{
const T8=x=>globalThis.PolyglotI18n?.tr(x)??x,KEY="polyglot-remind",FILE="./remind.json",site=()=>location.href.split(/[?#]/)[0];
const get=()=>{try{return {on:false,time:"20:00",days:"all",...JSON.parse(localStorage.getItem(KEY)||"{}")};}catch{return {on:false,time:"20:00",days:"all"};}};
const put=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));}catch{}};
const can=()=>"Notification" in window&&"serviceWorker" in navigator;
const left=()=>{const c=dueCount(),h=globalThis.PolyglotHomework?.open().length||0;return {c,h};};
function words(){const {c,h}=left();return {title:T8("오늘의 학습을 시작해 보세요"),body:[c?T8("복습할 카드 "+c+"장"):"",h?T8("남은 숙제 "+h+"개"):""].filter(Boolean).join(" · ")||T8("짧게라도 매일 하면 오래 기억됩니다.")};}
/* The facts sw.js uses when the site is closed. */
async function tell(){
 if(!viewer)return;const r=get(),{c,h}=left();
 try{(c+h)?navigator.setAppBadge?.(c+h)?.catch(()=>{}):navigator.clearAppBadge?.()?.catch(()=>{});}catch{}
 if(!("caches" in window)||!r.on&&!localStorage.getItem(KEY))return;
 try{const k=(await caches.keys()).find(k=>k.startsWith("polyglot-"));if(!k)return;const cache=await caches.open(k),old=await cache.match(FILE).then(x=>x?.json()).catch(()=>null);
  await cache.put(FILE,new Response(JSON.stringify({...r,on:r.on&&Notification.permission==="granted",last:state.activity[todayKey()]?todayKey():"",shown:old?.shown||"",...words()}),{headers:{"content-type":"application/json"}}));}catch(e){console.warn(e);}
}
const workday=(d=new Date())=>d.getDay()>0&&d.getDay()<6;
let shown="";
/* While the site is open. */
async function check(){
 const r=get();if(!viewer||!r.on||!can()||Notification.permission!=="granted"||shown===todayKey()||state.activity[todayKey()]||r.days==="work"&&!workday())return;
 const now=new Date();if(String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0")<r.time)return;
 shown=todayKey();const w=words();try{(await navigator.serviceWorker.ready).showNotification(w.title,{body:w.body,icon:"assets/app/icon-192.png",tag:"study",data:{url:"./#home"}});}catch(e){console.warn(e);}
}
async function sync(on){try{const g=await navigator.serviceWorker.ready;if(!g.periodicSync)return false;if(!on){await g.periodicSync.unregister("study");return true;}const p=await navigator.permissions.query({name:"periodic-background-sync"});if(p.state!=="granted")return false;await g.periodicSync.register("study",{minInterval:6*36e5});return true;}catch{return false;}}
/* ---------- calendar ---------- */
const two=n=>String(n).padStart(2,"0"),stamp=d=>d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+"T"+two(d.getHours())+two(d.getMinutes())+"00";
const safe=t=>t.replace(/\\/g,"\\\\").replace(/([,;])/g,"\\$1").replace(/\n/g,"\\n");
/* Lines of a calendar file may not be longer than 75 bytes. */
const fold=l=>{const e=new TextEncoder();let out="",n=0;for(const c of l){const k=e.encode(c).length;if(n+k>73){out+="\r\n ";n=1;}out+=c;n+=k;}return out;};
function ics(ev){
 const a=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Polyglot//Study//KO","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+ev.id+"@polyglot","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),...(ev.day?["DTSTART;VALUE=DATE:"+ev.day.replace(/-/g,"")]:["DTSTART:"+stamp(ev.at),"DTEND:"+stamp(new Date(+ev.at+18e5))]),...(ev.rule?["RRULE:"+ev.rule]:[]),"SUMMARY:"+safe(ev.title),"DESCRIPTION:"+safe(ev.text+"\n"+site()),"URL:"+site(),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+safe(ev.title),"TRIGGER:"+(ev.day?"-PT4H":"PT0M"),"END:VALARM","END:VEVENT","END:VCALENDAR"];
 return a.map(fold).join("\r\n")+"\r\n";
}
function download(ev,name){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics(ev)],{type:"text/calendar"}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
function daily(r){const [h,m]=r.time.split(":").map(Number),d=new Date();d.setHours(h,m,0,0);if(d<new Date())d.setDate(d.getDate()+1);while(r.days==="work"&&!workday(d))d.setDate(d.getDate()+1);return {id:"daily",at:d,rule:r.days==="work"?"FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR":"FREQ=DAILY",title:T8("폴리글롯 외국어 공부"),text:T8("오늘의 학습을 시작해 보세요")};}
const google=ev=>"https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(ev.title)+"&dates="+stamp(ev.at)+"/"+stamp(new Date(+ev.at+18e5))+"&recur="+encodeURIComponent("RRULE:"+ev.rule)+"&details="+encodeURIComponent(ev.text+"\n"+site());
/* ---------- the dialog ---------- */
function dialog(){
 const r=get(),ok=can(),deny=ok&&Notification.permission==="denied";
 openDialog('<form class="rm-form" data-rm-form><div class="modal-top"><h2>학습 알림</h2><button type="button" class="round" data-dismiss aria-label="닫기">'+ic("close",15)+'</button></div><div class="pn-two"><label class="field"><span>시각</span><input type="time" name="time" required value="'+attr(r.time)+'"></label><label class="field"><span>요일</span><select name="days"><option value="all"'+(r.days==="all"?" selected":"")+'>매일</option><option value="work"'+(r.days==="work"?" selected":"")+'>월요일부터 금요일까지</option></select></label></div>'+
  '<section><h3>캘린더 알림</h3><p>휴대폰 캘린더가 정한 시각에 알려 줍니다. 모든 기기에서 됩니다.</p><div class="group"><a class="btn" data-rm-google target="_blank" rel="noopener" href="'+attr(google(daily(r)))+'">Google 캘린더</a><button type="button" class="btn" data-rm="ics">iPhone · 다른 캘린더</button></div></section>'+
  '<section><h3>이 기기의 알림</h3>'+(ok?'<label class="rm-on"><input type="checkbox" name="on"'+(r.on&&!deny?" checked":"")+(deny?" disabled":"")+'><span>그날 공부하지 않았으면 알려 주기</span></label><p>'+(deny?'브라우저에서 이 사이트의 알림이 꺼져 있습니다. 브라우저 설정에서 허용해 주세요.':'사이트가 열려 있을 때 알려 줍니다. 안드로이드와 컴퓨터에 설치한 앱은 닫혀 있어도 하루 한 번쯤 알려 주며, 시각은 조금 다를 수 있습니다.')+'</p>':'<p>이 브라우저에서는 쓸 수 없습니다. 캘린더 알림을 이용해 주세요.</p>')+'</section><div class="group"><button class="btn primary">저장</button></div></form>');
}
const read=f=>({on:!!f.on?.checked,time:f.time.value||"20:00",days:f.days.value});
document.addEventListener("click",e=>{
 const h=e.target.closest?.("[data-rm-hw]");if(h){const x=(viewer.homework||{})[h.dataset.rmHw];if(x)download({id:"hw-"+h.dataset.rmHw,day:x.due,title:T8("폴리글롯 숙제 마감"),text:T8("숙제 "+x.items.length+"개")+(x.note?"\n"+x.note:"")},"polyglot-homework.ics");return;}
 const b=e.target.closest?.("[data-rm]");if(!b)return;if(b.dataset.rm==="open")dialog();
 if(b.dataset.rm==="ics"){const r=read(b.closest("form"));download(daily(r),"polyglot-study.ics");}
});
document.addEventListener("input",e=>{const f=e.target.closest?.("[data-rm-form]");if(f&&f.time.value)f.querySelector("[data-rm-google]").href=google(daily(read(f)));});
document.addEventListener("submit",async e=>{
 const f=e.target.closest?.("[data-rm-form]");if(!f)return;e.preventDefault();const r=read(f);
 if(r.on&&Notification.permission!=="granted"&&await Notification.requestPermission()!=="granted"){r.on=false;put(r);dialog();toast(T8("알림이 허용되지 않아 켜지 못했습니다."));return;}
 put(r);await tell();sync(r.on);closeDialog();toast(T8(r.on?"학습 알림을 켰습니다.":"학습 알림 설정을 저장했습니다."));
});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")tell();else check();});
setInterval(check,60000);setTimeout(()=>{tell();check();if(get().on)sync(true);},9000);
/* The row in the settings, and the button on homework with a deadline. */
const row=()=>'<button type="button" class="set-look" data-rm="open">'+ic("clock",19)+'<span>학습 알림<small>정한 시각에 알려 주기</small></span>'+ic("chev",15)+'</button>';
globalThis.PolyglotRemind={row,ics,daily,tell,check};
})();
