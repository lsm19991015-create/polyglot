"use strict";
/* Reading aloud, recorded and sent to the teacher.
     #record/<lang>/<level>/<unit>   the learner reads the dialogue of a textbook unit, listens to it and sends it
   Given as homework (homework.js, kind "record"). It is written work without writing: the entry and the answer are kept
   where fix.js keeps texts, state.sent["<lang>/rec-<level>-<unit>"] = {t: what was read, l, n, at, rec: 1}, and the teacher finds it
   among the texts (#fixes) with a player. The sound itself is a document of its own, recordings/{uid}_{lang}-{level}-{unit} =
   {b: bytes, type, at}: at most 900 KB, one for each unit. That needs a rule in the database (setup/README.md); until it is there,
   nothing on the site offers recordings. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,A=()=>globalThis.PolyglotAccount,B=()=>globalThis.PolyglotBook,F=()=>globalThis.PolyglotFix;
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},LIMIT=9e5,SECONDS=180,KEEP=10,KEY="polyglot-rec";
const keyOf=(lang,level,no)=>lang+"/rec-"+level+"-"+no,fileOf=(uid,k)=>uid+"_"+k.replace("/rec-","-");
const routeOf=k=>{const [,lang,level,no]=/^(\w+)\/rec-(.+)-(\d+)$/.exec(k)||[];return lang?"record/"+lang+"/"+level+"/"+no:"";};
/* Whether the database takes recordings: asked once a week, and every hour until it does. */
let known=null;try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Date.now()-v.at<(v.ok?6048e5:36e5))known=v.ok;}catch{}
let asking=null;
const ready=()=>{if(known===null&&!asking&&viewer&&!viewer.trial)asking=A().canRecord().then(ok=>{known=ok;try{localStorage.setItem(KEY,JSON.stringify({ok,at:Date.now()}));}catch{}if(ok&&/^#(homework|record|speaking)/.test(location.hash)&&!document.activeElement?.matches("input,textarea,select"))render(false);}).catch(()=>{asking=null;});return known===true;};
/* ---------- the learner ---------- */
let rec=null,take=null,busy=false;/* take: {k, blob, url, s} */
const clock=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const drop=()=>{if(take)URL.revokeObjectURL(take.url);take=null;};
const stop=()=>{try{if(rec?.m.state==="recording")rec.m.stop();}catch{}};
async function start(k){
 if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder){toast(T8("이 브라우저에서는 녹음을 지원하지 않습니다."));return;}
 stopSpeech();let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});}catch{toast(T8("마이크 사용을 허용해 주세요. 주소창 옆의 자물쇠에서 바꿀 수 있습니다."));return;}
 const off=()=>st.getTracks().forEach(t=>t.stop());if(rec||location.hash.slice(1)!==routeOf(k)){off();return;}
 const type=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus"].find(t=>MediaRecorder.isTypeSupported?.(t));let m;try{m=new MediaRecorder(st,{...(type?{mimeType:type}:{}),audioBitsPerSecond:24000});}catch{off();toast(T8("이 브라우저에서는 녹음을 지원하지 않습니다."));return;}
 const parts=[],me=rec={m,k,at:Date.now(),size:0,quiet:false};
 m.ondataavailable=e=>{parts.push(e.data);me.size+=e.data.size;if(me.size>LIMIT-4e4){toast(T8("녹음할 수 있는 길이가 다 찼습니다."));stop();}};
 m.onstop=()=>{off();clearInterval(me.tick);rec=null;const blob=new Blob(parts,{type:(m.mimeType||"audio/webm").split(";")[0]});if(!me.quiet&&blob.size>500){drop();take={k,blob,url:URL.createObjectURL(blob),s:(Date.now()-me.at)/1000};}if(viewer&&location.hash.slice(1)===routeOf(k))render(false);};
 me.tick=setInterval(()=>{const s=(Date.now()-me.at)/1000,e=document.querySelector("[data-rec-time]");if(e)e.textContent=clock(s);if(s>=SECONDS)stop();},250);
 m.start(1000);render(false);
}
async function send(){
 const {k,blob}=take,[,lang,level,no]=routeOf(k).split("/"),u=unit(lang,level,no);if(busy||!u)return;
 if(blob.size>LIMIT){toast(T8("녹음이 너무 깁니다. 조금 짧게 다시 녹음해 주세요."));return;}
 busy=true;render(false);
 try{
  await A().putRecording(fileOf(viewer.id,k),new Uint8Array(await blob.arrayBuffer()),blob.type);
  const all=state.sent||(state.sent={}),old=Object.keys(all).filter(x=>all[x]?.rec&&x!==k).sort((a,b)=>all[a].at-all[b].at);
  for(const x of old.slice(0,Math.max(0,old.length-KEEP+1))){delete all[x];A().dropRecording(fileOf(viewer.id,x)).catch(()=>{});}
  all[k]={t:text(u),l:level,n:u.no+"과 · "+u.title,at:Date.now(),rec:1};drop();activity();toast(T8("선생님께 보냈습니다."));
 }catch(e){console.warn(e);toast(T8(e?.code==="permission-denied"?"녹음을 보낼 권한이 아직 설정되지 않았습니다. 관리자에게 문의하세요.":"녹음을 보내지 못했습니다. 연결을 확인하고 다시 시도해 주세요."));}
 busy=false;render(false);
}
const unit=(lang,level,no)=>B().data(lang,level)?.units.find(u=>u.no===Number(no));
const text=u=>u.dialogue.lines.map(l=>(l.s?l.s+": ":"")+l.t).join("\n").slice(0,3500);
function page(lang,level,no){
 const back='<div class="lx-top"><a href="'+(globalThis.PolyglotHomework?.any()?'#homework">'+ic("left",15)+'숙제':'#speaking/'+attr(lang)+'">'+ic("left",15)+'말하기 연습')+'</a></div>';
 const L=globalThis.PolyglotLock,at=L?.levels(lang).indexOf(level);if(!B().levels(lang).includes(level))return home();
 if(viewer.role==="member"&&!(L.free(lang,at)||L.given()))return back+'<section class="panel empty-panel"><h2>레벨은 아직 잠겨 있습니다</h2></section>';
 if(!B().data(lang,level)){B().ensure(lang,level);return back+'<section class="panel"><p class="empty-small">교재를 불러오는 중입니다…</p></section>';}
 const u=unit(lang,level,no);if(!u)return home();
 const k=keyOf(lang,level,no),s=state.sent?.[k],f=s&&viewer.fixes?.[k]?.at>=s.at?viewer.fixes[k]:null,on=rec?.k===k,mine=take?.k===k;
 if(f&&s.seen!==f.at){s.seen=f.at;setTimeout(persist);}
 const tool=on?'<button type="button" class="btn primary rc-go on" data-rc="stop">'+ic("mic",18)+S("녹음 마치기")+'</button><b class="rc-time" data-rec-time>'+clock((Date.now()-rec.at)/1000)+'</b>'
  :mine?'<audio controls src="'+take.url+'"></audio><div class="group"><button type="button" class="btn" data-rc="start"'+(busy?" disabled":"")+'>'+S("다시 녹음")+'</button><button type="button" class="btn primary" data-rc="send"'+(busy?" disabled":"")+'>'+S(busy?"보내는 중입니다…":"선생님께 보내기")+'</button></div>'
  :'<button type="button" class="btn primary rc-go" data-rc="start">'+ic("mic",18)+S(s?"다시 녹음":"녹음 시작")+'</button>';
 return back+pageHead(u.no+"과 · "+u.title,"아래 대화를 소리 내어 읽고 녹음해 선생님께 보내세요. 보내기 전에 들어 볼 수 있습니다.")+
  (f?'<section class="panel fx"><div class="bk-sec-head"><h2>'+ic("mic",18)+'<span>선생님 의견</span></h2><span class="tag">답이 왔습니다</span></div>'+said(f)+'</section>':s?'<section class="panel rc-wait"><p>'+S(todayKey(new Date(s.at))+"에 보냈습니다.")+' <span>선생님이 들으면 의견이 여기에 나타납니다.</span></p></section>':'')+
  '<section class="panel rc-text"><div class="rc-lines" lang="'+ATTR[lang]+'" translate="no">'+u.dialogue.lines.map(l=>'<p>'+(l.s?'<b>'+esc(l.s)+'</b>':'')+'<span>'+esc(l.t)+'</span></p>').join("")+'</div></section>'+
  '<section class="panel rc-bar" role="group" aria-label="녹음">'+tool+'</section>';
}
const said=f=>f.m?'<div class="fx-say"><p translate="no" data-no-furi>'+esc(f.m)+'</p></div>':'<p class="fx-good">'+ic("check",15)+S("잘 읽었습니다")+'</p>';
/* ---------- the teacher (fix.js draws the card) ---------- */
const urls=new Map();
const player=(uid,k)=>{const id=fileOf(uid,k);return '<div class="rc-play" data-rc-id="'+attr(id)+'">'+(urls.has(id)?'<audio controls src="'+urls.get(id)+'"></audio>':'<button type="button" class="btn" data-rc="hear">'+ic("volume",16)+S("녹음 듣기")+'</button>')+'</div>';};
async function hear(b){
 const box=b.closest("[data-rc-id]"),id=box.dataset.rcId;b.disabled=true;
 try{const r=await A().getRecording(id);if(!r){box.innerHTML='<p class="muted">'+S("녹음 파일이 남아 있지 않습니다.")+'</p>';return;}
  urls.set(id,URL.createObjectURL(new Blob([r.b],{type:/^audio\/[\w-]+$/.test(r.type)?r.type:"audio/webm"})));if(box.isConnected){box.innerHTML='<audio controls src="'+urls.get(id)+'"></audio>';box.firstChild.play().catch(()=>{});}}
 catch(e){console.warn(e);b.disabled=false;toast(T8("녹음을 불러오지 못했습니다. 다시 시도해 주세요."));}
}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-rc]");if(!b)return;const k=b.dataset.rc;
 if(k==="hear")hear(b);else if(k==="stop")stop();else if(k==="send")send();else if(k==="start"){const [,l,v,n]=location.hash.slice(1).split("/");drop();start(keyOf(l,v,n));}
});
/* Leaving the page ends the recording and lets go of the microphone. */
addEventListener("hashchange",()=>{if(rec){rec.quiet=true;stop();}drop();if(location.hash==="#fixes")urls.clear();});
globalThis.PolyglotRecord={ready,page,player,said,keyOf,routeOf};
})();
