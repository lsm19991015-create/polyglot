"use strict";
/* Interface language for Polyglot: Korean (default), English, Japanese, Chinese.
   The pages are written in Korean; after each render this replaces the interface text it knows
   (menus, buttons, headings, notices) with the chosen language. Lesson content stays as written.
   Dictionary: i18n-dict.js (globalThis.POLYGLOT_I18N), keyed by the Korean text, with digits as {0}, {1}… */
(()=>{
const KEY="polyglot-ui-lang",CODES=["ko","en","ja","zh"];
const NAMES={ko:"한국어",en:"English",ja:"日本語",zh:"中文"};
function initial(){
 try{const s=localStorage.getItem(KEY);if(CODES.includes(s))return s;}catch{}
 const n=String(navigator.language||"ko").slice(0,2).toLowerCase();
 return CODES.includes(n)?n:"ko";
}
let lang=initial();
/* Comes with its pack (packs.js), before this file, unless the site is in Korean. */
const DICT=globalThis.POLYGLOT_I18N||{};
const DAYS={en:["M","T","W","T","F","S","S"],ja:["月","火","水","木","金","土","日"],zh:["一","二","三","四","五","六","日"]};
const KO_DAYS="월화수목금토일";
const NUM=/\d+(?:\.\d+)?/g;
let withName=false;
/* Text the dictionary does not know is left as it is. */
function tr(text){
 if(lang==="ko"||!text||!/[가-힣]/.test(text))return null;
 const hit=DICT[text];if(hit?.[lang])return hit[lang];
 const nums=[];let i=0;const key=text.replace(NUM,m=>{nums.push(m);return "{"+(i++)+"}";});
 const fill=s=>s.replace(/\{(\d+)\}/g,(m,n)=>nums[n]??m);
 if(nums.length&&DICT[key]?.[lang])return fill(DICT[key][lang]);
 const named=/^(.+?)님, (.+)$/.exec(key);
 if(named){const t=DICT["{name}님, "+named[2]]?.[lang];if(t){withName=true;return fill(t.replace("{name}",named[1]));}}
 const date=/^(\d{4})년 (\d{1,2})월 (\d{1,2})일 ([월화수목금토일])요일$/.exec(text);
 if(date)return new Intl.DateTimeFormat({en:"en-US",ja:"ja-JP",zh:"zh-CN"}[lang],{dateStyle:"full"}).format(new Date(+date[1],date[2]-1,+date[3]));
 /* "4과 · title": the parts that are known; a title in the language being studied stays. */
 if(text.includes(" · ")){let known=0;const parts=text.split(" · ").map(x=>{const t=x&&!x.includes(" · ")?tr(x):null;if(t!=null)known++;return t??x;});if(known)return parts.join(" · ");}
 return null;
}
const SKIP="script,style,textarea,ruby,[data-no-i18n],[lang]:not(html)";
function textNode(n){
 const p=n.parentElement;if(!p||p.closest(SKIP))return;
 const raw=n.data,m=/^(\s*)([\s\S]*?)(\s*)$/.exec(raw),core=m[2].replace(/\s+/g," ");
 if(!core)return;
 let out=null;
 if(core.length===1&&KO_DAYS.includes(core)&&p.closest(".week-days"))out=DAYS[lang]?.[KO_DAYS.indexOf(core)];
 else{withName=false;out=tr(core);}
 if(out!=null&&out!==core){n.data=m[1]+out+m[3];p.setAttribute("data-i18n","");
  /* Fully translated here: no page translator needs to see it (and the learner's name stays private). */
  if(withName||!/[가-힣]/.test(p.textContent))p.setAttribute("translate","no");else if(!withName)globalThis.PolyglotAuto?.want(n);}
 else if(out==null)globalThis.PolyglotAuto?.want(n);
}
const ATTRS=["placeholder","aria-label","title"];
function element(el){
 if(el.closest(SKIP))return;
 for(const a of ATTRS){const v=el.getAttribute(a);if(v){const out=tr(v);if(out!=null)el.setAttribute(a,out);else globalThis.PolyglotAuto?.wantAttr(el,a);}}
}
/* Text in the language being studied keeps its lang attribute; mark it so no translator touches it,
   including the browser's own page translation. */
function protect(root){
 if(root.nodeType!==1)return;
 if((root.hasAttribute("lang")&&root!==document.documentElement)||root.tagName==="RUBY")root.setAttribute("translate","no");
 root.querySelectorAll("[lang],ruby").forEach(el=>el.setAttribute("translate","no"));
}
function translate(root){
 if(!root)return;
 protect(root);
 if(lang==="ko")return;
 if(root.nodeType===3){textNode(root);return;}
 if(root.nodeType!==1)return;
 element(root);
 root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(element);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode()))textNode(n);
}
function title(){const t=tr(document.title);if(t!=null&&t!==document.title)document.title=t;}
/* Translate whatever the app renders next. */
let queued=new Set(),frame=0;
function flush(){frame=0;const list=[...queued];queued.clear();for(const n of list)if(n.isConnected)translate(n);if(lang!=="ko")title();}
const watcher=new MutationObserver(records=>{
 for(const r of records){
  if(lang==="ko"&&r.type!=="childList")continue;
  if(r.type==="characterData")queued.add(r.target);
  else if(r.type==="attributes")queued.add(r.target);
  else r.addedNodes.forEach(n=>queued.add(n));
 }
 if(!frame)frame=requestAnimationFrame(flush);
});
function start(){
 document.documentElement.dataset.ui=lang;
 /* The page language follows the display language, so the browser picks the right glyph shapes,
    punctuation and line breaking for translated text. */
 if(lang!=="ko")document.documentElement.lang={en:"en",ja:"ja",zh:"zh-CN"}[lang];
 translate(document.body);
 if(lang==="ko"){watcher.observe(document.body,{childList:true,subtree:true});return;}
 title();
 watcher.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
 const t=document.querySelector("title");if(t)new MutationObserver(title).observe(t,{childList:true,characterData:true,subtree:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();

/* The language menu used on the sign-in screen and in settings. */
function picker(cls=""){
 return '<label class="ui-lang '+cls+'" data-no-i18n><span class="ui-lang-icon" aria-hidden="true">'+
 '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z"/></svg></span>'+
 '<select data-ui-lang aria-label="Language · 언어">'+CODES.map(c=>'<option value="'+c+'"'+(c===lang?" selected":"")+'>'+NAMES[c]+'</option>').join("")+'</select></label>';
}
function set(code,{reload=true}={}){
 if(!CODES.includes(code))return;
 try{localStorage.setItem(KEY,code);}catch{}
 if(code!==lang&&reload)location.reload();
}
document.addEventListener("change",e=>{const s=e.target.closest?.("[data-ui-lang]");if(s)set(s.value);});
globalThis.PolyglotI18n={get lang(){return lang;},codes:CODES,names:NAMES,tr:t=>tr(t)??t,set,picker,translate};
})();
