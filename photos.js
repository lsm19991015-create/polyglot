"use strict";
/* TOEIC Part 1 with real photographs (#photo/en[/<set>]). Data: plus/photo-en.json = [{f: file, a: [four statements], n: right one,
   e: explanation in Korean, v: [[word, meaning]…], by, lic, src}]. The statements are heard first and shown after answering,
   as in the test. Photographs: assets/photo/, Unsplash License (licenses/photos-unsplash.txt). */
(()=>{
const SIZE=6,P=()=>globalThis.PolyglotPlus,S=t=>'<span>'+esc(t)+'</span>',L=["A","B","C","D"];
let D=null,busy=false,asked=null;
function data(){if(D||busy)return D;busy=true;fetch("plus/photo-en.json").then(r=>{if(!r.ok)throw 0;return r.json();}).then(d=>{D=d;render(false);}).catch(()=>toast(PolyglotI18n?.tr("자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.")??"자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.")).finally(()=>{busy=false;});return null;}
const img=(x,alt)=>'<img src="assets/photo/'+x.f+'" alt="'+attr(alt)+'" loading="lazy" decoding="async" width="'+x.w+'" height="'+x.h+'">';
/* A picture for a speaking or writing task, by file name. */
const figure=f=>{const x=(D||data())?.find(x=>x.f===f);return x?'<figure class="ph">'+img(x,"과제 사진")+'<figcaption>'+credit(x)+'</figcaption></figure>':"";};
const credit=x=>S("사진")+': <a href="'+attr(x.src)+'" target="_blank" rel="noopener" translate="no" lang="en">'+esc(x.by)+' · '+esc(x.lic)+'</a>';
const lines=x=>x.a.map((t,i)=>({s:"",t:"("+L[i]+") "+t}));
function page(set){
 const d=data(),k=P().kinds.photo,head=(t,s)=>pageHead(t,s);if(!d)return head("Part 1 · "+k[0],"")+'<section class="panel"><p class="empty-small">자료를 불러오는 중입니다…</p></section>';
 const n=Math.ceil(d.length/SIZE),i=Number(set)-1;
 if(!(i>=0&&i<n))return head("Part 1 · "+k[0],k[1])+'<section class="panel list-panel tl-units">'+Array.from({length:n},(_,j)=>{const r=P().rec("photo","en",j+1),c=d.slice(j*SIZE,j*SIZE+SIZE).length;return P().row("photo/en/"+(j+1),r,j+1,S("사진 묘사 "+(j+1)+"회"),S(c+"문제"),r?'<em class="tl-pct">'+r.s+'%</em>':'');}).join("")+'</section>';
 const list=d.slice(i*SIZE,i*SIZE+SIZE),key="photo/en/"+(i+1),a=P().ans(key),end=list.every((_,j)=>a[j]!=null);
 return '<div class="pl-page">'+head("Part 1 · "+S("사진 묘사 "+(i+1)+"회").replace(/<[^>]+>/g,""),"")+'<p class="muted pl-note">'+S("사진을 보면서 네 문장을 듣고 가장 알맞은 것을 고르세요. 문장은 답을 고른 뒤에 보입니다.")+'</p><section class="panel bk-sec bk-quiz"><ol class="bk-qs">'+list.map((x,j)=>{const done=a[j]!=null,ok=a[j]===x.n,why=done&&!ok?globalThis.PolyglotWhy?.about("p/en",{q:x.f,options:x.a,answer:x.n},x.e,a[j]):null;
  return '<li class="bk-q'+(done?(ok?" good":" bad"):"")+'" value="'+(j+1)+'"><p class="bk-qtext" lang="en" translate="no">Look at the picture.</p><figure class="ph">'+img(x,"문제 "+(j+1)+" 사진")+(done?'<figcaption>'+credit(x)+'</figcaption>':'')+'</figure><div class="group"><button type="button" class="btn" data-ph-say="'+j+'">'+ic("volume",16)+S(done?"다시 듣기":"문장 듣기")+'</button></div>'+
   '<div class="bk-options'+(done?'':' ph-abcd')+'">'+x.a.map((t,o)=>'<button type="button" class="bk-opt'+(done&&o===x.n?" right":"")+(done&&o===a[j]&&!ok?" wrong":"")+'" data-ph-pick="'+j+'" data-ph-opt="'+o+'"'+(done?" disabled":"")+' aria-label="'+L[o]+'"><span class="bk-n">'+L[o]+'</span>'+(done?'<span lang="en" translate="no">'+esc(t)+'</span>':'')+'</button>').join("")+'</div>'+
   (done?'<p class="bk-explain"><b>'+(ok?"정답입니다.":"정답은 ("+L[x.n]+")입니다.")+'</b> <span>'+esc(why?why.main:x.e)+'</span>'+(why?PolyglotWhy.box('('+L[a[j]]+') '+x.a[a[j]],null,why):'')+'</p>'+(globalThis.PolyglotReport?.button({q:x.f,options:x.a,answer:x.n,explain:x.e},a[j])||'')+'<ul class="pl-words">'+x.v.map(w=>'<li><span class="pl-w" lang="en" translate="no">'+esc(w[0])+'</span><span>'+esc(w[1])+'</span></li>').join("")+'</ul>':'')+'</li>';}).join("")+'</ol>'+
  (end?'<div class="bk-result"><b>'+list.length+'문제 중 '+list.filter((x,j)=>a[j]===x.n).length+'개를 맞혔습니다.</b><span class="bank-end"><button type="button" class="btn" data-ph-again="'+key+'">다시 풀기</button>'+(i+1<n?'<a class="btn primary" href="#photo/en/'+(i+2)+'">'+S("다음 회")+ic("arrow",15)+'</a>':'')+'</span></div>':'')+'</section></div>';
}
document.addEventListener("click",e=>{
 const say=e.target.closest?.("[data-ph-say]"),p=e.target.closest?.("[data-ph-pick]"),again=e.target.closest?.("[data-ph-again]");if(!D||!say&&!p&&!again)return;
 const set=Number(location.hash.split("/")[2])||1,list=D.slice((set-1)*SIZE,set*SIZE),key="photo/en/"+set,a=P().ans(key);
 if(say){PolyglotVoice.play("en",lines(list[say.dataset.phSay]));return;}
 if(again){a.length=0;render(false);scrollTo(0,0);return;}
 const j=Number(p.dataset.phPick),o=Number(p.dataset.phOpt),x=list[j];if(a[j]!=null)return;a[j]=o;stopSpeech();
 /* A missed one becomes a review card with its photograph; the reason is kept under the photograph's name (why.js). */
 if(o!==x.n)globalThis.PolyglotWrong?.add("en","photo/en/"+set,j+1,{q:"Look at the picture. Which statement best describes it?",options:x.a,answer:x.n,explain:x.e,photo:x.f,script:lines(x),wk:PolyglotWhy.hash({q:x.f,options:x.a})},"",o);
 if(list.every((_,k)=>a[k]!=null))P().keep("photo","en",set,Math.round(100*list.filter((x,k)=>a[k]===x.n).length/list.length));
 render(false);
});
globalThis.PolyglotPhotos={page,figure};
})();
