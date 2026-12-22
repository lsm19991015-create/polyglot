"use strict";
/* Light or dark screen. "auto" follows the device; the choice is kept on this device only, like the display language.
   Loaded in <head> before anything is drawn. dark.css (built by theme/build.cjs) is switched by its media attribute. */
(()=>{
const KEY="polyglot-theme",query=matchMedia("(prefers-color-scheme: dark)");
let mode="auto";try{const v=localStorage.getItem(KEY);if(v==="light"||v==="dark")mode=v;}catch{}
const isDark=()=>mode==="dark"||mode==="auto"&&query.matches;
function apply(){
 const link=document.querySelector("#dark-css");if(link)link.media=isDark()?"screen":"not all";
 document.documentElement.dataset.theme=isDark()?"dark":"light";
 document.querySelector('meta[name="theme-color"]')?.setAttribute("content",isDark()?"#15191d":"#fbfaf8");
 document.querySelectorAll("[data-theme-set]").forEach(b=>{const on=b.dataset.themeSet===mode;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));});
 document.dispatchEvent(new CustomEvent("polyglot:theme"));
}
function set(v){mode=v==="light"||v==="dark"?v:"auto";try{if(mode==="auto")localStorage.removeItem(KEY);else localStorage.setItem(KEY,mode);}catch{}apply();}
const picker=()=>'<div class="field theme-field"><span>화면 모드</span><div class="theme-pick" role="group" aria-label="화면 모드">'+[["auto","기기 설정"],["light","라이트"],["dark","다크"]].map(([v,t])=>'<button type="button" data-theme-set="'+v+'" class="'+(v===mode?"on":"")+'" aria-pressed="'+(v===mode)+'">'+t+'</button>').join("")+'</div></div>';
query.addEventListener("change",apply);
/* Another tab changed the choice. */
addEventListener("storage",e=>{if(e.key===KEY){mode=e.newValue==="light"||e.newValue==="dark"?e.newValue:"auto";apply();}});
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-theme-set]");if(b)set(b.dataset.themeSet);});
apply();
globalThis.PolyglotTheme={get mode(){return mode;},get dark(){return isDark();},set,picker};
})();
