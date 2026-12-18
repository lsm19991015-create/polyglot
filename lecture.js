"use strict";
/* Lecture videos for textbook units (book.js).
   A unit with a lecture gets a "강의 영상" panel at the top of its page (PolyglotLecture.panel).
   The <video> itself is ONE element that lives in <body>, outside the page content: book pages are
   re-rendered (answering a question redraws the page), and a video inside them would stop each time.
   The player is laid over the panel's empty 16:9 slot; when the slot scrolls out of sight while the
   video plays, the player becomes a small window in the corner, so the lecture keeps going while the
   learner reads the textbook below. Leaving the unit page pauses and hides it.
   Videos: lectures/<lang>/<level>/<NN>.mp4 with a poster <NN>.jpg. Chapters: [seconds, title, textbook section]. */
(()=>{
const LECTURES={
 "zh/HSK1/1":{src:"lectures/zh/HSK1/01.mp4",poster:"lectures/zh/HSK1/01.jpg",title:"HSK 1급 1과 · 성조와 병음 첫걸음",length:"8분 19초",
  chapters:[[0,"시작하며"],[15,"오늘의 목표"],[45.1,"한자 · 병음 · 성조, 세 겹"],[86.5,"네 가지 성조"],[151.1,"가볍게 읽는 경성"],[179.3,"니하오 뜯어보기"],
   [215.7,"짝으로 외우는 인사 4쌍","grammar"],[271.4,"시간대별 인사","vocab"],[289.9,"자주 하는 실수 2가지"],[316.8,"不의 성조 변화","grammar"],
   [356.6,"회화 · 어학원 첫 수업","dialogue"],[392.8,"확인 퀴즈","quiz"],[461.1,"오늘의 정리"]]},
 "zh/HSK1/2":{src:"lectures/zh/HSK1/02.mp4",poster:"lectures/zh/HSK1/02.jpg",title:"HSK 1급 2과 · 이름 묻고 답하기",length:"7분 34초",
  chapters:[[0,"시작하며"],[15.6,"오늘의 목표"],[36.8,"문법 1 · 我叫…","grammar"],[84.1,"문법 2 · 你叫什么名字？"],[126.3,"문법 3 · 你姓什么？"],
   [159.2,"단어 1","vocab"],[180.3,"단어 2"],[198.6,"자주 하는 실수 3가지"],[232.8,"회화 · 어학원 접수처에서","dialogue"],[271.5,"회화 · 새 친구와 인사"],
   [303.2,"읽기 · 我的名字","reading"],[338.1,"확인 퀴즈","quiz"],[411.9,"오늘의 정리"]]}
};
const JUMP={grammar:"문법",vocab:"단어",dialogue:"대화",reading:"읽기",quiz:"연습 문제"};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const mmss=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
const icon=(d,s=16)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const PLAY='<path d="m8 5 11 7-11 7z"/>',UP='<path d="M12 19V5m-6 6 6-6 6 6"/>',X='<path d="M6 6l12 12M18 6 6 18"/>';

const get=(lang,level,no)=>LECTURES[lang+"/"+level+"/"+no]||null;

/* The panel on the unit page: an empty slot the player is laid over, a tip and the chapters. */
function panel(lang,level,no){
 const key=lang+"/"+level+"/"+no,L=LECTURES[key];if(!L)return "";
 return '<section class="panel bk-sec bk-lec" id="bk-lecture"><div class="bk-sec-head"><h2>'+icon(PLAY,18)+'강의 영상</h2><span class="bk-lec-len">'+esc(L.length)+'</span></div>'+
  '<div class="bk-lec-slot" data-lec="'+esc(key)+'" style="background-image:url('+esc(L.poster)+')"></div>'+
  '<p class="bk-lec-tip">재생한 채로 아래로 내리면 영상이 화면 구석의 작은 창으로 따라옵니다. 강의를 들으며 교재를 함께 보세요.</p>'+
  '<ol class="bk-lec-ch">'+L.chapters.map(([t,title,sec],i)=>'<li><button type="button" data-lec-seek="'+t+'" data-lec-i="'+i+'"><time>'+mmss(t)+'</time><span>'+esc(title)+'</span></button>'+
   (sec?'<a href="#'+esc(location.hash.slice(1))+'" data-bk-jump="bk-'+sec+'" class="bk-lec-go">교재 '+JUMP[sec]+'</a>':'')+'</li>').join("")+'</ol></section>';
}

let box,video,current="",dismissed=false,mini=false;
function build(){
 box=document.createElement("div");box.className="lec-player";box.hidden=true;
 box.innerHTML='<div class="lec-bar"><span class="lec-title"></span><button type="button" class="lec-back" aria-label="강의 위치로 돌아가기" title="강의 위치로 돌아가기">'+icon(UP)+'</button>'+
  '<button type="button" class="lec-x" aria-label="작은 창 닫기" title="작은 창 닫기">'+icon(X)+'</button></div><video controls playsinline preload="metadata"></video>';
 document.body.appendChild(box);video=box.querySelector("video");
 box.querySelector(".lec-x").addEventListener("click",()=>{video.pause();dismissed=true;});
 box.querySelector(".lec-back").addEventListener("click",()=>{document.getElementById("bk-lecture")?.scrollIntoView({behavior:"smooth",block:"start"});});
 video.addEventListener("play",()=>{dismissed=false;});
 video.addEventListener("timeupdate",mark);
}
/* The chapter now playing is marked in the list. */
function mark(){
 const L=LECTURES[current];if(!L)return;
 let on=0;L.chapters.forEach(([t],i)=>{if(video.currentTime>=t-.2)on=i;});
 document.querySelectorAll(".bk-lec-ch button").forEach(b=>b.classList.toggle("on",Number(b.dataset.lecI)===on&&video.currentTime>0));
}
function load(key){
 const L=LECTURES[key];current=key;dismissed=false;
 video.src=L.src;video.poster=L.poster;box.querySelector(".lec-title").textContent=L.title;
}
/* Every frame while a lecture page is open (and every 400 ms otherwise): lay the player over its slot,
   or float it in the corner while it plays out of sight. */
function tick(){
 const slot=document.querySelector(".bk-lec-slot");
 if(!slot){
  if(box&&!box.hidden){video.pause();box.hidden=true;box.classList.remove("mini");mini=false;}
  setTimeout(tick,400);return;
 }
 if(!box)build();
 if(slot.dataset.lec!==current)load(slot.dataset.lec);
 box.hidden=false;
 const r=slot.getBoundingClientRect(),seen=r.bottom>70&&r.top<innerHeight-70;
 const float=!seen&&!video.paused&&!dismissed;
 if(float!==mini){mini=float;box.classList.toggle("mini",mini);}
 if(!mini){const s=box.style;s.top=(r.top+scrollY)+"px";s.left=(r.left+scrollX)+"px";s.width=r.width+"px";s.height=r.height+"px";}
 requestAnimationFrame(tick);
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-lec-seek]");if(!b||!video)return;
 video.currentTime=Number(b.dataset.lecSeek);video.play().catch(()=>{});mark();
});
addEventListener("beforeprint",()=>video?.pause());
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tick);else tick();
globalThis.PolyglotLecture={panel,get};
})();
