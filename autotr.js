"use strict";
/* Translation remote: a floating button that turns automatic translation of the whole page on and off.
   The interface dictionary (i18n.js) handles menus and buttons; this translates whatever Korean is left,
   such as explanations, lesson notes and word meanings, with the browser's on-device translator
   (the Translator API in current desktop Chrome). Browsers without it, such as Safari, Firefox and
   phones, use Google's website translator instead (translate.google.com/translate_a/element.js).
   Text in the language being studied carries a lang attribute and translate="no" and is never
   translated; nor are the learner's name and e-mail. Turning it off reloads the page, which brings
   the Korean back. */
(()=>{
const KEY="polyglot-auto-tr",UIKEY="polyglot-ui-lang";
const TARGETS=["en","ja","zh"],NAMES={ko:"한국어",en:"English",ja:"日本語",zh:"中文"};
const HANGUL=/[가-힣]/;
const NO_AUTO='[lang]:not(html),[translate="no"],script,style,textarea,ruby,.tr-remote,[data-no-auto]';
const T={
 ko:{btn:"번역",title:"자동 번역",lang:"번역할 언어",on:"해설·단어 뜻까지 자동 번역",note:"학습 중인 언어의 문장은 그대로 둡니다.",
   unsupported:"이 브라우저는 자동 번역을 지원하지 않습니다. PC용 Chrome 최신 버전에서 쓸 수 있습니다. 다른 브라우저에서는 브라우저 메뉴의 ‘번역’을 이용해 주세요. 학습 문장은 번역되지 않도록 표시해 두었습니다.",
   unavailable:"이 언어로는 기기 내 번역을 쓸 수 없습니다.",web:"Google 번역으로 번역합니다. 해설 문장이 Google로 전송되며, 이름과 이메일은 보내지 않습니다.",webFail:"번역 서비스를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.",download:"번역 모델을 내려받는 중… ",start:"눌러서 번역 시작",busy:"번역 중… 남은 문장 ",done:"번역 완료",fail:"번역하지 못했습니다. 다시 시도해 주세요.",off:"꺼짐"},
 en:{btn:"Translate",title:"Auto translation",lang:"Translate into",on:"Also translate explanations and word meanings",note:"Sentences in the language you are studying stay as they are.",
   unsupported:"This browser has no built-in translator. It works in the latest desktop Chrome. In other browsers, use the browser's own Translate menu; study sentences are marked so they are not translated.",
   unavailable:"On-device translation is not available for this language.",web:"Translated with Google Translate. Explanations are sent to Google; your name and e-mail are not.",webFail:"Could not load the translation service. Check your connection and try again.",download:"Downloading the translation model… ",start:"Tap to start translating",busy:"Translating… sentences left ",done:"Translated",fail:"Could not translate. Please try again.",off:"Off"},
 ja:{btn:"翻訳",title:"自動翻訳",lang:"翻訳する言語",on:"解説や単語の意味も自動翻訳",note:"学習中の言語の文はそのまま残します。",
   unsupported:"このブラウザは自動翻訳に対応していません。PC版の最新Chromeで使えます。ほかのブラウザでは、ブラウザのメニューの「翻訳」をお使いください。学習用の文は翻訳されないよう指定してあります。",
   unavailable:"この言語では端末内の翻訳を使えません。",web:"Google翻訳で翻訳します。解説の文はGoogleに送信されますが、名前とメールアドレスは送信しません。",webFail:"翻訳サービスを読み込めませんでした。インターネット接続を確認して、もう一度お試しください。",download:"翻訳モデルをダウンロード中… ",start:"タップして翻訳を開始",busy:"翻訳中… 残り ",done:"翻訳しました",fail:"翻訳できませんでした。もう一度お試しください。",off:"オフ"},
 zh:{btn:"翻译",title:"自动翻译",lang:"翻译成",on:"讲解和词义也自动翻译",note:"正在学习的语言的句子保持原样。",
   unsupported:"此浏览器不支持内置翻译。请使用最新版电脑端 Chrome。其他浏览器可使用浏览器菜单中的“翻译”，学习用的句子已标记为不翻译。",
   unavailable:"此语言无法使用设备端翻译。",web:"使用 Google 翻译。讲解文字会发送给 Google，姓名和邮箱不会发送。",webFail:"无法加载翻译服务，请检查网络连接后重试。",download:"正在下载翻译模型… ",start:"点击开始翻译",busy:"正在翻译… 剩余 ",done:"翻译完成",fail:"无法翻译，请重试。",off:"关闭"}
};
const ui=()=>globalThis.PolyglotI18n?.lang||"ko";
const words=()=>T[ui()]||T.ko;
const api=()=>globalThis.Translator;
let on=false;try{on=localStorage.getItem(KEY)==="1";}catch{}
let pending="en",engine="",translator=null,status="",queue=[],queued=new WeakSet(),running=false,total=0;
const cache=new Map(),originals=new WeakMap();
const target=()=>TARGETS.includes(ui())?ui():"en";

/* Sentences are translated whole. A paragraph such as "「時間」은 시간입니다" holds a Japanese word with
   furigana in the middle; translating the Korean pieces on either side separately gives broken text.
   So the nearest element whose content is plain text and inline markup is sent as one sentence, with
   each protected piece (furigana, words in the language being studied, icons) replaced by a marker
   ⟦n⟧ that is put back after translation. If the translator drops a marker, the pieces are translated
   one by one as before. */
const INLINE=new Set(["B","STRONG","EM","I","U","SPAN","SMALL","MARK","SUB","SUP","Q","CITE","ABBR","TIME","S","DEL","INS"]);
const KEEP='ruby,[lang]:not(html),[translate="no"],img,svg,br,code,kbd,wbr';
const units=new WeakSet(),done=new WeakSet();
/* Only true running text counts: a span shown as its own line (a label above a title, say) is a separate item. */
function simple(el){
 for(const c of el.children){
  if(c.matches(KEEP))continue;
  if(!INLINE.has(c.tagName)||c.hasAttribute("data-i18n")||!getComputedStyle(c).display.startsWith("inline")||!simple(c))return false;
 }
 return true;
}
function unitFor(node){
 let el=node.parentElement;
 while(el&&INLINE.has(el.tagName)&&!el.matches(KEEP))el=el.parentElement;
 if(!el||el===document.body||el.closest(NO_AUTO))return null;
 if(el.childNodes.length<2||!simple(el))return null;
 return el;
}
function serialize(el,keep){
 let out="";
 for(const c of el.childNodes){
  if(c.nodeType===3)out+=c.data;
  else if(c.nodeType===1){if(c.matches(KEEP)){out+="⟦"+keep.length+"⟧";keep.push(c);}else out+=serialize(c,keep);}
 }
 return out;
}
function rebuild(el,text,keep){
 const parts=text.split(/⟦\s*(\d+)\s*⟧/),seen=new Set(),nodes=[];
 for(let i=0;i<parts.length;i++){
  if(i%2){const k=+parts[i];if(!keep[k]||seen.has(k))return false;seen.add(k);nodes.push(keep[k]);}
  else if(parts[i])nodes.push(document.createTextNode(parts[i]));
 }
 if(seen.size!==keep.length)return false;
 el.replaceChildren(...nodes);return true;
}
/* Text the dictionary did not translate comes here (see i18n.js). */
function want(node){
 if(!on||engine==="web"||queued.has(node))return;
 const p=node.parentElement;if(!p||p.closest(NO_AUTO))return;
 if(!HANGUL.test(node.data))return;
 const u=unitFor(node);
 if(u){if(done.has(u)||units.has(u))return;units.add(u);queue.push({unit:u});}
 else{queued.add(node);queue.push(node);}
 total++;if(translator)pump();
}
function wantAttr(el,name){
 if(!on||engine==="web"||el.closest(NO_AUTO))return;
 const v=el.getAttribute(name);if(!v||!HANGUL.test(v))return;
 queue.push({el,name});total++;if(translator)pump();
}
function visible(n){
 const el=n.unit||n.el||n.parentElement;if(!el)return false;
 const r=el.getBoundingClientRect();return r.bottom>-200&&r.top<innerHeight+400&&r.width>0;
}
async function one(text){
 const key=text.trim();if(!key)return text;
 if(!cache.has(key))cache.set(key,translator.translate(key).catch(()=>null));
 const out=await cache.get(key);if(out==null)return text;
 return text.replace(key,out);
}
/* Translated text is marked so the furigana pass (study.js) leaves it alone. */
const mark=el=>el&&el.setAttribute("data-auto-tr","");
async function translateUnit(el){
 units.delete(el);
 if(!el.isConnected)return;
 const keep=[],before=serialize(el,keep);
 if(!HANGUL.test(before.replace(/⟦\d+⟧/g,"")))return;
 const out=await one(before.replace(/\s+/g," "));
 if(!el.isConnected)return;
 const check=[];if(serialize(el,check)!==before)return;
 done.add(el);mark(el);
 if(rebuild(el,out,keep))return;
 /* The translator lost a marker: translate each piece on its own instead. */
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(KEEP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const list=[];let n;while((n=w.nextNode()))if(HANGUL.test(n.data))list.push(n);
 for(const t of list){const b=t.data,o=await one(b);if(t.isConnected&&t.data===b)t.data=o;}
}
async function pump(){
 if(running||!translator)return;running=true;
 try{
  while(queue.length){
   let i=queue.findIndex((n,k)=>k<60&&visible(n));if(i<0)i=0;
   const item=queue.splice(i,1)[0];
   if(item.unit)await translateUnit(item.unit);
   else if(item.el){if(!item.el.isConnected)continue;const v=item.el.getAttribute(item.name);if(v&&HANGUL.test(v))item.el.setAttribute(item.name,await one(v));}
   else{
    const n=item;queued.delete(n);
    if(!n.isConnected||!HANGUL.test(n.data))continue;
    const before=n.data,out=await one(before);
    if(n.isConnected&&n.data===before&&out!==before){originals.set(n,before);n.data=out;mark(n.parentElement);}
   }
   if(queue.length%10===0)paint(words().busy+queue.length);
  }
  paint(words().done);
 }finally{running=false;}
}
function scan(root=document.body){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode()))want(n);
 root.querySelectorAll?.("[placeholder],[title],[aria-label]").forEach(el=>["placeholder","title","aria-label"].forEach(a=>wantAttr(el,a)));
}
/* Some browsers expose the API but never answer; give up after a few seconds. */
const within=(promise,ms,fallback)=>Promise.race([promise,new Promise(r=>setTimeout(()=>r(fallback),ms))]);
async function availability(t){
 try{return await within(api().availability({sourceLanguage:"ko",targetLanguage:t}),5000,"unavailable");}catch{return "unavailable";}
}
/* Starting may need a click: the first time, the browser downloads the language model. */
async function start(fromClick){
 const t=target(),a=api()?await availability(t):"unavailable";
 if(a!=="unavailable"){
  if(a!=="available"&&!fromClick){paint(words().start,true);return false;}
  try{
   translator=await api().create({sourceLanguage:"ko",targetLanguage:t,monitor(m){m.addEventListener("downloadprogress",e=>paint(words().download+Math.round((e.loaded||0)*100)+"%"));}});
   engine="device";scan();pump();return true;
  }catch{/* fall back to the web translator */}
 }
 return startWeb(t);
}
/* Google's website translator, for browsers without an on-device one. It translates the whole page,
   skipping everything marked translate="no", and keeps translating what the app draws later. */
const GT={en:"en",ja:"ja",zh:"zh-CN"},GT_BOX="google_translate_element";
function googleCookie(value){
 if(value){document.cookie="googtrans="+value+";path=/";return;}
 const host=location.hostname,gone="=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT";
 for(const d of [""," ;domain="+host,";domain=."+host].map(x=>x.trim()))document.cookie="googtrans"+gone+d;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function loadGoogle(){
 if(globalThis.google?.translate?.TranslateElement)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  globalThis.polyglotGoogleReady=()=>resolve();
  const s=document.createElement("script");
  s.src="https://translate.google.com/translate_a/element.js?cb=polyglotGoogleReady";s.async=true;
  s.onerror=()=>reject(new Error("load"));document.head.appendChild(s);
  setTimeout(()=>reject(new Error("timeout")),20000);
 });
}
async function startWeb(t){
 engine="web";queue=[];total=0;
 paint(words().web);
 googleCookie("/ko/"+GT[t]);
 try{
  await loadGoogle();
  let holder=document.getElementById(GT_BOX);
  if(!holder){holder=document.createElement("div");holder.id=GT_BOX;holder.setAttribute("aria-hidden","true");holder.setAttribute("translate","no");document.body.appendChild(holder);}
  if(!holder.querySelector("select"))new google.translate.TranslateElement({pageLanguage:"ko",includedLanguages:"en,ja,zh-CN",autoDisplay:false},GT_BOX);
  let sel=null;
  for(let i=0;i<100&&!(sel=holder.querySelector("select.goog-te-combo"))?.options.length;i++)await sleep(100);
  if(!sel)throw new Error("no menu");
  if(sel.value!==GT[t]){sel.value=GT[t];sel.dispatchEvent(new Event("change"));}
 }catch{engine="";paint(words().webFail);return false;}
 paint(words().web);return true;
}
/* Learners' names and e-mail addresses are never sent to a translator. */
const PRIVATE=".user-row b,.avatar,.member-row .grow>b,.member-row small,.acc-sub,[data-private]";
function shield(root){
 if(root.nodeType!==1)return;
 if(root.matches(PRIVATE))root.setAttribute("translate","no");
 root.querySelectorAll(PRIVATE).forEach(el=>el.setAttribute("translate","no"));
}
new MutationObserver(list=>{for(const m of list)m.addedNodes.forEach(shield);}).observe(document.documentElement,{childList:true,subtree:true});
/* The remote itself. */
let box=null;
function paint(msg,attention){
 status=msg;if(!box)return;
 const s=box.querySelector(".tr-status");if(s)s.textContent=msg||"";
 box.classList.toggle("attention",!!attention);
}
/* On Korean pages the remote also picks the explanation language of the Korean textbooks (book.js). */
const GLOSS_LABEL={ko:"한국어 교재 해설",en:"Korean textbook notes",ja:"韓国語教材の解説",zh:"韩语教材讲解"};
const koPage=()=>/^#(ko|book\/ko|script\/ko|studio\/ko)(\/|$)/.test(location.hash)||(!location.hash||location.hash==="#home")&&typeof state!=="undefined"&&state.settings?.lang==="ko";
function glossRow(){
 const B=globalThis.PolyglotBook;if(!B?.GLOSS||!koPage())return "";
 const g=B.glossLang();
 return '<label class="tr-row"><span>'+GLOSS_LABEL[ui()]+'</span><select data-tr="gloss">'+Object.entries(B.GLOSS).map(([c,v])=>'<option value="'+c+'"'+(c===g?" selected":"")+'>'+v.name+'</option>').join("")+'</select></label>';
}
function render(){
 const w=words(),cur=ui();
 box.innerHTML=
 '<button type="button" class="tr-fab" data-tr="toggle-panel" aria-expanded="'+box.classList.contains("open")+'" aria-label="'+w.title+'">'+
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h9M8.5 3v2M6 5c1 4 3.6 6.6 7 8M11 5c-.8 3.6-3 6.4-6.5 8"/><path d="m12.5 21 4-9 4 9M14 18h5"/></svg>'+
  '<span>'+w.btn+'</span><i class="tr-dot'+(on?" on":"")+'"></i></button>'+
 '<div class="tr-panel" role="dialog" aria-label="'+w.title+'">'+
  '<div class="tr-head"><b>'+w.title+'</b><button type="button" class="tr-close" data-tr="close" aria-label="×">×</button></div>'+
  '<label class="tr-row"><span>'+w.lang+'</span><select data-tr="lang">'+TARGETS.map(c=>'<option value="'+c+'"'+(c===(cur==="ko"?pending:cur)?" selected":"")+'>'+NAMES[c]+'</option>').join("")+(cur==="ko"?'':'<option value="ko">'+NAMES.ko+'</option>')+'</select></label>'+
  '<label class="tr-row tr-switch"><span>'+w.on+'</span><input type="checkbox" data-tr="on"'+(on?" checked":"")+'><i aria-hidden="true"></i></label>'+
  glossRow()+
  '<p class="tr-note">'+w.note+'</p><p class="tr-status" role="status">'+(status||(on?(engine==="web"?w.web:""):w.off))+'</p>'+
 '</div>';
}
function mount(){
 box=document.createElement("div");box.className="tr-remote";box.setAttribute("data-no-i18n","");box.setAttribute("translate","no");
 render();document.body.appendChild(box);
 box.addEventListener("click",async e=>{
  const b=e.target.closest("[data-tr]");if(!b)return;
  const k=b.dataset.tr;
  if(k==="toggle-panel"){box.classList.toggle("open");b.setAttribute("aria-expanded",box.classList.contains("open"));if(on&&!translator)await start(true);}
  else if(k==="close"){box.classList.remove("open");}
 });
 box.addEventListener("change",async e=>{
  const el=e.target;
  if(el.dataset.tr==="gloss"){globalThis.PolyglotBook?.setGloss(el.value);return;}
  if(el.dataset.tr==="lang"){
   /* The language here is the same setting as the display language. */
   const v=el.value;
   if(ui()==="ko"){pending=v;return;}
   if(v==="ko"){try{localStorage.setItem(KEY,"0");}catch{}googleCookie("");}
   else if(on&&api()&&engine!=="web"){try{await api().create({sourceLanguage:"ko",targetLanguage:v});}catch{}}
   globalThis.PolyglotI18n?.set(v);
  }else if(el.dataset.tr==="on"){
   if(!el.checked){try{localStorage.setItem(KEY,"0");}catch{}googleCookie("");location.reload();return;}
   if(ui()==="ko"){
    /* Korean screen: switch the display language to the chosen one, then translate after the reload.
       Without an on-device model for it, the web translator takes over after the reload. */
    if(api()&&await availability(pending)!=="unavailable"){
     paint(words().download+"0%");
     try{await api().create({sourceLanguage:"ko",targetLanguage:pending,monitor(m){m.addEventListener("downloadprogress",ev=>paint(words().download+Math.round((ev.loaded||0)*100)+"%"));}});}catch{}
    }
    try{localStorage.setItem(KEY,"1");}catch{}
    globalThis.PolyglotI18n?.set(pending);return;
   }
   on=true;try{localStorage.setItem(KEY,"1");}catch{}
   box.querySelector(".tr-dot")?.classList.add("on");
   await start(true);
  }
 });
 document.addEventListener("click",e=>{if(box.classList.contains("open")&&!box.contains(e.target))box.classList.remove("open");});
}
function boot(){
 mount();
 const again=()=>{if(box&&!box.contains(document.activeElement))render();};
 addEventListener("hashchange",again);document.addEventListener("polyglot-gloss",again);shield(document.body);
 if(ui()==="ko")on=false;
 if(!on)googleCookie("");
 if(on)start(false);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
globalThis.PolyglotAuto={want,wantAttr,get on(){return on;},scan};
})();
