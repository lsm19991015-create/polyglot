"use strict";
/* Lesson data in packs: a page gets only what it shows, so the site opens fast.
   This file runs while index.html is being read. It writes the script tags of the packs the first page needs (the
   language being studied, and the interface dictionary unless the site is in Korean) ahead of the program's own scripts.
   render() in app.js asks ready(route) and waits for need(route) when a pack is missing. Once a page is up, rest()
   brings the other packs one at a time, so later pages open at once and the installed app has them offline. */
(()=>{
const PACKS={
 ja:["beginner","advanced","practice","practice-more","studio-curriculum","studio-extra-curriculum","studio-third-curriculum","studio-annotations","studio-more-ja"],
 ko:["lang-practice-ko","lang-more-ko"],en:["lang-en","lang-practice-en","lang-more-en"],zh:["lang-zh","lang-practice-zh","lang-more-zh"],
 "hero-ja":["scenes-hero-ja","scenes-hero-ja-b","scenes-day"],"hero-ko":["scenes-hero-ko","scenes-hero-ko-b","scenes-day"],"hero-en":["scenes-hero-en","scenes-hero-en-b","scenes-day"],"hero-zh":["scenes-hero-zh","scenes-hero-zh-b","scenes-day"],
 pictures:["scenes-levels","scene-compose","scene-specs"],art:["scene-compose","scene-art-work","scene-art-life","scene-art-places","scene-art-extra"],words:["studio-pictograms","studio-semantic-art"],script:["script-data","script-ko-gloss"]};
const CODES=["ja","ko","en","zh"],KEY="polyglot-lang";
/* Pages that show neither lesson pictures nor lesson lists. */
const PLAIN=["home","practice","place","display","download","reports","monthly","classes","fixes","listen","cert","view","help","kanji","sound","idiom","story"],ALL=["records","review","admin","homework"];
let saved="";try{saved=localStorage.getItem(KEY)||"";}catch{}
const clean=r=>String(r||"").replace(/^[#/]+/,"")||"home";
function langOf(route){const [p,a]=route.split("/");return CODES.includes(p)?p:p==="studio"?CODES.includes(a)?a:"ja":["courses","daily","business","lesson"].includes(p)?"ja":CODES.includes(a)?a:saved;}
function wants(route){
 route=clean(route);const [p,a]=route.split("/"),lang=langOf(route),home=p==="home"||CODES.includes(p)&&!a,out=[];
 if(ALL.includes(p))out.push(...CODES);else if(CODES.includes(lang))out.push(lang);
 if((home||p==="view")&&lang)out.push("hero-"+lang);
 if(!home&&!PLAIN.includes(p))out.push("pictures");
 if(p==="studio"||p==="lesson")out.push("words");if(p==="script")out.push("script");
 return out;
}
/* file: "on" once it has run, else the promise that waits for it. A file that fails is asked for again next time. */
const files={},done=new Set(),after={};
const isOn=k=>PACKS[k].every(f=>files[f]==="on");
function arrived(){for(const k in PACKS)if(!done.has(k)&&isOn(k)){done.add(k);(after[k]||[]).splice(0).forEach(f=>f());}}
/* Runs f when the pack is there (at once if it already is). */
function on(k,f){if(done.has(k))f();else(after[k]||(after[k]=[])).push(f);}
function fetchFile(f){
 if(files[f]==="on")return Promise.resolve();
 return files[f]||(files[f]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=f+".js";s.async=false;s.onload=()=>{files[f]="on";ok();};s.onerror=()=>{delete files[f];s.remove();no(Error(f));};document.head.append(s);}));
}
/* True when every file came. */
async function load(keys){const r=await Promise.allSettled(keys.flatMap(k=>PACKS[k]).map(fetchFile));arrived();return r.every(x=>x.status==="fulfilled");}
let resting=false;
/* mine: the languages this learner studies; the others wait until a page or the search asks for them. */
function rest(mine=CODES){
 if(resting)return;resting=true;if(navigator.connection?.saveData)return;
 const idle=f=>globalThis.requestIdleCallback?requestIdleCallback(f,{timeout:3000}):setTimeout(f,300);
 const left=[...wants(saved||"home"),"pictures","art","words","script",...mine,...mine.map(c=>"hero-"+c)].flatMap(k=>PACKS[k]);
 const step=()=>{const f=left.shift();if(!f)return;if(files[f]==="on")return step();fetchFile(f).catch(()=>{}).then(()=>{arrived();idle(step);});};
 setTimeout(()=>idle(step),1500);
}
function keep(lang){if(lang===saved||!CODES.includes(lang))return;saved=lang;try{localStorage.setItem(KEY,lang);}catch{}}
/* ---------- the first page ---------- */
const ui=globalThis.POLYGLOT_UI||"ko";PACKS.dict=ui==="ko"?[]:["i18n-"+ui];
const wait={},first=["dict",...wants(location.hash)];
globalThis.PolyglotPacks={ready:r=>wants(r).every(isOn),need:r=>load(wants(r)),has:isOn,load,on,rest,keep,all:()=>load(CODES),ran:f=>{files[f]="on";wait[f][0]();arrived();},failed:f=>{delete files[f];wait[f][1](Error(f));}};
/* The program for signing in: account.js loads it. Someone who is not known on this device waits for it, so it starts now, behind the files the form itself needs. */
try{if(!localStorage.getItem("polyglot-me"))document.write(["app","auth","firestore"].map(x=>'<link rel="preload" as="script" fetchpriority="low" href="vendor/firebase-'+x+'-compat.js">').join(""));}catch{}
for(const f of first.flatMap(k=>PACKS[k])){files[f]=new Promise((ok,no)=>{wait[f]=[ok,no];});files[f].catch(()=>{});document.write('<script src="'+f+'.js" defer'+(f.startsWith("i18n")?' fetchpriority="high"':'')+' onload="PolyglotPacks.ran(\''+f+'\')" onerror="PolyglotPacks.failed(\''+f+'\')"><\/script>');}
/* The lists of the Japanese and Chinese typefaces (60 KB): at once where that language is studied or shown, else after the page. */
{const F={ja:"assets/fonts/pretendard-jp/pretendardvariable-jp-dynamic-subset.css",zh:"assets/fonts/noto-sans-sc/noto-sans-sc.css"},now=[ui,langOf(clean(location.hash))||saved];
 const add=c=>{const l=document.createElement("link");l.rel="stylesheet";l.href=F[c];document.head.insertBefore(l,document.querySelector('link[href="fonts.css"]'));};
 for(const c of ["ja","zh"])if(now.includes(c))document.write('<link rel="stylesheet" href="'+F[c]+'" media="print" onload="this.media=\'all\'">');else addEventListener("load",()=>setTimeout(add,1500,c));}
})();
