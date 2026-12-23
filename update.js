"use strict";
/* A page left open keeps the program it was opened with, so a newly published version would not show until the learner
   reloads. This asks the server now and then for the date of index.html, which every publish renews, and when it is newer than
   the page: a small bar offers to reload, and going to a home page or menu page reloads by itself. A unit, a
   test, writing or an open dialog is never interrupted. Nothing is lost: the state is kept on the device as it is saved. */
(()=>{
const T8=x=>globalThis.PolyglotI18n?.tr(x)??x,EVERY=10*6e4,mine=Date.parse(document.lastModified);let last=Date.now(),fresh=false,later=false;
/* Pages where nothing is under way. */
const calm=()=>{const r=(location.hash.slice(1)||"home").replace(/^\//,""),p=r.split("/");return ["home","practice","records","courses"].includes(p[0])||LANG_CODES.includes(p[0])&&!p[1]||p[0]==="book"&&!p[2];};
const again=()=>{flush();setTimeout(()=>location.reload(),250);};
function bar(){
 if(later||document.querySelector(".up-bar"))return;const b=document.createElement("div");b.className="up-bar";b.setAttribute("role","status");
 b.innerHTML='<span>새 버전이 있습니다</span><button type="button" class="btn primary" data-up="now">새로 고침</button><button type="button" class="round" data-up="later" aria-label="닫기" title="닫기">'+ic("close",14)+'</button>';document.body.append(b);
}
async function check(){
 if(fresh||!viewer||!navigator.onLine||Date.now()-last<EVERY)return;last=Date.now();
 try{const r=await fetch(location.pathname+"?up="+last,{method:"HEAD",cache:"no-store"}),d=Date.parse(r.headers.get("last-modified")||"");if(r.ok&&d-mine>5000){fresh=true;bar();}}catch{}
}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")check();});
setInterval(()=>{if(document.visibilityState==="visible")check();},6e4);
addEventListener("hashchange",()=>{if(fresh&&calm()&&!document.querySelector("dialog[open]"))again();});
document.addEventListener("click",e=>{const k=e.target.closest?.("[data-up]")?.dataset.up;if(k==="now")again();if(k==="later"){later=true;document.querySelector(".up-bar")?.remove();}});
globalThis.PolyglotUpdate={check:()=>{last=0;return check();},get fresh(){return fresh;}};
})();
