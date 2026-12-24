"use strict";
/* Answering with the keyboard on a computer: 1-9 choose an option of the question being read, Enter goes to the next one
   without an answer. For every page whose questions are .bk-q with .bk-opt buttons (textbook, tests, practice); the
   review cards, the word test and the placement test have their own keys. */
(()=>{
const KEY="polyglot-keys",OWN=/^#\/?(review|place|words)\b/,used=()=>{try{return !!localStorage.getItem(KEY);}catch{return false;}};
const all=()=>[...document.querySelectorAll("#main .bk-q")].filter(q=>q.offsetParent),open=q=>!!q.querySelector(".bk-opt:not(:disabled)")&&!q.querySelector(".bk-opt.chosen");
const seen=q=>{const r=(q.querySelector(".bk-options")||q).getBoundingClientRect();return r.top<innerHeight-90&&r.bottom>70;};
let at=-1;/* the marked question, by its place on the page: answering draws the page anew */
const mark=i=>{at=i;all().forEach((q,n)=>q.classList.toggle("kb",n===i));};
const show=i=>{const q=all()[i];if(!q)return;mark(i);q.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});};
const next=from=>{const l=all(),i=l.findIndex((q,n)=>n>from&&open(q));return i>=0?i:l.findIndex(open);};
document.addEventListener("keydown",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||OWN.test(location.hash)||document.querySelector("dialog[open]")||e.target.closest?.("input,textarea,select,[contenteditable]"))return;
 const l=all();
 /* One question at a time (sound, idioms, characters …): the number answers, Enter goes on. */
 if(!l.length){const one=[...document.querySelectorAll("#main .bk-options")].filter(o=>o.getClientRects().length);if(one.length!==1)return;
  if(/^[1-9]$/.test(e.key)){const b=one[0].querySelectorAll(".bk-opt")[e.key-1];if(b&&!b.disabled){e.preventDefault();b.click();}}
  else if(e.key==="Enter"&&!e.target.closest?.("a,button:not(.bk-opt)")){const n=document.querySelector("#main .tl-next .btn.primary");if(n){e.preventDefault();n.click();}}
  return;}
 if(/^[1-9]$/.test(e.key)){
  let i=at>=0&&l[at]&&seen(l[at])&&l[at].querySelector(".bk-opt:not(:disabled)")?at:l.findIndex(q=>open(q)&&seen(q));if(i<0)return;
  const b=l[i].querySelectorAll(".bk-opt")[e.key-1];if(!b||b.disabled)return;e.preventDefault();b.click();try{localStorage.setItem(KEY,"1");}catch{}
  /* In a test nothing is explained after a choice, so the next question comes by itself. */
  requestAnimationFrame(()=>{document.querySelectorAll(".kb-tip").forEach(t=>t.remove());const q=all()[i];if(q?.querySelector(".bk-opt:not(:disabled)")){const n=all().findIndex((x,k)=>k>i&&open(x));if(n>=0)return show(n);}mark(i);});
 }else if(e.key==="Enter"&&at>=0&&!e.target.closest?.("a,button:not(.bk-opt)")){const n=next(at);if(n>=0){e.preventDefault();show(n);}}
});
addEventListener("hashchange",()=>{at=-1;});
/* One line above the questions, on computers, until the keys have been used once. */
const tip=()=>used()||!matchMedia("(hover:hover) and (min-width:761px)").matches?"":'<p class="tw-tip kb-tip">숫자 키로 답을 고르고 Enter 키로 다음 문제로 갑니다.</p>';
globalThis.PolyglotKeys={tip};
})();
