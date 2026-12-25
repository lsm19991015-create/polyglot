"use strict";
/* Short rounds of questions, one at a time, and two practices built on them:
     #sound/<lang>[/<no>]       two sounds that learners mix up: hear one, say which it was (drill/sound-<lang>.json)
     #idiom/<lang>[/quiz]       idioms and proverbs: meaning, origin, when to say it (drill/idiom-<lang>.json)
   PolyglotDrill.view(key, make, {back, done}) draws a round. make() returns the questions:
     {q: plain question, html, say: text to hear, opts, optAttr, pic(j): the answer as a picture, a: right option, after: html shown after the answer, mark(ok)}
   Scores: state.plus["sound/<lang>/<no>"] and state.plus["idiom/<lang>/quiz"] (see plus.js). */
(()=>{
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"},S=t=>'<span>'+esc(t)+'</span>',B=()=>globalThis.PolyglotBook,P=()=>globalThis.PolyglotPlus;
const T=(lang,t,cls="")=>'<span lang="'+ATTR[lang]+'" translate="no" data-no-furi'+(cls?' class="'+cls+'"':'')+'>'+esc(t)+'</span>';
const T8=x=>globalThis.PolyglotI18n?.tr(x)??x;
/* asked again: a download that failed a moment ago is tried at once */
document.addEventListener("polyglot:retry",()=>{for(const k in busy)if(!DATA[k])delete busy[k];});
const wait='<section class="panel"><p class="empty-small">자료를 불러오는 중입니다…</p></section>';
const DATA={},busy={};
/* A JSON file of the site; null while it is on its way. */
function file(name){
 if(DATA[name])return DATA[name];
 if(!busy[name]){busy[name]=1;fetch(name).then(r=>{if(!r.ok)throw 0;return r.json();}).then(d=>{DATA[name]=d;render(false);}).catch(()=>toast(T8("자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."))).finally(()=>{setTimeout(()=>{delete busy[name];},DATA[name]?0:4000);});}
 return null;
}
/* Korean is explained in the learner's own language, the others in Korean. */
const gl=v=>typeof v==="string"?v:v?(v[B().glossLang()]||v.en||v.ko||""):"";
const glAttr=v=>typeof v==="string"||!v?'':' lang="'+({zh:"zh-CN"}[B().glossLang()]||B().glossLang())+'"';
const G=(v,tag="span",cls="")=>v?'<'+tag+glAttr(v)+(cls?' class="'+cls+'"':'')+'>'+esc(gl(v))+'</'+tag+'>':"";
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
/* The right answer among three others, in random places. */
function among(right,others){const o=[...new Set(others.filter(x=>x!==right))].slice(0,3),a=Math.floor(Math.random()*(o.length+1));o.splice(a,0,right);return [o,a];}
const say=(lang,t,label)=>'<button type="button" class="'+(label?"btn primary":"round")+'" data-dr-say="'+attr(t)+'" data-dr-lang="'+lang+'"'+(label?'>'+ic("volume",18)+S(label):' aria-label="듣기" title="듣기">'+ic("volume",15))+'</button>';

/* ---------- a round ---------- */
let run=null;
function view(key,make,opt){
 if(!run||run.key!==key){const list=make();if(!list?.length)return "";run={key,make,opt,list,i:0,right:0,pick:null,lang:opt.lang};if(list[0].say&&!list[0].quiet)setTimeout(()=>play(list[0]),250);}
 run.opt=opt;const r=run;
 if(r.i>=r.list.length){const pct=Math.round(100*r.right/r.list.length);return '<section class="panel tl-card tl-done"><h2>'+S("연습 결과")+'</h2><p class="tl-score"><b>'+r.right+' / '+r.list.length+'</b></p><p>'+S(pct===100?"모두 맞혔습니다.":pct>=80?"잘했습니다. 틀린 것만 다시 확인해 보세요.":"한 번 더 하면 귀와 눈에 익습니다.")+'</p><div class="group"><button type="button" class="btn primary" data-dr="again">'+S("새 문제로 다시 하기")+'</button><a class="btn" href="#'+opt.back+'">'+S("목록으로")+'</a></div></section>';}
 const x=r.list[r.i],done=r.pick!=null,ok=r.pick===x.a;
 return '<section class="panel tl-card dr-card"><div class="tl-bar"><div class="bar"><i style="width:'+Math.round(100*r.i/r.list.length)+'%"></i></div><small>'+(r.i+1)+' / '+r.list.length+'</small></div>'+x.html+(x.say?'<div class="tl-listen">'+say(r.lang,x.say,"듣기")+'</div>':'')+
  '<div class="tl-q"><div class="bk-options'+(x.pic?" pics n"+x.opts.length+(done?" shown":""):"")+'">'+x.opts.map((o,j)=>'<button type="button" class="bk-opt'+(done?(j===x.a?" right":j===r.pick?" wrong":""):"")+'"'+(done?" disabled":"")+' data-dr-pick="'+j+'"><span class="bk-n">'+(j+1)+'</span>'+(x.pic?x.pic(j):"")+'<span'+(x.optAttr||"")+'>'+esc(o)+'</span></button>').join("")+'</div></div>'+
  (done?'<div class="dr-after">'+x.after+'</div><div class="group tl-next"><b class="'+(ok?"tl-good":"tl-bad")+'">'+(ok?"정답입니다.":"정답은 "+(x.a+1)+"번입니다.")+'</b><button type="button" class="btn primary" data-dr="next">'+S(r.i+1<r.list.length?"다음":"결과 보기")+ic("arrow",15)+'</button></div>'+(globalThis.PolyglotReport?.button({q:x.q,options:x.opts,answer:x.a,explain:x.plain||""},r.pick)||""):'')+'</section>';
}
const play=x=>globalThis.PolyglotVoice?.play(run?.lang,x.say);
document.addEventListener("click",e=>{
 const s=e.target.closest?.("[data-dr-say]");if(s){PolyglotVoice.play(s.dataset.drLang,s.dataset.drSay);return;}
 const p=e.target.closest?.("[data-dr-pick]"),b=e.target.closest?.("[data-dr]");if(!p&&!b||!run)return;const r=run;
 if(p){if(r.pick!=null)return;r.pick=Number(p.dataset.drPick);const x=r.list[r.i],ok=r.pick===x.a;if(ok)r.right++;x.mark?.(ok);persist();render(false);return;}
 if(b.dataset.dr==="again"){run=null;render(false);return;}
 if(b.dataset.dr==="next"){r.i++;r.pick=null;if(r.i>=r.list.length){r.opt.done?.(Math.round(100*r.right/r.list.length));persist();}render(false);const x=r.list[r.i];if(x?.say&&!x.quiet)play(x);}
});
/* Leaving the page ends the round. */
window.addEventListener("hashchange",()=>{if(run&&!location.hash.slice(1).startsWith(run.opt.at))run=null;});

/* ---------- sounds that are easy to mix up ---------- */
/* data: [{t: "r / l", n: how they differ, p: [[a, b, meaning of a, meaning of b]…]}] */
function sound(lang,no){
 const d=file("drill/sound-"+lang+".json"),name=P().kinds.sound,title=LMETA[lang].name+" "+name[0],pick=lang==="ko"&&B().glossPicker?B().glossPicker(""):"";if(!d)return pageHead(title,"")+wait;
 const x=d[Number(no)-1];
 if(!x)return pageHead(title,name[1])+pick+'<section class="panel list-panel tl-units">'+d.map((x,i)=>{const r=P().rec("sound",lang,i+1);return P().row("sound/"+lang+"/"+(i+1),r?.s>=80,i+1,lang==="ko"?T(lang,x.t):S(x.t),G(x.s),r?'<em class="tl-pct">'+r.s+'%</em>':"");}).join("")+'</section>';
 const at="sound/"+lang+"/"+no,make=()=>mix(x.p).slice(0,10).map(p=>{const a=Math.random()<.5?0:1;return {q:"들은 소리: "+p[a],say:p[a],html:'<p class="dr-ask">'+S("어느 쪽인지 듣고 고르세요.")+'</p>',opts:[p[0],p[1]],optAttr:' lang="'+ATTR[lang]+'" translate="no" data-no-furi class="dr-big"',a,plain:p[0]+" / "+p[1],
  after:'<ul class="pl-words">'+[0,1].map(i=>'<li>'+T(lang,p[i],"pl-w")+(p[4]?'<small translate="no">'+esc(p[4+i])+'</small>':'')+G(p[2+i])+say(lang,p[i])+'</li>').join("")+'</ul>'};});
 return '<div class="pl-page">'+(lang==="ko"?pageHead(x.t,"").replace("<h1",'<h1 lang="ko" translate="no"'):pageHead(x.t,""))+pick+'<section class="panel bk-sec"><div class="pl-tip dr-tip">'+ic("info",15)+G(x.n,"p")+'</div></section>'+view(at,make,{lang,at,back:"sound/"+lang,done:s=>P().keep("sound",lang,no,s)})+'</div>';
}
/* ---------- idioms and proverbs ---------- */
/* data: [{p, r, l, m, o, u, x, k, s}] phrase, reading, level, meaning, origin, situation, example, translation, similar Korean saying */
function idiom(lang,sub){
 const d=file("drill/idiom-"+lang+".json"),name=P().kinds.idiom,title=LMETA[lang].name+" "+name[0],pick=lang==="ko"&&B().glossPicker?B().glossPicker(""):"";if(!d)return pageHead(title,"")+wait;
 if(sub==="quiz"){const w=' lang="'+ATTR[lang]+'" translate="no" data-no-furi',at="idiom/"+lang+"/quiz",g=B().glossLang();
  const make=()=>mix(d).slice(0,10).map((x,i)=>{const rest=mix(d.filter(y=>y!==x)),mode=i%3,after=P().kit.side("idiom-"+lang,x.p,"")+'<b class="dr-phrase"'+w+'>'+esc(x.p)+'</b>'+(x.r?'<small translate="no">'+esc(x.r)+'</small>':'')+G(x.m,"p")+'<p'+w+'>'+esc(x.x)+'</p>'+G(x.k,"p","muted");
   if(mode===2){const [opts,a]=among(gl(x.m),rest.map(y=>gl(y.m)));return {q:x.p,html:'<p class="dr-ask">'+S("이 말의 뜻을 고르세요.")+'</p><b class="dr-phrase"'+w+'>'+esc(x.p)+'</b>',say:x.p,quiet:true,opts,a,optAttr:glAttr(x.m),after,plain:gl(x.m)};}
   const [opts,a]=among(x.p,rest.map(y=>y.p)),ask=mode?x.m:x.u;return {q:gl(ask),html:'<p class="dr-ask">'+S(mode?"이 뜻을 가진 말을 고르세요.":"이럴 때 쓰는 말을 고르세요.")+'</p>'+G(ask,"p","tl-mean"),opts,a,optAttr:w,after,plain:gl(x.m)};});
  return '<div class="pl-page">'+pageHead(name[0]+" 퀴즈","")+pick+view(at+"/"+g,make,{lang,at:"idiom/"+lang+"/quiz",back:"idiom/"+lang,done:s=>P().keep("idiom",lang,"quiz",s,P().today("idiom",lang,"quiz",s))})+'</div>';}
 const r=P().rec("idiom",lang,"quiz"),groups=B().levels(lang).filter(l=>d.some(x=>x.l===l));
 return pageHead(title,name[1])+pick+'<a class="panel tl-all" href="#idiom/'+lang+'/quiz"><span class="tool-icon">'+ic("check",20)+'</span><span class="grow"><b>'+S("퀴즈 10문제")+'</b><small>'+(r?S("최고 점수 "+r.s+"%"):S("뜻과 쓰는 상황으로 고르기"))+'</small></span>'+ic("chev",16)+'</a>'+
  groups.map(l=>'<h2 class="pl-h">'+esc(B().label(lang,l))+'</h2><div class="dr-list">'+d.filter(x=>x.l===l).map(x=>'<details class="panel dr-idiom"><summary>'+P().kit.mini("idiom-"+lang,x.p)+'<span class="grow"><b lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+esc(x.p)+'</b>'+G(x.m,"small")+'</span>'+ic("down",16)+'</summary><div>'+(x.r?'<p class="tl-pron" translate="no">'+esc(x.r)+'</p>':'')+P().kit.side("idiom-"+lang,x.p,"")+G(x.o,"p")+'<h3>'+S("이럴 때 씁니다")+'</h3>'+G(x.u,"p")+'<h3>'+S("예문")+'</h3><p class="dr-ex" lang="'+ATTR[lang]+'" translate="no">'+esc(x.x)+'</p>'+G(x.k,"p","muted")+(x.s?'<p class="pl-tip">'+S("비슷한 우리말")+' <b>'+esc(x.s)+'</b></p>':'')+'<div class="group">'+say(lang,x.p)+'<button type="button" class="btn" data-dr-say="'+attr(x.x)+'" data-dr-lang="'+lang+'">'+ic("volume",15)+S("예문 듣기")+'</button>'+bookmarkButton(x.p,x.r,gl(x.m),lang)+'</div></div></details>').join("")+'</div>').join("");
}
globalThis.PolyglotDrill={view,file,among,mix,say,gl,G,glAttr,wait,sound,idiom};
})();
