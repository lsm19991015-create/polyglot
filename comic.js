"use strict";
/* Two practices made of pictures (tabs beside #view, more.js):
     #comic/<lang>[/<id>]          a story in four panels; what is said stands above each picture. Data: plus/comic-<lang>.json =
                                   [{id, l, t, tk, p: [{n: narration, b: [[person, text, reading, meaning], …]} ×4], w, q}], pictures pics/comic-<lang>.json
     #hear/<lang>[/<no>[/quiz]]    hear a sentence, choose the picture. Data: plus/hear-<lang>.json = [{id, n, i: [[text, reading, meaning], …]}],
                                   pictures pics/hear.json ("<id>/<no>"), the same for every language
   Made by pics/comics.cjs and pics/hear.cjs. */
(()=>{
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},READ={ja:"ja",ko:"ko-Latn",zh:"zh-Latn"},S=t=>'<span>'+esc(t)+'</span>',P=()=>globalThis.PolyglotPlus,K=()=>P().kit,M=()=>globalThis.PolyglotMore,V=()=>globalThis.PolyglotVoice;
let trans=false,blank=false;const open=new Set();
const read=(lang,r)=>r?'<small class="cm-r" translate="no" lang="'+READ[lang]+'">'+esc(r)+'</small>':"";
/* Where the speaker's head is, in percent of the picture's width: the tail of a balloon points there. */
function heads(lang,k){const c=globalThis.PolyglotPic?.compose(),s=PolyglotPic?.spec("comic-"+lang,k);if(!c||!s)return null;const l=c.layout({...s,view:s.view||"mid"}),[x,,w]=l.view;return l.heads.map(h=>h?Math.max(8,Math.min(92,Math.round(100*(h[0]-x)/w))):50);}
function panel(lang,x,p,i){
 const at=heads(lang,x.id+"/"+(i+1));
 return '<li class="cm-p">'+(p.n?'<p class="cm-n">'+K().T(lang,p.n[0])+(trans?K().G(lang,p.n[2],"small"):"")+'</p>':"")+'<div class="cm-b">'+p.b.map((b,j)=>{const h=at?.[b[0]]??(b[0]?72:28),k=i+"-"+j,hide=blank&&!open.has(k);
  return '<div class="cm-s'+(h>50?" r":"")+(hide?" hide":"")+'" style="--h:'+h+'%">'+(hide?'<button type="button" class="cm-show" data-cm-open="'+k+'">'+S("뭐라고 했을까요?")+'</button>':'<div>'+K().T(lang,b[1],"cm-t")+read(lang,b[2])+(trans?K().G(lang,b[3],"small","cm-k"):"")+'</div>')+'<button type="button" class="round" data-cm-say="'+k+'" aria-label="듣기" title="듣기">'+ic("volume",14)+'</button></div>';}).join("")+'</div>'+K().pic("comic-"+lang,x.id+"/"+(i+1),{cls:"cm-a"})+'</li>';
}
function comic(lang,d,id){
 const x=d.find(x=>x.id===id),{T,G,lvTag,pct,words,quiz,next}=M().kit;
 if(!x)return M().head("comic",lang)+'<section class="panel list-panel tl-units">'+d.map((x,i)=>{const r=P().rec("comic",lang,x.id);return P().row("comic/"+lang+"/"+x.id,r,i+1,T(lang,x.t),lvTag(lang,x.l)+G(lang,x.tk),pct(r),K().mini("comic-"+lang,x.id+"/1"));}).join("")+'</section>';
 const tog=(k,on,name)=>'<button type="button" class="btn'+(on?" on":"")+'" data-cm="'+k+'" aria-pressed="'+on+'">'+S(name)+'</button>';
 return '<div class="pl-page cm">'+K().titled(lang,pageHead(x.t,K().gl(lang,x.tk)))+K().picker(lang)+'<section class="panel bk-sec"><div class="cm-bar"><button type="button" class="btn" data-cm="all">'+ic("volume",15)+S("모두 듣기")+'</button>'+tog("trans",trans,"해석")+tog("blank",blank,"말풍선 가리기")+'</div><ol class="cm-g">'+x.p.map((p,i)=>panel(lang,x,p,i)).join("")+'</ol></section>'+
  M().kit.sec("list","꼭 필요한 말",words(lang,x.w))+quiz(lang,"comic/"+lang+"/"+id,x.q)+next("comic",lang,d.indexOf(x)+1,d,"다음 만화")+'</div>';
}
/* ---------- hear and choose ---------- */
const HP=(g,i,o)=>K().pic("hear",g.id+"/"+(i+1),o);
function hear(lang,d,no,sub){
 const g=d[no-1],{T,G,say}=M().kit,w=' lang="'+ATTR[lang]+'" translate="no" data-no-furi';
 if(!g)return M().head("hear",lang)+'<section class="panel list-panel tl-units">'+d.map((g,i)=>{const r=P().rec("hear",lang,g.id);return P().row("hear/"+lang+"/"+(i+1),r,i+1,G(lang,g.n),S("그림 "+g.i.length+"장"),r?'<em class="tl-pct">'+r.s+'%</em>':"",K().mini("hear",g.id+"/1"));}).join("")+'</section>';
 if(sub==="quiz"){
  const D=globalThis.PolyglotDrill,at="hear/"+lang+"/"+no,make=()=>D.mix(g.i.map((x,i)=>i)).slice(0,10).map(i=>{const o=D.mix(g.i.map((_,j)=>j).filter(j=>j!==i)).slice(0,3),a=Math.floor(Math.random()*(o.length+1));o.splice(a,0,i);const x=g.i[i];
   return {q:x[0],html:'<p class="dr-ask">'+S("잘 듣고 알맞은 그림을 고르세요.")+'</p>',say:x[0],opts:o.map(j=>g.i[j][0]),a,optAttr:w,pic:j=>HP(g,o[j],{cls:"pic-o",view:"own",alt:"그림 "+(j+1)}),after:'<b class="dr-phrase"'+w+'>'+esc(x[0])+'</b>'+read(lang,x[1])+G(lang,x[2],"p"),plain:K().gl(lang,x[2])};});
  return '<div class="pl-page">'+pageHead("그림 듣기","")+K().picker(lang)+D.view(at+"/quiz/"+globalThis.PolyglotBook.glossLang(),make,{lang,at:at+"/quiz",back:at,done:s=>P().keep("hear",lang,g.id,s)})+'</div>';}
 const r=P().rec("hear",lang,g.id);
 return '<div class="pl-page">'+pageHead("","").replace(/<h1[^>]*>.*?<\/h1>/,'<h1>'+G(lang,g.n)+'</h1>')+K().picker(lang)+'<a class="panel tl-all" href="#hear/'+lang+'/'+no+'/quiz"><span class="tool-icon">'+ic("volume",20)+'</span><span class="grow"><b>'+S("듣고 그림 고르기")+'</b><small>'+(r?S("최고 점수 "+r.s+"%"):S("그림을 먼저 익힌 뒤 풀어 보세요"))+'</small></span>'+ic("chev",16)+'</a>'+
  '<div class="hr-g">'+g.i.map((x,i)=>'<figure class="panel">'+HP(g,i,{cls:"hr-a"})+'<figcaption><div class="grow"><b'+w+'>'+esc(x[0])+'</b>'+read(lang,x[1])+G(lang,x[2],"small","muted")+'</div>'+say(lang,x[0])+'</figcaption></figure>').join("")+'</div></div>';
}
function page(kind,lang,d,a,b){return kind==="comic"?comic(lang,d,a):hear(lang,d,Number(a)||0,b);}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("[data-cm],[data-cm-say],[data-cm-open]");if(!b)return;const [,lang,id]=location.hash.slice(1).split("/"),x=K().data("comic",lang)?.find(x=>x.id===id);if(!x)return;
 if(b.dataset.cmOpen){open.add(b.dataset.cmOpen);render(false);return;}
 if(b.dataset.cmSay){const [i,j]=b.dataset.cmSay.split("-");V().play(lang,[{s:String(x.p[i].b[j][0]),t:x.p[i].b[j][1]}]);return;}
 const k=b.dataset.cm;if(k==="all")V().play(lang,x.p.flatMap(p=>[...(p.n?[{s:"",t:p.n[0]}]:[]),...p.b.map(b=>({s:String(b[0]),t:b[1]}))]));else{if(k==="trans")trans=!trans;else{blank=!blank;open.clear();}render(false);}
});
addEventListener("hashchange",()=>open.clear());
globalThis.PolyglotComic={page};
})();
