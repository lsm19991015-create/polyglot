"use strict";
/* Continuous listening: the dialogues, short texts and words of a run of textbook units, one after another.
     #listen/<lang>
   The voices are the device's own (voice.js). A silent sound loops underneath, so the phone treats the page as a player:
   its lock screen and earphone buttons work, and the screen can be kept on (some phones stop the voice when it goes off).
   What was chosen is kept in state.listen["<lang>"] = {l: level, a: first unit, b: last unit, k: "talk,words", m: meanings too, r: repeat;
   at, no: the level and unit studied when it was chosen}. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},B=()=>globalThis.PolyglotBook,V=()=>globalThis.PolyglotVoice;
PATHS.pause='<path d="M8 5v14M16 5v14" stroke-width="3"/>';
const KIND=[["talk","대화"],["text","짧은 글"],["words","단어"]];
let run=null,sleep=0,lock=null,quiet=null,token=0,wake=true;
const meanLang=()=>{const g=B().glossLang();return g;};
const allowed=lang=>B().available(lang).filter(l=>!globalThis.PolyglotLock||B().levels(lang).indexOf(l)<=PolyglotLock.open(lang));
/* The unit being studied. Without a range chosen since then, the last three units are offered. */
const nowAt=(lang,l)=>{const v=state.bookLast?.[lang];return v?.l===l?Number(/^\d+$/.test(v.no)?v.no:/^r\d$/.test(v.no)?v.no.slice(1)*10:0)||0:0;};
function pref(lang){
 const p=state.listen?.[lang]||{},all=allowed(lang),last=state.bookLast?.[lang]?.l,l=all.includes(p.l)&&(!last||p.at===last||!all.includes(last))?p.l:all.includes(last)?last:all[0],n=globalThis.PolyglotBookIndex[lang+"/"+l]?.units||1;
 const cur=Math.min(nowAt(lang,l),n),own=p.l===l&&p.a&&(p.no||0)===nowAt(lang,l),a=own?Math.min(p.a,n):Math.max(1,cur-2);
 return {l,a,b:own?Math.max(a,Math.min(p.b||a+4,n)):cur||Math.min(5,n),k:p.k||"talk,words",m:p.m!==false,r:!!p.r,n};
}
const bare=t=>String(t).replace(/[（(\[][^）)\]]*[）)\]]/g,"").replace(/[~～…]/g," ").trim();
/* Everything to be read, in order. */
function list(lang,p,bk){
 const out=[],k=p.k.split(",");
 for(const u of bk.units.filter(u=>u.no>=p.a&&u.no<=p.b)){
  if(k.includes("talk")&&u.dialogue?.lines){const ls=u.dialogue.lines,who=V().roles(ls);for(const x of ls)out.push({u:u.no,k:"대화",t:x.t,r:x.p,m:x.k,s:x.s,v:who.get(String(x.s||""))});}
  if(k.includes("text")&&u.reading?.text){const m=String(u.reading.k||"").split("\n");u.reading.text.split("\n").filter(Boolean).forEach((t,i,a)=>out.push({u:u.no,k:"짧은 글",t,m:a.length===m.length?m[i]:"",v:""}));}
  if(k.includes("words"))for(const w of u.vocab||[])out.push({u:u.no,k:"단어",t:w.w,r:w.r,m:w.k,v:"",w:1});
 }
 return out;
}
/* ---------- playing ---------- */
const on=()=>location.hash.split("/")[0]==="#listen";
/* One second of silence, looped. */
function silence(){if(quiet)return quiet;const n=8000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,"RIFF");d.setUint32(4,36+n,true);w(8,"WAVEfmt ");d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,"data");d.setUint32(40,n,true);b.fill(128,44);
 quiet=new Audio(URL.createObjectURL(new Blob([b],{type:"audio/wav"})));quiet.loop=true;return quiet;}
async function awake(yes){try{if(yes&&wake&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request("screen");lock.addEventListener("release",()=>{lock=null;});}if(!yes&&lock){await lock.release();lock=null;}}catch{lock=null;}}
function media(){
 const m=navigator.mediaSession;if(!m)return;
 try{if(!run){m.metadata=null;m.playbackState="none";return;}const x=run.q[run.i];m.metadata=new MediaMetadata({title:x.t.slice(0,80),artist:"폴리글롯 · "+B().label(run.lang,run.p.l)+" "+x.u,artwork:[{src:"assets/app/icon-512.png",sizes:"512x512",type:"image/png"}]});m.playbackState=run.on?"playing":"paused";
  for(const [k,f] of [["play",play],["pause",pause],["previoustrack",()=>jump(-1)],["nexttrack",()=>jump(1)]])m.setActionHandler(k,f);}catch{}
}
function say(){
 const my=++token,x=run.q[run.i],next=()=>{if(my!==token||!run?.on)return;step();},r=x.v==="f"?"女":x.v==="m"?"男":"";paint();media();
 const mean=()=>{const g=run.lang==="ko"?meanLang():"ko",t=bare(x.m||"");
  /* A word is said once more after its meaning. */
  if(my!==token||!run?.on)return;if(!x.w)return next();const twice=()=>{if(my===token&&run?.on)V().play(run.lang,[bare(x.t)||x.t],{end:next,fail:next});};
  if(run.p.m&&t&&(run.lang==="ko"?g!=="ko":true)&&V().list(g).length)V().play(g,[t],{end:twice,fail:twice});else twice();};
 const words=x.w?bare(x.t)||x.t:x.t;
 V().play(run.lang,[r?{s:r,t:words}:words],{end:()=>setTimeout(mean,x.w?250:0),fail:()=>{if(my===token)pause();}});
}
function step(){
 const was=run.q[run.i].u;run.i++;
 if(run.i>=run.q.length||run.q[run.i].u!==was)activity();
 if(run.i>=run.q.length){if(run.p.r){run.i=0;}else{run.i=run.q.length-1;run.end=true;pause();return;}}
 if(sleep&&Date.now()>=sleep){sleep=0;pause();toast(T8("정한 시간이 되어 멈췄습니다."));return;}
 say();
}
function play(){if(!run)return;if(run.end){run.i=0;run.end=false;}run.on=true;silence().play().catch(()=>{});awake(true);say();}
function pause(){if(!run)return;token++;run.on=false;stopSpeech();quiet?.pause();awake(false);paint();media();}
function jump(n){if(!run)return;run.end=false;run.i=Math.min(run.q.length-1,Math.max(0,run.i+n));if(run.on){stopSpeech();say();}else{paint();media();}}
function stop(){pause();run=null;sleep=0;media();}
/* ---------- the page ---------- */
function player(){
 const x=run.q[run.i],lang=run.lang,g=lang==="ko"?B().glossLang():"ko";
 return '<div class="ls-top"><span>'+S(B().label(lang,run.p.l))+' · '+S(x.u+"과")+' · '+S(x.k)+'</span><b>'+(run.i+1)+' / '+run.q.length+'</b></div><span class="bar"><i style="width:'+100*(run.i+1)/run.q.length+'%"></i></span>'+
  '<div class="ls-now" data-no-furi>'+(x.s?'<small translate="no" lang="'+ATTR[lang]+'">'+esc(x.s)+'</small>':'')+'<p class="'+(x.w?"word":"")+'" lang="'+ATTR[lang]+'" translate="no">'+esc(x.t)+'</p>'+(x.r&&lang!=="ko"?'<span class="ls-read" translate="no" lang="'+(lang==="zh"?"zh-Latn":ATTR[lang])+'">'+esc(x.r)+'</span>':'')+(x.m?'<span class="ls-mean"'+(lang==="ko"?' lang="'+g+'"':'')+'>'+esc(x.m)+'</span>':'')+'</div>'+
  '<div class="ls-ctl"><button type="button" class="round" data-ls="prev" aria-label="이전" title="이전">'+ic("left",22)+'</button><button type="button" class="ls-play" data-ls="'+(run.on?"pause":"play")+'" aria-label="'+(run.on?"멈춤":"재생")+'">'+ic(run.on?"pause":"play",30)+'</button><button type="button" class="round" data-ls="next" aria-label="다음" title="다음">'+ic("chev",22)+'</button></div>'+
  '<div class="ls-foot"><label><span>멈춤 예약</span><select data-ls-sleep>'+[[0,"안 함"],[15,"15분 뒤"],[30,"30분 뒤"],[60,"60분 뒤"]].map(([v,t])=>'<option value="'+v+'"'+(v===run.nap?" selected":"")+'>'+t+'</option>').join("")+'</select></label>'+(navigator.wakeLock?'<label class="ls-chk"><input type="checkbox" data-ls-wake'+(wake?" checked":"")+'><span>화면 켜 두기</span></label>':'')+'<button type="button" class="text-link" data-ls="stop">다시 고르기</button></div>';
}
function paint(){
 const box=document.querySelector("#ls-player");if(!box||!run)return;const f=document.activeElement?.dataset?.ls,open=document.activeElement?.matches?.("[data-ls-sleep]");
 if(open){box.querySelector(".ls-now").outerHTML=player().match(/<div class="ls-now"[\s\S]*?<\/div>/)[0];return;}
 box.innerHTML=player();if(f)box.querySelector('[data-ls="'+f+'"],[data-ls="'+({play:"pause",pause:"play"}[f]||f)+'"]')?.focus();
}
function page(lang){
 if(!LANG_CODES.includes(lang)||!B()||!V())return home();
 const head=pageHead("이어 듣기","교재의 대화와 단어를 끊기지 않고 이어서 듣습니다.");if(run&&run.lang!==lang)stop();
 if(run)return head+'<section class="panel ls" id="ls-player">'+player()+'</section>';
 const p=pref(lang),k=p.k.split(","),nums=Array.from({length:p.n},(_,i)=>i+1),opt=(v,t,c)=>'<option value="'+attr(v)+'"'+(v===c?" selected":"")+'>'+esc(t)+'</option>',bk=B().data(lang,p.l);if(!bk)B().ensure(lang,p.l);
 V().prepare("book/"+lang+"/"+p.l);return head+'<section class="panel ls-set"><div class="hw-grid"><label class="field"><span>레벨</span><select data-ls-in="l">'+allowed(lang).map(l=>opt(l,B().label(lang,l),p.l)).join("")+'</select></label><label class="field"><span>시작</span><select data-ls-in="a">'+nums.map(n=>opt(n,n+"과",p.a)).join("")+'</select></label><label class="field"><span>끝</span><select data-ls-in="b">'+nums.map(n=>opt(n,n+"과",p.b)).join("")+'</select></label></div>'+
  '<fieldset class="ls-kinds"><legend>들을 내용</legend>'+KIND.map(([v,t])=>'<label><input type="checkbox" data-ls-k="'+v+'"'+(k.includes(v)?" checked":"")+'><span>'+t+'</span></label>').join("")+'</fieldset><fieldset class="ls-kinds"><legend>듣는 방법</legend>'+(lang==="ko"&&B().glossLang()==="ko"?'':'<label><input type="checkbox" data-ls-in="m"'+(p.m?" checked":"")+'><span>단어 뜻도 듣기</span></label>')+'<label><input type="checkbox" data-ls-in="r"'+(p.r?" checked":"")+'><span>끝나면 처음부터 다시</span></label></fieldset>'+
  '<button type="button" class="btn primary" data-ls="start"'+(bk&&p.k?"":" disabled")+'>'+ic("play",16)+'<span>'+(bk?"듣기 시작":"교재를 불러오는 중입니다…")+'</span></button><p class="muted">기기의 음성으로 읽습니다. 휴대폰에 따라 화면이 꺼지면 소리가 멈출 수 있어 듣는 동안 화면을 켜 둡니다.</p></section>';
}
const set=(lang,v)=>{const {n,...p}=pref(lang);const o={...p,...v};o.at=state.bookLast?.[lang]?.l||"";o.no=nowAt(lang,o.l);(state.listen||(state.listen={}))[lang]=o;persist();render(false);};
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-ls]");if(!b)return;const k=b.dataset.ls,lang=location.hash.split("/")[1];
 if(k==="start"){const p=pref(lang),bk=B().data(lang,p.l),q=bk?list(lang,p,bk):[];if(!q.length){toast(T8("들을 내용이 없습니다. 다른 단원이나 내용을 골라 주세요."));return;}run={lang,p,q,i:0,on:false,nap:0};render(false);play();}
 else if(k==="play")play();else if(k==="pause")pause();else if(k==="prev")jump(-1);else if(k==="next")jump(1);else if(k==="stop"){stop();render(false);}
});
document.addEventListener("change",e=>{
 const d=e.target.dataset||{},lang=location.hash.split("/")[1];
 if(d.lsSleep!=null){run.nap=Number(e.target.value);sleep=run.nap?Date.now()+run.nap*6e4:0;e.target.blur();return;}
 if(d.lsWake!=null){wake=e.target.checked;awake(wake&&!!run?.on);return;}
 if(d.lsK){const k=new Set(pref(lang).k.split(",").filter(Boolean));e.target.checked?k.add(d.lsK):k.delete(d.lsK);if(!k.size){e.target.checked=true;return;}set(lang,{k:KIND.map(x=>x[0]).filter(x=>k.has(x)).join(",")});return;}
 if(!d.lsIn)return;const i=d.lsIn,v=i==="m"||i==="r"?e.target.checked:i==="l"?e.target.value:Number(e.target.value),p=pref(lang);
 set(lang,i==="l"?{l:v,a:1,b:Math.min(5,globalThis.PolyglotBookIndex[lang+"/"+v].units)}:i==="a"?{a:v,b:Math.max(v,p.b)}:i==="b"?{b:v,a:Math.min(v,p.a)}:{[i]:v});
});
addEventListener("hashchange",()=>{if(run&&!on())stop();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&run?.on)awake(true);});
globalThis.PolyglotListen={page,list,get run(){return run;}};
})();
