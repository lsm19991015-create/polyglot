"use strict";
/* The characters of the Japanese and Chinese textbooks, level by level.
     #kanji/<lang>[/<level>]          all characters of a level, in groups of twenty
     #kanji/<lang>/<level>/<no>       one character: its Korean name, readings, stroke order, words; writing on the screen
     #kanji/<lang>/<level>/q<group>   a quiz on a group (q0: the least known of the level)
   Data: kanji/*.json, made by kanji/build.cjs. State: state.kanji["<lang>"] = {character: 1 right once, 2 known};
   best quiz scores: state.plus["kanji/<lang>/<level>/q<group>"] (plus.js). */
(()=>{
const ATTR={ja:"ja",zh:"zh-CN"},S=t=>'<span>'+esc(t)+'</span>',B=()=>globalThis.PolyglotBook,D=()=>globalThis.PolyglotDrill,P=()=>globalThis.PolyglotPlus,SIZE=20;
const T=(lang,t,cls="")=>'<span lang="'+ATTR[lang]+'" translate="no" data-no-furi'+(cls?' class="'+cls+'"':'')+'>'+esc(t)+'</span>';
const known=lang=>{const k=state.kanji||(state.kanji={});return k[lang]||(k[lang]={});};
function mark(lang,c,ok){const k=known(lang);if(ok)k[c]=Math.min(2,(k[c]||0)+1);else delete k[c];}
const isOpen=(lang,l)=>!globalThis.PolyglotLock||PolyglotLock.free(lang,B().levels(lang).indexOf(l));
const levelNow=(lang,l)=>{const all=B().levels(lang);if(all.includes(l))return l;const c=state.bookLast?.[lang]?.l;return all.includes(c)&&isOpen(lang,c)?c:all.filter(x=>isOpen(lang,x)).at(-1)||all[0];};
const head=lang=>pageHead(LMETA[lang].name+" "+P().kinds.kanji[0],P().kinds.kanji[1]);
/* まな.ぶ → まな(ぶ): what is written in kana after the character. */
const kun=r=>r.replace(/\.(.+)/,"($1)");

/* ---------- the list ---------- */
function list(lang,lv){
 const tabs='<div class="tabbar tl-tabs" role="navigation" aria-label="레벨">'+B().levels(lang).map(l=>'<a href="#kanji/'+lang+'/'+l+'" class="'+(l===lv?"on":"")+'"'+(l===lv?' aria-current="page"':'')+'>'+(isOpen(lang,l)?"":PolyglotLock.icon)+esc(B().label(lang,l))+'</a>').join("")+'</div>';
 if(!isOpen(lang,lv))return head(lang)+tabs+'<section class="panel empty-panel"><h2>'+S("이 레벨은 아직 잠겨 있습니다")+'</h2><p>지금 레벨을 마치거나 레벨 테스트에 합격하면 열립니다.</p><a class="btn" href="#book/'+lang+'">교재 보기</a></section>';
 const d=D().file("kanji/"+lang+"-"+lv+".json");if(!d)return head(lang)+tabs+D().wait;
 const k=known(lang),n=d.filter(x=>k[x[0]]===2).length,at="#kanji/"+lang+"/"+lv+"/";
 return head(lang)+tabs+'<a class="panel tl-all" href="'+at+'q0"><span class="tool-icon">'+ic("check",20)+'</span><span class="grow"><b>'+S("퀴즈 10문제")+'</b><small>'+S("외운 한자 "+n+" / "+d.length+"자")+'</small><span class="bar"><i style="width:'+Math.round(100*n/d.length)+'%"></i></span></span>'+ic("chev",16)+'</a>'+
  Array.from({length:Math.ceil(d.length/SIZE)},(_,g)=>{const part=d.slice(g*SIZE,g*SIZE+SIZE);return '<section class="panel kj-group"><div class="bk-sec-head"><h2>'+S((g*SIZE+1)+"~"+(g*SIZE+part.length))+'</h2><a class="btn" href="'+at+'q'+(g+1)+'">'+S("퀴즈")+'</a></div><div class="kj-grid">'+part.map((x,i)=>'<a class="kj-tile'+(k[x[0]]===2?" known":"")+'" href="'+at+(g*SIZE+i+1)+'"><b lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+x[0]+'</b><small>'+esc(x[2].split("·")[0])+'</small></a>').join("")+'</div></section>';}).join("");
}

/* ---------- stroke order ---------- */
/* Outlines are drawn in a 1024 box whose y axis points up. A stroke is painted along its centre line inside its outline. */
const flip='<g transform="translate(0,900) scale(1,-1)">',line=m=>"M"+m.map(p=>p.join(" ")).join("L");
const grid='<path class="kj-guide" d="M512 0V1024M0 512H1024"/>';
let played=0;
function movie(s){
 const id="kj"+(++played);let t=.2;
 return '<svg class="kj-big" viewBox="0 0 1024 1024" role="img" aria-label="획순">'+grid+flip+s[0].map(d=>'<path class="kj-ghost" d="'+d+'"/>').join("")+s[0].map((d,i)=>{const m=s[1][i],len=m.slice(1).reduce((n,p,j)=>n+Math.hypot(p[0]-m[j][0],p[1]-m[j][1]),0),sec=Math.max(.3,len/1100),h='<clipPath id="'+id+i+'"><path d="'+d+'"/></clipPath><path class="kj-stroke" pathLength="1" clip-path="url(#'+id+i+')" d="'+line(m)+'" style="animation-duration:'+sec.toFixed(2)+'s;animation-delay:'+t.toFixed(2)+'s"/>';t+=sec+.18;return h;}).join("")+'</g></svg>';
}
const steps=s=>'<div class="kj-steps">'+s[0].map((_,i)=>'<svg viewBox="0 0 1024 1024" role="img" aria-label="'+(i+1)+'획">'+flip+s[0].map((d,j)=>j>i?'<path class="kj-ghost" d="'+d+'"/>':'<path class="'+(j===i?"kj-now":"kj-ink")+'" d="'+d+'"/>').join("")+'</g></svg>').join("")+'</div>';

/* ---------- writing on the screen ---------- */
let pad=null;/* {c, i: strokes done, miss, hide} */
const sheet=s=>'<svg class="kj-big kj-pad" id="kj-pad" viewBox="0 0 1024 1024">'+grid+flip+s[0].map((d,j)=>j<pad.i?'<path class="kj-ink" d="'+d+'"/>':pad.hide&&!(j===pad.i&&pad.miss>1)?"":'<path class="'+(j===pad.i&&pad.miss>1?"kj-hint":"kj-ghost")+'" d="'+d+'"/>').join("")+'</g><path class="kj-pen" id="kj-pen" d=""/></svg>';
/* A stroke counts when it starts and ends near the right places and runs the same way. */
function matches(pts,m){
 if(pts.length<2)return false;const a=m[0],b=m.at(-1),p=pts[0],q=pts.at(-1),far=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1]),len=pts.slice(1).reduce((n,x,i)=>n+far(x,pts[i]),0),want=m.slice(1).reduce((n,x,i)=>n+far(x,m[i]),0);
 if(far(p,a)>230||far(q,b)>260||len<want*.4||len>want*2+160)return false;
 const mid=pts[Math.floor(pts.length/2)],near=Math.min(...m.map(x=>far(x,mid)));return near<260&&(far(a,b)<120||(q[0]-p[0])*(b[0]-a[0])+(q[1]-p[1])*(b[1]-a[1])>0);
}
let trail=null;
const pos=e=>{const r=document.querySelector("#kj-pad").getBoundingClientRect();return [(e.clientX-r.left)/r.width*1024,(e.clientY-r.top)/r.height*1024];};
document.addEventListener("pointerdown",e=>{if(!e.target.closest?.("#kj-pad")||!pad)return;const c=here();if(!c?.s||pad.i>=c.s[0].length)return;e.preventDefault();trail=[pos(e)];});
document.addEventListener("pointermove",e=>{if(!trail)return;trail.push(pos(e));const p=document.querySelector("#kj-pen");if(p)p.setAttribute("d",line(trail.map(x=>x.map(Math.round))));});
const lift=()=>{if(!trail)return;const c=here(),t=trail.map(([x,y])=>[x,900-y]);trail=null;if(!c?.s)return;
 if(matches(t,c.s[1][pad.i])){pad.i++;pad.miss=0;if(pad.i===c.s[0].length){if(pad.hide)mark(c.lang,c.x[0],true);activity();persist();}}else pad.miss++;
 const box=document.querySelector("#kj-write");if(box)box.innerHTML=writing(c);};
document.addEventListener("pointerup",lift);document.addEventListener("pointercancel",()=>{trail=null;});
function writing(c){
 const end=pad.i>=c.s[0].length;
 return sheet(c.s)+'<p class="kj-say" role="status">'+(end?S(pad.hide?"외워서 썼습니다.":"다 썼습니다. 이제 외워서 써 보세요."):pad.miss>1?S("색이 칠해진 획을 따라 써 보세요."):pad.miss?S("획의 시작과 방향을 다시 확인해 보세요."):S((pad.i+1)+"번째 획을 쓰세요. (모두 "+c.s[0].length+"획)"))+'</p><div class="group">'+(end&&!pad.hide?'<button type="button" class="btn primary" data-kj="hide">'+S("외워서 쓰기")+'</button><button type="button" class="btn" data-kj="write">'+S("다시 쓰기")+'</button>':'<button type="button" class="btn" data-kj="'+(pad.hide?"hide":"write")+'">'+S("처음부터 쓰기")+'</button><button type="button" class="btn" data-kj="'+(pad.hide?"write":"hide")+'">'+S(pad.hide?"보고 쓰기":"외워서 쓰기")+'</button>')+'</div>';
}

/* ---------- one character ---------- */
function here(){
 const [k,lang,lv,no]=location.hash.slice(1).split("/"),i=Number(no)-1,d=k==="kanji"&&D().file("kanji/"+lang+"-"+lv+".json"),x=d&&d[i];if(!x)return null;
 const s=D().file("kanji/"+lang+"-"+lv+"-"+(Math.floor(i/SIZE)+1)+".json");return {lang,lv,i,x,n:d.length,s:s&&s[x[0]],wait:!s};
}
function one(lang,lv,no){
 const c=here();if(!c)return D().file("kanji/"+lang+"-"+lv+".json")?list(lang,lv):D().wait;
 const x=c.x,at="#kanji/"+lang+"/"+lv+"/",on=known(lang)[x[0]]===2;if(pad?.c!==x[0])pad=null;
 const row=(name,h)=>h?'<div><dt>'+S(name)+'</dt><dd><span>'+h+'</span></dd></div>':"";
 return '<div class="pl-page">'+pageHead(x[2],"").replace(/<h1/,'<h1')+'<section class="panel kj-one"><div class="kj-left">'+(c.wait?D().wait:!c.s?'<b class="kj-plain" lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+x[0]+'</b>':pad?'<div id="kj-write">'+writing(c)+'</div>':movie(c.s)+'<div class="group"><button type="button" class="btn" data-kj="play">'+ic("repeat",15)+S("획순 다시 보기")+'</button><button type="button" class="btn primary" data-kj="write">'+ic("pen",15)+S("따라 쓰기")+'</button></div>')+'</div><div class="kj-right"><dl class="kj-facts">'+
  row(lang==="ja"?"한자":"간체자",T(lang,x[0],"kj-char")+D().say(lang,x[0]))+row("한국 한자",x[1]?'<span lang="ko" translate="no" class="kj-char">'+x[1]+'</span>':"")+row("훈음",'<b>'+esc(x[2].replace(/·/g,", "))+'</b>')+
  (lang==="ja"?row("음독",x[3][0].map(r=>T(lang,r)).join(", "))+row("훈독",x[3][1].map(r=>T(lang,kun(r))).join(", ")):row("병음",x[3].map(r=>'<span lang="zh-Latn" translate="no">'+esc(r)+'</span>').join(", ")))+row("획수",x[4]?S(x[4]+"획"):"")+'</dl>'+
  '<button type="button" class="btn'+(on?" primary":"")+'" data-kj="known" aria-pressed="'+on+'">'+ic("check",15)+S(on?"외웠어요":"외운 한자로 표시")+'</button></div></section>'+
  (c.s?'<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+S("획순")+'</h2></div>'+steps(c.s)+'</section>':'')+
  '<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+S("이 한자가 들어가는 단어")+'</h2></div><div class="bk-vocab">'+x[5].map(w=>'<div class="bk-word"><div class="grow">'+T(lang,w[0],"kj-w")+(w[1]?'<small translate="no" data-no-furi>'+esc(w[1])+'</small>':'')+'<span>'+esc(w[2])+'</span></div>'+(globalThis.PolyglotPic?.word(lang,w[0],w[2])||"")+D().say(lang,w[0])+bookmarkButton(w[0],w[1],w[2],lang)+'</div>').join("")+'</div></section>'+
  '<div class="group kj-nav">'+(c.i?'<a class="btn" href="'+at+c.i+'">'+ic("left",15)+S("이전 한자")+'</a>':'')+'<a class="btn" href="#kanji/'+lang+'/'+lv+'">'+S("목록으로")+'</a>'+(c.i+1<c.n?'<a class="btn primary" href="'+at+(c.i+2)+'">'+S("다음 한자")+ic("arrow",15)+'</a>':'')+'</div></div>';
}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-kj]");if(!b)return;const c=here(),k=b.dataset.kj;if(!c)return;
 if(k==="known"){const m=known(c.lang);if(m[c.x[0]]===2)delete m[c.x[0]];else{m[c.x[0]]=2;activity();}persist();render(false);return;}
 pad=k==="play"?null:{c:c.x[0],i:0,miss:0,hide:k==="hide"};render(false);
});

/* ---------- quiz ---------- */
/* In turn: the name of a character, the reading of a word, the character for a name. */
function quiz(lang,lv,g){
 const d=D().file("kanji/"+lang+"-"+lv+".json");if(!d)return D().wait;
 const at="kanji/"+lang+"/"+lv+"/q"+g,k=known(lang),w=' lang="'+ATTR[lang]+'" translate="no" data-no-furi',rd=lang==="ja"?w:' lang="zh-Latn" translate="no"';
 const make=()=>{
  const src=g?d.slice((g-1)*SIZE,g*SIZE):d;if(!src.length)return [];const pool=D().mix(g?src.concat(d.slice(0,60)):d),plainWord=w=>w[1]&&w[1]!==w[0]&&!/[〜~～()（…]/.test(w[0]+w[1]),words=pool.flatMap(x=>x[5].filter(plainWord));
  return D().mix(D().mix(src).sort((a,b)=>(k[a[0]]||0)-(k[b[0]]||0)).slice(0,g?SIZE:10)).slice(0,g?SIZE:10).map((x,i)=>{
   const word=x[5].find(plainWord),mode=i%3===1&&!word?0:i%3,facts=(lang==="ja"?[...x[3][0],...x[3][1].map(kun)]:x[3]).slice(0,4).join(", ");
   const after='<div class="kj-after"><b'+w+'>'+x[0]+'</b><div><b>'+esc(x[2].replace(/·/g,", "))+'</b><small'+rd+'>'+esc(facts)+'</small>'+(word?'<span>'+T(lang,word[0])+' <small translate="no">'+esc(word[1])+'</small> '+esc(word[2])+'</span>':'')+'</div>'+D().say(lang,word?word[0]:x[0])+'</div>',done=ok=>mark(lang,x[0],ok),plain=x[0]+" "+x[2];
   if(mode===1){const len=[...word[1]].length,[opts,a]=D().among(word[1],words.filter(y=>y[0]!==word[0]).sort((p,q)=>Math.abs([...p[1]].length-len)-Math.abs([...q[1]].length-len)).slice(0,8).sort(()=>Math.random()-.5).map(y=>y[1]));return {q:word[0]+" 읽기",html:'<p class="dr-ask">'+S("이 단어를 바르게 읽은 것을 고르세요.")+'</p><b class="tl-word"'+w+'>'+esc(word[0])+'</b>',opts,a,optAttr:rd,after,plain,mark:done};}
   if(mode===2){const [opts,a]=D().among(x[0],pool.filter(y=>y[2]!==x[2]).map(y=>y[0]));return {q:x[2],html:'<p class="dr-ask">'+S("이 뜻과 음을 가진 한자를 고르세요.")+'</p><p class="tl-mean">'+esc(x[2].replace(/·/g,", "))+'</p>',opts,a,optAttr:w+' class="dr-big"',after,plain,mark:done};}
   const [opts,a]=D().among(x[2],pool.map(y=>y[2]));return {q:x[0],html:'<p class="dr-ask">'+S("이 한자의 뜻과 음을 고르세요.")+'</p><b class="tl-word kj-ask"'+w+'>'+x[0]+'</b>',opts,a,after,plain,mark:done};});};
 return '<div class="pl-page">'+pageHead("한자 퀴즈",B().label(lang,lv))+D().view(at,make,{lang,at,back:"kanji/"+lang+"/"+lv,done:s=>P().keep("kanji",lang,lv+"/q"+g,s)})+'</div>';
}
function page(lang,level,no){const lv=levelNow(lang,level);return isOpen(lang,lv)&&/^q\d+$/.test(no||"")?quiz(lang,lv,Number(no.slice(1))):isOpen(lang,lv)&&/^\d+$/.test(no||"")?one(lang,lv,no):list(lang,lv);}
globalThis.PolyglotKanji={page};
})();
