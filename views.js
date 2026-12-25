"use strict";
/* The scenery of the day: the picture on a language home goes with the hour and the season, stays the same until the
   next part of the day, and can be opened to learn the words of the things in it.
     #view/<lang>/p<n>    everyday places (kitchen, station …): views/places.txt, drawn from pics/places.json in a frame of 560 x 230
     #view/<lang>[/<n>]   the picture with a point on each thing: tap to hear and see its word, then find them by ear
   Words: views/<lang>.json (views/build.cjs), positions in the picture's own frame of 1200 x 400.
   State: state.view["<lang>/<n>"] = {s: best percent, d: day}. */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},V=()=>globalThis.PolyglotVoice;
/* Each picture: parts of the day it suits, and its seasons ("" = any). */
const WHEN={
 ja:[["night","sp"],["dusk","au"],["dusk",""],["night","wi"],["day","sp"],["night","su"],["night",""],["day",""],["day","wi"],["day","su sp"]],
 ko:[["night",""],["dusk",""],["night",""],["dusk night","sp"],["day","au"],["day",""],["day","sp su"],["dusk night","wi"],["day","wi"],["day",""]],
 en:[["night",""],["night",""],["dusk",""],["dusk",""],["day",""],["day","au"],["night","wi"],["day","sp su"],["day","wi"],["day","sp su au"]],
 zh:[["dusk",""],["night",""],["dusk",""],["night",""],["day",""],["night","wi"],["day",""],["day","au"],["day","wi"],["day",""]]};
/* The home pictures stand for the north, so do the seasons. */
const season=d=>["wi","wi","sp","sp","sp","su","su","su","au","au","au","wi"][d.getMonth()];
const DUSK={wi:16,sp:17,su:18,au:17};
const part=d=>{const h=d.getHours(),k=DUSK[season(d)];return h<6||h>=k+3?"night":h>=k?"dusk":"day";};
/* The picture's number for a moment: the hour comes first, then the season; pictures that suit both take turns by day.
   After midnight it is still the evening before. */
function today(lang,d=new Date()){
 const p=part(d),s=season(d),fit=WHEN[lang].map(([t,k],i)=>({n:i+1,ok:t.includes(p),s:!k||k.includes(s)})).filter(x=>x.ok),l=fit.filter(x=>x.s).length?fit.filter(x=>x.s):fit;
 const day=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-(d.getHours()<6?1:0))/864e5);return l[day%l.length].n;
}
const art=(lang,n)=>"hero-"+lang+(n===1?"":"-"+n);
/* ---------- words ---------- */
const DATA={};let failed="";document.addEventListener("polyglot:retry",()=>{failed="";});
function load(lang){
 if(DATA[lang])return;DATA[lang]="…";failed="";
 fetch("views/"+lang+".json").then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{DATA[lang]=d;},e=>{console.warn(e);delete DATA[lang];failed=lang;}).then(()=>{if(location.hash.startsWith("#view/"+lang))render(false);});
}
const ui=()=>globalThis.PolyglotI18n?.lang||"ko",mine=m=>m[ui()]||m.en||m.ko,mineLang=m=>m[ui()]?ui():m.en?"en":"ko";
const mean=m=>'<span class="vw-mean" lang="'+ATTR[mineLang(m)]+'">'+esc(mine(m))+'</span>';
const place=(lang,n)=>'<span translate="no" lang="'+ATTR[ui()]+'">'+esc(DATA[lang][n].n[ui()])+'</span>';
/* ---------- the page ---------- */
let at={},game=null;/* game: {q: order, i, miss: [], wrong: -1, end} */
const say=(lang,t)=>V()?.play(lang,[t]);
const key=()=>at.lang+"/"+at.n;
function dots(sc){
 return sc.w.map((w,i)=>{const done=game&&!game.end&&game.q.indexOf(i)<game.i,on=!game&&at.w===i;
  return '<button type="button" class="vw-dot'+(on?" on":"")+(done?" done":"")+(game?.wrong===i?" bad":"")+'" style="left:'+(sc.v?w[0]/5.6:w[0]/12)+'%;top:'+(sc.v?w[1]/2.3:w[1]/4)+'%" data-vw="'+i+'"'+(done?" disabled":"")+' aria-label="'+attr(game&&!game.end?T8("그림 속 물건")+" "+(i+1):w[2])+'">'+(done||on?'<span lang="'+ATTR[at.lang]+'" translate="no">'+esc(w[2])+'</span>':'')+'</button>';}).join("");
}
function panel(sc){
 const lang=at.lang,A=' lang="'+ATTR[lang]+'" translate="no" data-no-furi',R=r=>r?'<span class="vw-read" translate="no" lang="'+({zh:"zh-Latn",ko:"ko-Latn"}[lang]||ATTR[lang])+'">'+esc(r)+'</span>':'',snd=t=>'<button type="button" class="round" data-vw-say="'+attr(t)+'" aria-label="듣기" title="듣기">'+ic("volume",18)+'</button>';
 if(game&&!game.end){const w=sc.w[game.q[game.i]];
  return '<div class="vw-ask"><small>'+S("찾기 "+(game.i+1)+" / "+game.q.length)+'</small><div class="vw-word">'+snd(w[2])+'<b'+A+'>'+esc(w[2])+'</b>'+R(w[3])+'</div><p>'+(game.wrong>=0?'<span class="vw-bad">'+S("그것은")+' <b'+A+'>'+esc(sc.w[game.wrong][2])+'</b> '+mean(sc.w[game.wrong][4])+'</span>':'그림에서 이 단어를 찾아 누르세요.')+'</p><button type="button" class="text-link" data-vw-do="stop">그만하기</button></div>';}
 if(game?.end){const ok=game.q.length-game.miss.length,left=game.miss.filter(i=>!state.cards[wordKeyOf(sc.w[i][2],lang)]);
  return '<div class="vw-ask"><small>찾기를 마쳤습니다</small><div class="vw-word"><b>'+ok+' / '+game.q.length+'</b></div><p>'+(game.miss.length?S("한 번에 못 찾은 단어")+': '+game.miss.map(i=>'<b'+A+'>'+esc(sc.w[i][2])+'</b> '+mean(sc.w[i][4])).join(", "):"모두 한 번에 찾았습니다.")+'</p><div class="group">'+(left.length?'<button type="button" class="btn" data-vw-do="save">복습 노트에 담기</button>':'')+'<button type="button" class="btn" data-vw-do="look">그림 다시 보기</button><button type="button" class="btn primary" data-vw-do="game">다시 찾기</button></div></div>';}
 const w=sc.w[at.w];
 return (w?'<div class="vw-word">'+snd(w[2])+'<b'+A+'>'+esc(w[2])+'</b>'+R(w[3])+mean(w[4])+bookmarkButton(w[2],w[3],mine(w[4]),lang)+'</div>':'<p class="vw-hint">그림 속 동그라미를 누르면 단어가 나옵니다.</p>')+
  '<div class="vw-line">'+snd(sc.s[0])+'<div><p'+A+'>'+esc(sc.s[0])+'</p>'+R(sc.s[1])+mean(sc.s[2])+'</div></div><div class="group"><button type="button" class="btn primary" data-vw-do="game">'+ic("search",16)+'<span>듣고 찾기</span></button></div>';
}
function page(lang,no){
 if(!LANG_CODES.includes(lang))return home();const n=/^p\d+$/.test(no||"")&&(!DATA[lang]||DATA[lang]==="…"||DATA[lang][no])?no:WHEN[lang][Number(no)-1]?Number(no):today(lang);
 const back='<div class="lx-top"><a href="#'+lang+'">'+ic("left",15)+S(LMETA[lang].name)+' 홈</a></div>';
 if(!DATA[lang]||DATA[lang]==="…"){if(failed===lang)return back+pageHead("그림으로 배우기","")+'<section class="panel"><p class="empty-small">자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p><button type="button" class="btn" data-vw-do="load">다시 시도</button></section>';load(lang);return back+pageHead("그림으로 배우기","자료를 불러오는 중입니다…");}
 if(at.lang!==lang||at.n!==n){at={lang,n,w:-1};game=null;}
 const sc=DATA[lang][n],done=k=>state.view?.[lang+"/"+k],all=WHEN[lang].map((_,i)=>i+1),spots=Object.keys(DATA[lang]).filter(k=>k[0]==="p"),small=k=>k[0]==="p"?globalThis.PolyglotPic?.slot("places",k,{view:"wide"})||"":sceneById(art(lang,k));
 const grid=(name,list)=>list.length?'<h2>'+S(name)+' <small>'+S(list.filter(done).length+" / "+list.length)+'</small></h2><div class="vw-grid">'+list.map(k=>'<a href="#view/'+lang+'/'+k+'"'+(k===n?' aria-current="page"':'')+'><span class="vw-thumb" aria-hidden="true">'+small(k)+'</span><b>'+place(lang,k)+(done(k)?ic("check",14):'')+'</b></a>').join("")+'</div>':"";
 return '<div class="vw">'+back+'<header class="page-head"><div><h1 lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+esc(sc.n[lang])+'</h1><p>'+(ui()!==lang?place(lang,n):S("그림으로 배우기"))+'</p></div></header>'+(globalThis.PolyglotMore?.tabs("view",lang)||"")+
  '<div class="vw-frame'+(game&&!game.end?" play":"")+'"><div class="vw-pic'+(sc.v?" vw-spot":"")+'">'+(sc.v?globalThis.PolyglotPic?.slot("places",n,{view:"wide"})||"":sceneById(art(lang,n)))+dots(sc)+'</div></div><p class="vw-slide">그림을 옆으로 밀면 더 볼 수 있습니다.</p><section class="panel vw-panel" aria-live="polite">'+panel(sc)+'</section>'+
  '<section class="vw-more">'+grid("생활 속 장소",spots)+grid("다른 풍경",all)+'</section></div>';
}
/* Only the picture's points and the panel change, so the picture keeps its place. */
function paint(){
 const sc=DATA[at.lang][at.n],f=document.querySelector(".vw-frame");if(!f)return;f.classList.toggle("play",!!game&&!game.end);
 f.querySelectorAll(".vw-dot").forEach(x=>x.remove());f.querySelector(".vw-pic").insertAdjacentHTML("beforeend",dots(sc));document.querySelector(".vw-panel").innerHTML=panel(sc);
}
/* On a phone the picture is wider than the screen: the point is brought into view. */
function show(i){const f=document.querySelector(".vw-frame"),b=f?.querySelector('[data-vw="'+i+'"]');if(b&&f.scrollWidth>f.clientWidth)f.scrollTo({left:b.offsetLeft-f.clientWidth/2,behavior:"smooth"});}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function choose(i){
 const sc=DATA[at.lang][at.n];
 if(!game||game.end){game=null;at.w=i;paint();show(i);say(at.lang,sc.w[i][2]);return;}
 const want=game.q[game.i];
 if(i!==want){game.wrong=i;if(!game.miss.includes(want))game.miss.push(want);paint();say(at.lang,sc.w[want][2]);return;}
 game.i++;game.wrong=-1;
 if(game.i<game.q.length){paint();say(at.lang,sc.w[game.q[game.i]][2]);return;}
 game.end=true;const s=Math.round(100*(game.q.length-game.miss.length)/game.q.length),o=(state.view||(state.view={}))[key()];state.view[key()]={s:Math.max(o?.s||0,s),d:todayKey()};activity();render(false);
}
document.addEventListener("click",e=>{
 if(!location.hash.startsWith("#view/"))return;const t=e.target,p=t.closest?.("[data-vw]"),s=t.closest?.("[data-vw-say]"),d=t.closest?.("[data-vw-do]")?.dataset.vwDo;
 if(p){choose(Number(p.dataset.vw));return;}if(s){say(at.lang,s.dataset.vwSay);return;}if(!d)return;const sc=DATA[at.lang]?.[at.n];
 if(d==="load"){failed="";render(false);return;}
 if(d==="game"){game={q:mix(sc.w.map((_,i)=>i)),i:0,miss:[],wrong:-1};at.w=-1;paint();say(at.lang,sc.w[game.q[0]][2]);}
 if(d==="stop"||d==="look"){game=null;stopSpeech();paint();}
 if(d==="save"){for(const i of game.miss){const w=sc.w[i],k=wordKeyOf(w[2],at.lang);if(!state.cards[k])state.cards[k]={type:"word",front:w[2],reading:w[3],back:mine(w[4]),stage:0,due:todayKey(),...(at.lang!=="ja"?{lang:at.lang}:{})};}persist();paint();toast(T8("복습 노트에 담았습니다."));}
});
addEventListener("hashchange",()=>{if(!location.hash.startsWith("#view/")){at={};game=null;}});
/* On a phone, start where the things are. */
new MutationObserver(()=>{const f=document.querySelector(".vw-frame:not([data-set])");if(!f)return;f.dataset.set="1";const sc=DATA[at.lang]?.[at.n];if(sc&&!sc.v&&f.scrollWidth>f.clientWidth)f.scrollLeft=sc.w.reduce((n,w)=>n+w[0],0)/sc.w.length/1200*f.scrollWidth-f.clientWidth/2;}).observe(document.querySelector("#layout"),{childList:true,subtree:true});
/* On a computer the card shows about two thirds of the picture: the part around its subject (middle, 0–1200). */
const FOCUS={ja:[850,830,810,620,650,900,560,820,690,680],ko:[900,690,740,890,750,800,900,880,690,660],en:[850,640,780,720,820,560,800,620,720,640],zh:[830,810,840,770,860,700,730,680,640,700]};
const framed=(lang,n)=>{const s=sceneById(art(lang,n));return matchMedia("(max-width:760px)").matches?s:s.replace('viewBox="0 0 1200 400"','viewBox="'+Math.min(440,Math.max(0,FOCUS[lang][n-1]-380))+' 0 760 400"');};
/* The picture on a language home. */
const card=lang=>{const n=today(lang);return '<a class="next-art" href="#view/'+lang+'">'+'<span aria-hidden="true">'+framed(lang,n)+'</span><span class="next-tag">'+ic("search",13)+'<span>그림 속 단어 배우기</span></span></a>';};
globalThis.PolyglotViews={page,card,today,part,WHEN};
})();
