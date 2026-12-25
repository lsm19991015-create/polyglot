"use strict";
/* Small pictures that show what a text, a phrase, a word or an answer means. The pictures are drawn by scene-compose.js (with
   scene-art-*.js) from specs kept in pics/<file>.json = {key: spec}; a picture is drawn when its place comes near the screen, and a place
   without a picture disappears.
     PolyglotPic.slot(file, key, {cls, view, alt, mood})   the place of a picture, to be put into a page
     PolyglotPic.word(lang, word, meaning)                  the picture of a word (only where it shows that meaning)
     PolyglotPic.option(lang, question, answer)            an answer that is a picture ("choose the picture"): the words come with the answer
     PolyglotPic.asked(lang, question, html)               a question about a photograph, with the picture instead of its description
   Files: read-, story-, idiom-, onom-, near-, branch-, job-, msg-<lang>, life-ko, lt-zh, photo-0…7, words-<lang>. Checked by pics/build.cjs. */
(()=>{
const FILES={},busy={},SVG=new Map(),C=()=>globalThis.PolyglotCompose&&globalThis.PolyglotPacks?.has("art")?PolyglotCompose:null;
let wait=null,eye=null;
function load(f){
 if(FILES[f]||busy[f])return;busy[f]=1;
 fetch("pics/"+f+".json").then(r=>r.ok?r.json():r.status===404?{}:Promise.reject(r.status)).then(d=>{FILES[f]=d;later();}).catch(e=>{console.warn("pics/"+f,e);setTimeout(()=>{delete busy[f];},8000);});
}
/* The other languages of the interface show no words in the art, so one drawing serves everybody. */
function draw(f,k,view,mood){
 const id=f+"|"+k+"|"+view+"|"+mood;if(SVG.has(id))return SVG.get(id);const c=C(),e=FILES[f]?.[k],spec=e?.v||e;if(!c||!spec)return "";
 let s=view?{...spec,view:Array.isArray(spec.view)?spec.view:view==="own"?spec.view||"mid":view}:spec;
 if(mood&&s.people?.length)s={...s,people:s.people.map((p,i)=>i?p:{...p,mood})};
 const out=c.render(s).replace('preserveAspectRatio="xMidYMid meet"','preserveAspectRatio="xMidYMid slice"');if(SVG.size>400)SVG.delete(SVG.keys().next().value);SVG.set(id,out);return out;
}
/* A word can mean several things (배: ship, pear, belly): its picture is {m: [meanings], v: spec} and shows only with that meaning. */
const fits=(e,mean)=>!!e&&(!e.m||(mean==="*"?!!e.u:e.m.some(m=>new RegExp("(^|[^\\p{L}])"+m.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^\\p{L}])","iu").test(mean))));
/* The meanings kept with Korean words are English: on a page explained in another language only words with a single meaning get theirs. */
const word=(lang,w,mean,cls)=>w&&mean?slot("words-"+lang,w,{cls:cls||"pic-w",view:"own",mean:lang==="ko"&&(globalThis.PolyglotBook?.glossLang()||"en")!=="en"?"*":mean}):"";
function slot(f,k,o={}){
 const {cls="",view="own",alt="",mood="",mean=""}=o;if(FILES[f]&&!fits(FILES[f][k],mean))return "";load(f);need();
 const svg=draw(f,k,view,mood);if(!svg)later();
 return '<span class="pic '+cls+'" data-pic="'+attr(f)+'" data-key="'+attr(k)+'" data-view="'+attr(view)+'"'+(mood?' data-mood="'+mood+'"':'')+(mean?' data-mean="'+attr(mean)+'"':'')+(alt?' role="img" aria-label="'+attr(alt)+'"':' aria-hidden="true"')+(svg?' data-ok>'+svg:'>')+'</span>';
}
let asked=false;
function need(){if(asked||C())return;asked=true;PolyglotPacks.load(["art"]).then(ok=>{asked=false;document.documentElement.classList.toggle("no-art",!ok);if(ok)later();else setTimeout(need,6000);});}
function later(){if(!wait)wait=setTimeout(()=>{wait=null;fill();},30);}
function put(e){const svg=draw(e.dataset.pic,e.dataset.key,e.dataset.view,e.dataset.mood||"");if(svg){e.innerHTML=svg;e.dataset.ok="";}}
function fill(){
 const c=C();for(const e of document.querySelectorAll("[data-pic]:not([data-ok])")){const f=FILES[e.dataset.pic];if(!f)continue;
  if(!fits(f[e.dataset.key],e.dataset.mean||"")){const d=e.parentElement?.querySelector(".pic-d");if(d)d.open=true;e.remove();continue;}
  if(!c)continue;
  if(!globalThis.IntersectionObserver){put(e);continue;}
  eye||(eye=new IntersectionObserver(l=>{for(const x of l)if(x.isIntersecting){eye.unobserve(x.target);put(x.target);}},{rootMargin:"500px"}));eye.observe(e);}
}
/* ---------- answers that are pictures ---------- */
const PICTURE=/그림을 고르세요/;
const isPic=(lang,x)=>lang==="zh"&&PICTURE.test(x.q);
/* The class of the box of answers. */
const box=(lang,x)=>isPic(lang,x)?" pics n"+x.options.length:"";
const option=(lang,x,o)=>isPic(lang,x)?slot("lt-zh",o,{cls:"pic-o",view:"square",alt:o}):"";
/* "사진: …" describes the photograph of a TOEIC question: the picture stands in its place, the description can be opened. */
const shard=t=>"photo-"+[...t].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%8;
const PHOTO=/^([\s\S]*?)\n사진: ([\s\S]+)$/;
function asked2(lang,x,html){
 const m=lang==="en"&&PHOTO.exec(x.q);if(!m)return html(x.q);
 return html(m[1].replace("사진 설명을 읽고","사진을 보고"))+slot(shard(m[2]),m[2],{cls:"pic-q",alt:m[2]})+'<details class="bk-trans pic-d"><summary>사진 설명 보기</summary><p lang="ko">'+esc(m[2])+'</p></details>';
}
/* the page is drawn again and again: places that have waited for a file are looked at each time */
document.addEventListener("polyglot:retry",()=>{for(const k in busy)if(!FILES[k])delete busy[k];later();});
globalThis.PolyglotPic={slot,word,shard,box,option,asked:asked2,load,has:(f,k)=>!!FILES[f]?.[k],spec:(f,k)=>FILES[f]?.[k],fill:later,need,compose:C};
})();
