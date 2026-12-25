"use strict";
/* Textbooks: one book per exam level (JLPT, TOPIK, CEFR, HSK), built from books/<lang>/<level>/ by
   books/build.cjs into book-<lang>-<level>.js, which is loaded the first time the book is opened.
   Routes: #book/<lang> (shelf), #book/<lang>/<level> (contents), #book/<lang>/<level>/<unit>
   where <unit> is 1–50, r1–r5 (reviews) or t1–t2 (mock tests).
   Progress: state.book["<lang>/<level>/<unit>"] = {s: score, n: questions, d: "YYYY-MM-DD"}. */
(()=>{
const BOOKS={
 ja:{exam:"JLPT",levels:["N5","N4","N3","N2","N1"],attr:"ja",trans:"한국어 해석"},
 ko:{exam:"TOPIK",levels:["TOPIK1","TOPIK2","TOPIK3","TOPIK4","TOPIK5","TOPIK6"],attr:"ko",trans:"English"},
 en:{exam:"TOEIC",levels:["A1","A2","B1","B2","C1",...(globalThis.PolyglotBookIndex?.["en/C2"]?["C2"]:[])],attr:"en",trans:"한국어 해석"},
 zh:{exam:"HSK",levels:["HSK1","HSK2","HSK3","HSK4","HSK5","HSK6"],attr:"zh-CN",trans:"한국어 해석"}
};
/* English books are TOEIC books by target score; their internal level codes stay A1–C1 and C2 for 990 (shared with the CEFR courses and the level lock). */
const TOEIC={A1:"300",A2:"450",B1:"600",B2:"750",C1:"900",C2:"990"};
const label=(lang,level)=>lang==="ko"?level.replace("TOPIK","")+"급":lang==="zh"?level.replace("HSK","HSK "):lang==="en"?(TOEIC[level]||level):level;
/* The level's SVG picture (levelArt in hub.js, drawn in scenes-levels.js). */
const cover=(lang,l)=>{const a=levelArt(lang,l);return a?'<span class="bk-art" aria-hidden="true">'+a+'</span>':'';};
const index=()=>globalThis.PolyglotBookIndex||{};
const raw=(lang,level)=>(globalThis.PolyglotBooks||{})[lang+"/"+level];
/* A ko book with the chosen explanation language laid over its English fields. */
const overlaid=new Map();
function data(lang,level){
 const bk=raw(lang,level);if(!bk||lang!=="ko")return bk;
 const g=glossLang();if(g==="en")return bk;
 const gl=(globalThis.PolyglotBookGloss||{})["ko/"+level+"/"+g];
 if(!gl){if(glossReady(level,g))ensureGloss(level,g);return bk;}
 const key=level+"/"+g;if(overlaid.has(key))return overlaid.get(key);
 const out=structuredClone(bk);
 /* Written reasons (why.js) are found by the original question: options can be in the explanation language too. */
 if(globalThis.PolyglotWhy)for(const u of [...out.units,...out.reviews,...out.tests])for(const x of u.exercises||u.sections.flatMap(s=>s.exercises))x.wk=PolyglotWhy.hash(x,"ko/"+level);
 const put=(obj,path,v)=>{const ks=path.split(".");let o=obj;for(let i=0;i<ks.length-1;i++){o=o?.[ks[i]];if(o==null)return;}if(o&&typeof o[ks.at(-1)]==="string")o[ks.at(-1)]=v;};
 const apply=(obj,id)=>{const m=gl[id];if(m)for(const [p,v] of Object.entries(m))put(obj,p,v);};
 /* A Korean explanation does not translate Korean sentences: drop every translation except word meanings. */
 if(g==="ko"){const drop=(o,key)=>{if(Array.isArray(o))o.forEach(x=>drop(x,key));else if(o&&typeof o==="object")for(const [k,v] of Object.entries(o)){if(k==="k"&&typeof v==="string"&&key!=="vocab")o[k]="";else drop(v,k);}};
  const keep=(u)=>u.vocab?.map(v=>v.k);[...out.units,...out.reviews,...out.tests].forEach(x=>{const m=keep(x);drop(x,"");m&&x.vocab.forEach((v,i)=>v.k=m[i]);});}
 out.units.forEach(u=>apply(u,"u"+String(u.no).padStart(2,"0")));
 out.reviews.forEach(r=>apply(r,r.no));out.tests.forEach(t=>apply(t,t.no));
 if(gl.book?.intro)out.intro=gl.book.intro;
 overlaid.set(key,out);return out;
}
function ensureGloss(level,g){
 const id="ko/"+level+"/"+g;if(loading.has(id))return;loading.add(id);
 const s=document.createElement("script");s.src="book-ko-"+level+"-"+g+".js?v="+(index()["ko/"+level]?.units||0);
 s.onload=()=>{loading.delete(id);render(false);};s.onerror=()=>{loading.delete(id);};document.head.appendChild(s);
}
/* The explanation-language picker: on Korean textbook pages and in the settings. It is chosen once, so practice pages
   (which pass no level) do not repeat it. */
function glossPicker(level,name="해설 언어"){
 if(!level&&level!==null)return "";
 const g=glossLang(),soon=level&&!glossReady(level,g);
 return '<div class="bk-gloss"><label><span>'+name+'</span><select data-bk-gloss translate="no" data-no-i18n>'+Object.entries(GLOSS).map(([c,v])=>'<option value="'+c+'" lang="'+v.attr+'"'+(c===g?" selected":"")+'>'+v.name+'</option>').join("")+'</select></label>'+
  (soon?'<small class="bk-gloss-note">'+esc(GLOSS[g].name)+' 해설은 준비 중이라 지금은 영어로 보여 드립니다.</small>':'')+'</div>';
}
function setGloss(g){if(!GLOSS[g])return;state.settings.koGloss=g;persist();overlaid.clear();render(false);document.dispatchEvent(new CustomEvent("polyglot-gloss",{detail:g}));}
const store=()=>state.book||(state.book={});
const unitKey=(lang,level,no)=>lang+"/"+level+"/"+no;
let showTrans=true;
const transName=lang=>lang==="ko"?GLOSS[glossFor(glossLevel)].name:BOOKS[lang].trans;
/* The TOPIK book explains Korean in English: keep those parts out of the Korean-to-X translator. */
/* The ko books explain Korean in English, Japanese or Chinese (books/gloss.cjs): the learner picks one.
   Unset, it follows the interface language. A language without its file yet shows English. */
/* Korean (ko) explains in Korean for learners who read it; it is only used when picked, never because the
   interface is Korean (the default interface), and it has no sentence translations (k), only word meanings. */
const GLOSS={en:{name:"English",attr:"en"},ja:{name:"日本語",attr:"ja"},zh:{name:"中文",attr:"zh-CN"},ko:{name:"한국어",attr:"ko"}};
function glossLang(){const ui=globalThis.PolyglotI18n?.lang,g=state.settings.koGloss||(ui!=="ko"?ui:"");return GLOSS[g]?g:"en";}
const glossReady=(level,g)=>g==="en"||(index()["ko/"+level]?.gloss||[]).includes(g)||!!(globalThis.PolyglotBookGloss||{})["ko/"+level+"/"+g];
/* The language actually shown for the ko book being rendered. */
let glossLevel="";
const glossFor=level=>glossReady(level,glossLang())&&(globalThis.PolyglotBookGloss||{})["ko/"+level+"/"+glossLang()]?glossLang():"en";
const EX=lang=>lang==="ko"?' lang="'+GLOSS[glossFor(glossLevel)].attr+'"':'';
/* Units whose missed questions are being answered again: the score that was recorded stays. */
const answers=new Map(),again=new Set();

/* Load a book file once; the page renders again when it arrives. */
const loading=new Set();
function ensure(lang,level){
 if(data(lang,level)||loading.has(lang+"/"+level))return;
 loading.add(lang+"/"+level);
 const s=document.createElement("script");
 s.src="book-"+lang+"-"+level+".js?v="+(index()[lang+"/"+level]?.units||0);
 s.onload=()=>{loading.delete(lang+"/"+level);render(false);};
 s.onerror=()=>{loading.delete(lang+"/"+level);toast("교재를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");};
 document.head.appendChild(s);
}
/* Progress of one book, from the index alone (no need to load the book). */
function progress(lang,level){
 const info=index()[lang+"/"+level];if(!info)return null;
 const total=info.units+info.reviews+info.tests,pre=lang+"/"+level+"/";
 const done=Object.keys(store()).filter(k=>k.startsWith(pre)).length;
 return {done:Math.min(done,total),total,pct:total?Math.round(100*Math.min(done,total)/total):0,units:info.units};
}
function available(lang){return BOOKS[lang].levels.filter(l=>index()[lang+"/"+l]);}

/* ---------- pieces ---------- */
const T=(lang,text,cls="")=>'<span class="bk-t'+(cls?" "+cls:"")+'" lang="'+BOOKS[lang].attr+'">'+esc(text)+'</span>';
const P=p=>p?'<span class="bk-p" lang="'+(p.match(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/)?"zh-Latn":"ko-Latn")+'">'+esc(p)+'</span>':"";
const K=(lang,k)=>k?'<span class="bk-k"'+EX(lang)+(showTrans?'':' hidden')+'>'+esc(k)+'</span>':"";
const sayBtn=(lang,text,lbl="듣기")=>'<button type="button" class="round bk-say" data-bk-say="'+attr(text)+'" data-bk-lang="'+lang+'" aria-label="'+attr(lbl)+'" title="'+attr(lbl)+'">'+ic("volume",15)+'</button>';
/* rate: a slower or faster reading than the learner's own speed (tools.js). */
function sayText(lang,text,rate){PolyglotVoice.play(lang,text,{rate});}
function head(lang,level,title,sub,side=""){
 return '<nav class="bk-crumbs" aria-label="교재 위치"><a href="#book/'+lang+'">'+esc(LMETA[lang].name)+' 교재</a>'+(level?'<span>›</span><a href="#book/'+lang+'/'+level+'">'+(lang==="zh"?'':esc(BOOKS[lang].exam)+' ')+esc(label(lang,level))+'</a>':'')+'</nav>'+pageHead(title,sub,side);
}

/* ---------- shelf: every level of one language ---------- */
function shelf(lang){
 const b=BOOKS[lang],ready=available(lang);
 return head(lang,"",LMETA[lang].name+" 교재","레벨마다 50개 단원과 복습, 모의고사로 이루어진 교재입니다.")+
 '<div class="bk-shelf">'+b.levels.map(l=>{
  const p=progress(lang,l);
  const inner='<span class="bk-cover">'+cover(lang,l)+'<b>'+esc(b.exam)+'</b><strong>'+esc(label(lang,l))+'</strong></span>'+
   '<span class="bk-shelf-body">'+(p?'<small>'+p.units+'개 단원 · 복습 · 모의고사</small><span class="bar"><i style="width:'+p.pct+'%"></i></span><em>'+p.done+' / '+p.total+' 완료</em>':'<small>준비 중입니다</small>')+'</span>';
  return p?'<a class="bk-shelf-item" href="#book/'+lang+'/'+l+'">'+inner+'</a>':'<div class="bk-shelf-item soon" aria-disabled="true">'+inner+'</div>';
 }).join("")+'</div>'+(ready.length?'':'<p class="empty-small">교재를 준비하고 있습니다.</p>');
}

/* ---------- contents of one book ---------- */
const partOpen=new Map();
document.addEventListener("toggle",e=>{const id=e.target.dataset?.bkPart;if(id)partOpen.set(id,e.target.open);},true);
/* A finished book leads to the next one. */
function after(lang,level){const n=nextBook(lang);return n&&n.level!==level&&n.no?'<a class="btn primary" href="#book/'+lang+'/'+n.level+'"><span>다음 교재</span><span>'+esc(n.label)+'</span>'+ic("arrow",15)+'</a>':"";}
/* The pictures of a folded part are drawn when it is opened: sixty of them at once made the page slow on phones. */
const thumbs=new Map(),drawThumbs=part=>part?.querySelectorAll("[data-bk-thumb]").forEach(x=>{const f=thumbs.get(x.dataset.bkThumb);if(f)x.outerHTML=f();else x.remove();});
document.addEventListener("click",e=>drawThumbs(e.target.closest?.(".bk-part>summary")?.parentElement),true);
document.addEventListener("toggle",e=>{if(e.target.matches?.(".bk-part[open]"))drawThumbs(e.target);},true);
function contents(lang,level){
 const bk=data(lang,level);if(!bk){ensure(lang,level);return head(lang,level,BOOKS[lang].exam+" "+label(lang,level)+" 교재","교재를 불러오는 중입니다…");}
 const p=progress(lang,level)||{done:0,total:0,pct:0};
 const units=new Map(bk.units.map(u=>[u.no,u])),outline=bk.outline.length?bk.outline:bk.units.map(u=>({no:u.no,title:u.title,part:""}));
 const row=(href,no,title,sub,key,pic="")=>{const r=store()[key];return '<a class="bk-row'+(r?" done":"")+'" href="'+href+'"><span class="bk-no">'+(r?ic("check",16):esc(no))+'</span>'+pic+'<span class="grow"><b>'+esc(title)+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'+(r?'<em>'+r.s+' / '+r.n+'</em>':'')+ic("chev",16)+'</a>';};
 let html="",part=null,partNo=0,isOpen=false;thumbs.clear();
 /* Parts fold: the one being studied is open, the others show their progress in the title. */
 const next=outline.find(o=>units.has(o.no)&&!store()[unitKey(lang,level,o.no)]);
 const partHead=(o,i)=>{const same=[];for(let j=i;j<outline.length&&outline[j].part===o.part&&(o.part||j<i+10);j++)same.push(outline[j]);
  const d=same.filter(x=>store()[unitKey(lang,level,x.no)]).length,id=lang+"/"+level+"/"+(partNo),open=partOpen.has(id)?partOpen.get(id):same.includes(next)||(!next&&partNo===1);isOpen=open;
  return '<details class="panel bk-part" data-bk-part="'+id+'"'+(open?" open":"")+'><summary><h2>'+esc(o.part||(partNo+"부"))+'</h2><small>'+same[0].no+'~'+same[same.length-1].no+'과</small><em class="'+(d===same.length?"full":"")+'">'+(d===same.length?ic("check",14):'')+d+' / '+same.length+'</em>'+ic("down",16)+'</summary>';};
 outline.forEach((o,i)=>{
  if(o.part!==part||(i%10===0&&!o.part)){if(part!==null)html+=review(partNo)+'</details>';part=o.part;partNo++;html+=partHead(o,i);}
  const u=units.get(o.no),pic=(t,k)=>{if(typeof sceneThumb!=="function")return "";if(isOpen)return sceneThumb(t,"",k);thumbs.set(k,()=>sceneThumb(t,"",k));return '<i hidden data-bk-thumb="'+attr(k)+'"></i>';};
  html+=u?row("#book/"+lang+"/"+level+"/"+o.no,String(o.no),o.title,u.title_en&&!/[가-힣]/.test(u.title_en)?'<span'+EX(lang)+'>'+esc(u.title_en)+'</span>':u.grammar.map(g=>T(lang,g.pattern,"bk-mini")).join(" · "),unitKey(lang,level,o.no),pic(o.title+" "+(o.scene||u.dialogue?.scene||""),"book:"+lang+"/"+level+"/"+o.no))
   :'<div class="bk-row soon"><span class="bk-no">'+o.no+'</span><span class="grow"><b>'+esc(o.title)+'</b><small>준비 중</small></span></div>';
 });
 function review(n){const r=bk.reviews.find(x=>x.no==="r"+n);return r?row("#book/"+lang+"/"+level+"/r"+n,"R"+n,r.title,"문제 "+r.exercises.length+"개",unitKey(lang,level,"r"+n)):"";}
 if(part!==null)html+=review(partNo)+'</details>';
 const tests=bk.tests.length?'<section class="panel bk-part"><h2>모의고사</h2>'+bk.tests.map(t=>row("#book/"+lang+"/"+level+"/"+t.no,t.no.toUpperCase(),t.title,"제한 시간 "+t.minutes+"분 · "+t.sections.reduce((n,s)=>n+s.exercises.length,0)+"문제",unitKey(lang,level,t.no))).join("")+'</section>':"";
 return head(lang,level,bk.title||BOOKS[lang].exam+" "+label(lang,level)+" 교재",bk.intro||"",printTools(lang,level,""))+(lang==="ko"?glossPicker(level):"")+
 '<section class="bk-summary">'+cover(lang,level)+'<div><span class="micro">교재 진도</span><h2>'+p.done+' <small>/ '+p.total+' 완료</small></h2><div class="bar"><i style="width:'+p.pct+'%"></i></div>'+
 (next?'<a class="btn primary" href="#book/'+lang+'/'+level+'/'+next.no+'">'+'<span>'+(p.done?'이어서 공부하기':'처음부터 시작하기')+'</span><span>'+next.no+'과</span>'+ic("arrow",15)+'</a>':after(lang,level))+'</div></section>'+html+tests;
}

/* ---------- one unit ---------- */
/* Korean tests: questions, options and passages carry translate="no" so neither the site's translator nor the
   browser's can translate them; explanations become translatable only once every question of the set is answered. */
/* The question, with its picture when it asks about one (pic.js). */
const QT=(lang,x,html)=>globalThis.PolyglotPic?PolyglotPic.asked(lang,x,html):html(x.q);
const NT=lang=>lang==="ko"?' translate="no"':"";
/* mode: undefined = practice (graded on each click); {exam:true,no} = mock test before submitting (answers can be
   changed, nothing graded); {graded:true,no} = after submitting (right/wrong, explanations). */
function exercise(lang,key,x,i,passages,allDone,mode){
 const a=answers.get(key)||{},picked=a[i],exam=mode?.exam,graded=mode?.graded,done=graded||(!exam&&picked!=null),ok=picked===x.answer;
 const passage=x.passage!=null&&passages?.[x.passage]?'<p class="bk-ref">'+ic("book",13)+'지문 '+(x.passage+1)+'</p>':"";
 const id=mode?' id="bk-q-'+mode.no+'"':'';
 const why=done&&picked!=null&&!ok?globalThis.PolyglotWhy?.about(key.split("/").slice(0,2).join("/"),x,x.explain,picked):null;
 const verdict=picked==null?'<b>풀지 않은 문제입니다. 정답은 '+(x.answer+1)+'번입니다.</b> ':ok?'<b>정답입니다.</b> ':'<b>정답은 '+(x.answer+1)+'번입니다.</b> '+(why?.why||why?.word?'':'<span class="bk-mine">(고른 답 '+(picked+1)+'번)</span> ');
 const listen=Array.isArray(x.script)&&x.script.length?'<div class="bk-listen">'+sayBtn(lang,x.script.map(l=>l.t).join(" "),"듣기")+'<span class="micro">듣기 문제 · 버튼을 눌러 들으세요</span></div>':'';
 const script=listen&&done?'<div class="bk-script" lang="'+BOOKS[lang].attr+'"'+NT(lang)+'>'+x.script.map(l=>'<p>'+(l.s?'<b>'+esc(l.s)+'</b> ':'')+esc(l.t)+'</p>').join("")+(x.k?'<p class="bk-k" lang="ko">'+esc(x.k)+'</p>':'')+'</div>':'';
 return '<li class="bk-q'+(done?(ok?" good":" bad"):"")+(graded&&picked==null?" skipped":"")+'"'+id+' data-no-furi>'+passage+listen+''+QT(lang,x,t=>'<p class="bk-qtext" lang="'+BOOKS[lang].attr+'"'+NT(lang)+'>'+esc(t)+'</p>')+'<div class="bk-options'+(globalThis.PolyglotPic?.box(lang,x)||"")+'"'+NT(lang)+'>'+
  x.options.map((o,j)=>'<button type="button" class="bk-opt'+(done&&j===x.answer?" right":"")+(done&&j===picked&&j!==x.answer?" wrong":"")+(exam&&j===picked?" chosen":"")+'" data-bk-pick="'+i+'" data-bk-opt="'+j+'" data-bk-key="'+attr(key)+'"'+(exam?' aria-pressed="'+(j===picked)+'"':'')+(done?" disabled":"")+'><span class="bk-n">'+(j+1)+'</span>'+(globalThis.PolyglotPic?.option(lang,x,o)||"")+'<span lang="'+BOOKS[lang].attr+'">'+esc(o)+'</span></button>').join("")+
  '</div>'+script+(done?'<p class="bk-explain"'+(allDone?'':NT(lang))+'>'+verdict+'<span'+EX(lang)+'>'+esc(why?why.main:x.explain)+'</span>'+(why?PolyglotWhy.box(x.options[picked],picked,why,EX(lang)):'')+'</p>'+(globalThis.PolyglotReport?.button(x,picked)||''):'')+'</li>';
}
function quiz(lang,key,list,title,passages,boxes,mode){
 if(!mode)resume(key,list.length);
 const a=answers.get(key)||{},count=Object.keys(a).length,score=list.filter((x,i)=>a[i]===x.answer).length,rec=store()[key];
 if(mode)return '<section class="panel bk-sec bk-quiz"><div class="bk-sec-head"><h2>'+ic("pen",18)+esc(title)+'</h2><span class="bk-score">'+(mode.graded?score+' / '+list.length+'점':count+' / '+list.length+' 풀이')+'</span></div>'+(mode.exam&&mode.start===1?globalThis.PolyglotKeys?.tip()||"":"")+
  '<ol class="bk-qs">'+withPassages(list,boxes,(x,i)=>exercise(lang,key,x,i,passages,mode.graded,{...mode,no:mode.start+i}))+'</ol></section>';
 return '<section class="panel bk-sec bk-quiz" id="bk-quiz"><div class="bk-sec-head"><h2>'+ic("pen",18)+esc(title)+'</h2><span class="bk-score">'+(count===list.length?score+' / '+list.length+'점':count+' / '+list.length+' 풀이')+'</span></div>'+
 (rec&&!count?'<p class="bk-note">지난 기록: '+rec.n+'문제 중 '+rec.s+'개 정답 ('+esc(rec.d)+')</p>':'')+(count<list.length?globalThis.PolyglotKeys?.tip()||"":"")+
 '<ol class="bk-qs">'+withPassages(list,boxes,(x,i)=>exercise(lang,key,x,i,passages,count===list.length))+'</ol>'+
 (count===list.length?'<div class="bk-result"><b>'+(again.has(key)?(score===list.length?'틀린 문제를 모두 다시 맞혔습니다.':'아직 '+(list.length-score)+'문제가 남았습니다.'):list.length+'문제 중 '+score+'개를 맞혔습니다.')+'</b><span class="group">'+(score<list.length?'<button type="button" class="btn primary" data-bk-again="'+attr(key)+'" data-no="'+list.map((x,i)=>a[i]===x.answer?-1:i).filter(i=>i>=0)+'">틀린 문제만 다시 풀기</button>':'')+'<button type="button" class="btn" data-bk-reset="'+attr(key)+'">'+ic("repeat",15)+(score<list.length?'처음부터':'다시 풀기')+'</button></span></div>':'')+'</section>';
}
/* Reading passages sit right above the first question that refers to them (a passage no question uses goes first). */
function withPassages(list,boxes,row){
 if(!boxes||!boxes.length)return list.map(row).join("");
 const shown=new Set(),used=new Set(list.map(x=>x.passage).filter(v=>v!=null));
 let out=boxes.map((b,i)=>used.has(i)?"":(shown.add(i),b)).join("");
 list.forEach((x,i)=>{if(x.passage!=null&&boxes[x.passage]&&!shown.has(x.passage)){shown.add(x.passage);out+=boxes[x.passage];}out+=row(x,i);});
 return out;
}
function nav(lang,level,bk,no){
 const order=[];bk.outline.forEach((o,i)=>{order.push(String(o.no));if((i+1)%10===0)order.push("r"+((i+1)/10));});bk.tests.forEach(t=>order.push(t.no));
 const have=s=>/^\d+$/.test(s)?bk.units.some(u=>String(u.no)===s):s.startsWith("r")?bk.reviews.some(r=>r.no===s):bk.tests.some(t=>t.no===s);
 const list=order.filter(have),i=list.indexOf(String(no));
 const link=(s,txt)=>s?'<a class="btn" href="#book/'+lang+'/'+level+'/'+s+'">'+txt+'</a>':'<span></span>';
 const name=s=>s?(/^\d+$/.test(s)?s+"과":s.startsWith("r")?"복습 "+s.slice(1):"모의고사 "+s.slice(1)):"";
 return '<div class="bk-nav">'+link(list[i-1],ic("left",15)+'<span>'+name(list[i-1])+'</span>')+'<a class="btn" href="#book/'+lang+'/'+level+'">목차</a>'+link(list[i+1],'<span>'+name(list[i+1])+'</span>'+ic("arrow",15))+'</div>';
}
/* The explanation-language row under a ko book page's heading. */
const glossRow=lang=>lang==="ko"&&glossLevel?glossPicker(glossLevel):"";
/* On a phone the settings of a unit wait behind one button, so the lesson starts near the top. */
/* also a phone held sideways */
const PHONE=matchMedia("(max-width:760px),(max-height:500px)"),phone=()=>PHONE.matches;
PHONE.addEventListener?.("change",()=>{if(document.querySelector(".bk-steps")&&!document.activeElement?.matches("input,textarea,select")&&!document.querySelector("dialog[open]"))render(false);});
let viewOpen=false;
document.addEventListener("toggle",e=>{if(e.target.classList?.contains("bk-view"))viewOpen=e.target.open;},true);
/* Every word of the unit into the review notes at once. */
const saveAll=(lang,u)=>{const left=u.vocab.filter(v=>!state.cards[wordKeyOf(v.w,lang)]).length;return '<button type="button" class="btn bk-saveall" data-bk-saveall'+(left?"":" disabled")+'>'+ic(left?"bookmark":"check",15)+'<span>'+(left?"모두 담기":"모두 담음")+'</span></button>';};
function toolbar(lang,level,no){
 return '<div class="bk-tools">'+printButton(lang,level,no)+'<label class="bk-toggle"><input type="checkbox" data-bk-trans'+(showTrans?" checked":"")+'><span>해석 보기</span></label></div>';
}
function unitPage(lang,level,bk,u){
 const key=unitKey(lang,level,u.no),study=lang==="ja"?" study":"";
 const grammar=u.grammar.map((g,i)=>'<article class="bk-gram"><div class="bk-gram-head"><span class="bk-gno">'+(i+1)+'</span><div><h3>'+T(lang,g.pattern)+'</h3><p class="bk-meaning"'+EX(lang)+'>'+esc(g.meaning)+'</p></div></div><p class="bk-explain-text"'+EX(lang)+'>'+esc(g.explain)+'</p>'+
  '<ul class="bk-examples">'+g.examples.map(x=>'<li><div class="grow">'+T(lang,x.t)+P(x.p)+K(lang,x.k)+'</div>'+sayBtn(lang,x.t)+'</li>').join("")+'</ul>'+(globalThis.PolyglotAsk?.button('g:'+unitKey(lang,level,u.no)+'/'+(i+1),{q:g.pattern+' · '+g.meaning})||'')+'</article>').join("");
 const vocab='<div class="bk-vocab">'+u.vocab.map(v=>'<div class="bk-word"><div class="grow"><b lang="'+BOOKS[lang].attr+'" data-no-furi>'+esc(v.w)+'</b>'+(v.r&&v.r!==v.w?'<small lang="'+(lang==="zh"?"zh-Latn":BOOKS[lang].attr)+'">'+esc(v.r)+'</small>':'')+'<span'+EX(lang)+'>'+esc(v.k)+'</span></div>'+(globalThis.PolyglotPic?.word(lang,v.w,v.k)||"")+sayBtn(lang,v.w)+bookmarkButton(v.w,v.r||"",v.k,lang)+'</div>').join("")+'</div>';
 const d=u.dialogue,all=d.lines.map(l=>l.s+"\t"+l.t).join("\n");/* speaker, tab, line: voice.js gives each speaker a voice */
 const dialogue='<p class="bk-scene"'+EX(lang)+'>'+ic("info",14)+esc(d.scene)+'</p>'+(globalThis.PolyglotTap?.tip()||"")+'<ol class="bk-lines">'+d.lines.map(l=>'<li><span class="bk-speaker" lang="'+BOOKS[lang].attr+'">'+esc(l.s)+'</span><div class="grow">'+T(lang,l.t)+P(l.p)+K(lang,l.k)+'</div>'+sayBtn(lang,l.t)+'</li>').join("")+'</ol><div class="group bk-wtest">'+[["speaking","mic","따라 말하기"],["dictation","pen","받아쓰기"]].map(([k,i,t])=>'<a class="btn" href="#'+k+'/'+lang+'/'+level+'/'+u.no+'">'+ic(i,15)+'<span>'+t+'</span></a>').join("")+'</div>';
 const r=u.reading,tip=globalThis.PolyglotTap?.tip()||"";
 const reading=tip+'<h3 class="bk-rtitle">'+T(lang,r.title)+'</h3><div class="bk-passage">'+r.text.split(/\n+/).map(p=>'<p lang="'+BOOKS[lang].attr+'">'+esc(p)+'</p>').join("")+'</div>'+(r.p?'<p class="bk-p-block">'+P(r.p)+'</p>':'')+
  (r.k?'<details class="bk-trans"><summary>'+esc(transName(lang))+' 보기</summary>'+r.k.split(/\n+/).map(p=>'<p'+EX(lang)+'>'+esc(p)+'</p>').join("")+'</details>':'');
 const at=stepOf(key,globalThis.PolyglotLecture?.get(lang,level,u.no)?"lecture":"grammar"),cur=id=>id===at?" at":"";
 const sec=(id,icon,title,body,extra="")=>'<section class="panel bk-sec'+cur(id)+'" id="bk-'+id+'"><div class="bk-sec-head"><h2>'+ic(icon,18)+esc(title)+'</h2>'+extra+'</div>'+body+'</section>';
 /* A unit with a lecture video (lecture.js) shows it where the scene picture would be. */
 const lecture=globalThis.PolyglotLecture?PolyglotLecture.panel(lang,level,u.no):"";
 return head(lang,level,u.no+"과 · "+u.title+(u.title_en&&!phone()?" ("+u.title_en+")":""),u.goal,phone()?'<details class="bk-view"'+(viewOpen?" open":"")+'><summary aria-label="보기 설정" title="보기 설정">'+ic("settings",18)+'</summary>'+toolbar(lang,level,String(u.no))+glossRow(lang)+'</details>':toolbar(lang,level,String(u.no)))+(phone()?"":glossRow(lang))+
 '<div class="bk-steps" data-bk-unit="'+attr(key)+'" data-bk-next="'+attr(nextHref(lang,level,bk,u.no))+'"><nav class="bk-jump" aria-label="단원 안 이동">'+(lecture?["lecture"]:[]).concat(STEPS).map(id=>'<a href="#book/'+lang+'/'+level+'/'+u.no+'" data-bk-jump="bk-'+id+'"'+(id===at?' class="on" aria-current="step"':'')+'>'+STEP_NAME[id]+'</a>').join("")+'</nav>'+
 lecture.replace('class="panel bk-sec bk-lec"','class="panel bk-sec bk-lec'+cur("lecture")+'"')+
 '<div class="bk-unit'+study+'">'+sec("grammar","target","핵심 문법",grammar)+sec("vocab","list","단어 "+u.vocab.length+"개",vocab+'<div class="group bk-wtest"><a class="btn" href="#words/'+lang+'/'+level+'/'+u.no+'">'+ic("check",15)+'<span>이 단어로 시험 보기</span></a></div>',saveAll(lang,u))+
 sec("dialogue","chat","대화",dialogue,sayBtn(lang,all,"대화 전체 듣기"))+sec("reading","book","읽기",reading,sayBtn(lang,r.text,"지문 듣기"))+'</div>'+
 quiz(lang,key,u.exercises,"연습 문제").replace('class="panel bk-sec bk-quiz"','class="panel bk-sec bk-quiz'+cur("quiz")+'"')+'</div><div class="study-foot">'+stepFoot(at,!!lecture,nextHref(lang,level,bk,u.no))+'</div>';
}
/* A unit is studied one step at a time. Changing the step only shows another section, without drawing the page
   again, so a lecture keeps playing (in its small window) while the learner reads on. */
const STEPS=["grammar","vocab","dialogue","reading","quiz"],STEP_NAME={lecture:"강의",grammar:"문법",vocab:"단어",dialogue:"대화",reading:"읽기",quiz:"문제"};
let unitStep={key:"",at:""};
/* The step a unit was left at comes back, also on another day or device; a finished unit opens from its beginning. */
function stepOf(key,first){
 if(unitStep.key!==key){const [lang,l,no]=key.split("/"),v=state.bookLast?.[lang],s=v?.l===l&&v.no===no&&!store()[key]?v.s:"";unitStep={key,at:s&&(STEPS.includes(s)||s===first)?s:first};}
 return unitStep.at;
}
function keepStep(id){const [lang,l,no]=unitStep.key.split("/"),v=state.bookLast?.[lang];if(v?.l===l&&v.no===no&&v.s!==id){v.s=id;persist();}}
function nextHref(lang,level,bk,no){const list=bk.outline.flatMap((o,i)=>(i+1)%10===0?[String(o.no),"r"+(i+1)/10]:[String(o.no)]).filter(s=>s[0]==="r"?bk.reviews.some(r=>r.no===s):bk.units.some(u=>String(u.no)===s)),n=list[list.indexOf(String(no))+1];return "book/"+lang+"/"+level+(n?"/"+n:"");}
function stepFoot(at,lecture,next){
 const all=(lecture?["lecture"]:[]).concat(STEPS),i=all.indexOf(at),last=i===all.length-1,no=next.split("/")[3];
 return (i?'<button type="button" class="btn" data-bk-jump="bk-'+all[i-1]+'">'+ic("left",16)+'<span>'+STEP_NAME[all[i-1]]+'</span></button>':'<span></span>')+'<span class="study-count">'+(i+1)+' / '+all.length+'</span>'+
 /* The next unit stands out once the questions of this one are done. */
 (last?'<a class="btn'+(store()[unitStep.key]?' primary':'')+'" href="#'+attr(next)+'"><span>'+(no?(no[0]==="r"?"복습 "+no.slice(1):no+"과"):"목차")+'</span>'+ic("arrow",16)+'</a>':'<button type="button" class="btn primary" data-bk-jump="bk-'+all[i+1]+'"><span>'+STEP_NAME[all[i+1]]+'</span>'+ic("arrow",16)+'</button>');
}
/* Shows one step of the open unit; false when the page has no such step. */
function step(id){
 const root=document.querySelector(".bk-steps"),to=root&&document.getElementById("bk-"+id);if(!to?.classList.contains("bk-sec"))return false;
 unitStep.at=id;keepStep(id);root.querySelectorAll(".bk-sec").forEach(x=>{x.classList.toggle("at",x===to);x.classList.toggle("moved",x===to);});
 root.querySelectorAll(".bk-jump a").forEach(a=>{const on=a.dataset.bkJump==="bk-"+id;a.classList.toggle("on",on);if(on){a.setAttribute("aria-current","step");a.parentElement.scrollLeft=a.offsetLeft-60;}else a.removeAttribute("aria-current");});
 const foot=document.querySelector(".study-foot");if(foot)foot.innerHTML=stepFoot(id,!!document.getElementById("bk-lecture"),root.dataset.bkNext);
 window.scrollTo(0,0);return true;
}
function reviewPage(lang,level,bk,r){
 const key=unitKey(lang,level,r.no);
 return head(lang,level,r.title,r.covers?r.covers[0]+"과부터 "+r.covers[1]+"과까지 배운 문법을 정리하고 문제로 확인합니다.":"",printTools(lang,level,r.no))+glossRow(lang)+
 '<section class="panel bk-sec"><div class="bk-sec-head"><h2>'+ic("list",18)+'문법 정리</h2></div><table class="bk-table"><tbody>'+r.summary.map(s=>'<tr><th>'+T(lang,s.pattern)+'</th><td'+EX(lang)+'>'+esc(s.meaning)+'</td></tr>').join("")+'</tbody></table></section>'+
 quiz(lang,key,r.exercises,"복습 문제")+nav(lang,level,bk,r.no);
}
/* Mock-test timer: starts by itself when the test opens, like the level test, and keeps running while the
   learner moves around the site. It lives with the answers (in memory), so a reload or "처음부터 다시" starts both over.
   When every question is answered it stops and shows the time taken. */
const timers=new Map(),submitted=new Set();
/* A mock test in progress is kept on this device, so closing the page or reloading loses nothing. The time away does not
   count: {key: {u: seconds used, a: answers of each section, d: when}}; forgotten after a week. */
const runsKey=()=>"polyglot-runs:"+viewer.id,runs=()=>{try{return JSON.parse(localStorage.getItem(runsKey()))||{};}catch{return {};}};
const putRuns=r=>{try{Object.keys(r).length?localStorage.setItem(runsKey(),JSON.stringify(r)):localStorage.removeItem(runsKey());}catch{}};
function keepRun(key){
 const T=timers.get(key),a=[];if(!T||T.end||submitted.has(key))return;for(let i=0;answers.has(key+"#"+i)||i<(T.n||0);i++)a.push(answers.get(key+"#"+i)||{});
 if(!a.some(x=>Object.keys(x).length))return;const r=runs();r[key]={u:Math.round((Date.now()-T.start)/1000),a,d:Date.now()};putRuns(r);
}
/* The practice questions of a unit or review, half answered: kept in the same way, without a clock. */
const keepUnit=(key,n)=>{const a=answers.get(key)||{},r=runs();if(Object.keys(a).length>=n)delete r[key];else r[key]={a:[a],d:Date.now()};putRuns(r);};
const resume=(key,n)=>{const r=!answers.has(key)&&runs()[key];if(r&&!r.u&&Date.now()-r.d<7*864e5&&Object.keys(r.a[0]).every(i=>i<n))answers.set(key,r.a[0]);};
const dropRun=key=>{const r=runs();if(r[key]){delete r[key];putRuns(r);}};
addEventListener("pagehide",()=>{if(typeof viewer!=="undefined"&&viewer)timers.forEach((_,k)=>keepRun(k));});
const clock=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
/* Ends the exam: grades every section at once (unanswered questions count as wrong) and records the score. */
function submitTest(key,auto){if(document.querySelector("dialog[open] .sb"))closeDialog();
 if(submitted.has(key))return;submitted.add(key);dropRun(key);
 const T=timers.get(key);if(T&&!T.end)T.end=Date.now();
 record(key+"#0",true);missedTest(key);render(false);window.scrollTo(0,0);
 toast(auto?"시간이 끝나 자동으로 제출했습니다.":"제출했습니다. 틀린 문제와 해설을 확인하세요.");
}
function timerText(key,el,noAuto){
 const T=timers.get(key);if(!T)return "";
 const min=Number(el.dataset.bkMin),used=Math.round(((T.end||Date.now())-T.start)/1000),left=Math.max(0,min*60-used);
 if(submitted.has(key))return '<b>제출 완료</b> · 걸린 시간 '+clock(Math.min(used,min*60));
 if(!left){if(!noAuto)setTimeout(()=>submitTest(key,true));return '<b class="bk-time-up">시간이 끝났습니다</b>';}
 return '남은 시간 <b>'+clock(left)+'</b>';
}
function timerBox(key,t){
 if(!timers.has(key))timers.set(key,{start:Date.now()});timers.get(key).n=t.sections.length;
 const done=submitted.has(key),total=t.sections.reduce((n,s)=>n+s.exercises.length,0),answered=t.sections.reduce((n,s,i)=>n+Object.keys(answers.get(key+"#"+i)||{}).length,0);
 return '<div class="bk-timer" data-bk-tkey="'+attr(key)+'" data-bk-min="'+t.minutes+'">'+ic("clock",15)+'<span class="bk-time" aria-live="off">'+timerText(key,{dataset:{bkMin:t.minutes}},true)+'</span>'+
  (done?'':'<button type="button" class="bk-answered" data-exam-nos aria-label="문제 번호판" title="문제 번호판">'+ic("grid",15)+'<span>'+answered+' / '+total+'</span></button><button type="button" class="btn primary" data-bk-submit="'+attr(key)+'" data-bk-left="'+(total-answered)+'">제출하기</button>')+
  '<button type="button" class="btn" data-bk-restart="'+attr(key)+'" data-bk-nsec="'+t.sections.length+'">'+ic("repeat",15)+'처음부터 다시</button></div>';
}
setInterval(()=>{document.querySelectorAll("[data-bk-tkey]").forEach(el=>{const out=el.querySelector(".bk-time"),h=timerText(el.dataset.bkTkey,el);if(h&&out.innerHTML!==h)out.innerHTML=h;});},1000);
/* After submitting: total and section scores, and every wrong or skipped question as a link to its explanation. */
function testSummary(key,t){
 let n=0,s=0;const wrong=[],skipped=[],secs=[];
 t.sections.forEach((sec,si)=>{const a=answers.get(key+"#"+si)||{};let ss=0;sec.exercises.forEach((x,i)=>{n++;if(a[i]===x.answer){s++;ss++;}else (a[i]==null?skipped:wrong).push(n);});secs.push([sec.name,ss,sec.exercises.length]);});
 const links=list=>list.map(q=>'<a href="#bk-q-'+q+'" data-bk-jump="bk-q-'+q+'">'+q+'</a>').join("");
 return '<section class="panel bk-sec bk-summary"><div class="bk-sec-head"><h2>'+ic("check",18)+'채점 결과</h2></div><div class="lt-verd"><strong>'+s+'<small> / '+n+'</small></strong></div>'+
  '<div class="bk-sum-secs">'+secs.map(([nm,a,b])=>'<div><span>'+esc(nm)+'</span><b>'+a+' / '+b+'</b></div>').join("")+'</div>'+
  (wrong.length?'<p class="bk-sum-row"><span class="bk-sum-label bad">틀린 문제 '+wrong.length+'</span><span class="bk-sum-links">'+links(wrong)+'</span></p>':'')+
  (skipped.length?'<p class="bk-sum-row"><span class="bk-sum-label skp">풀지 않은 문제 '+skipped.length+'</span><span class="bk-sum-links">'+links(skipped)+'</span></p>':'')+
  (!wrong.length&&!skipped.length?'<p class="bk-sum-row"><b>모두 맞혔습니다.</b></p>':'<p class="bk-note">번호를 누르면 그 문제의 해설로 이동합니다.</p>')+(globalThis.PolyglotBank?.weak(...key.split("/").slice(0,2),t.sections,(si,i)=>answers.get(key+"#"+si)?.[i],raw(...key.split("/").slice(0,2))?.tests.find(x=>x.no===t.no)?.sections)||"")+
  (Object.keys(state.cards).some(k=>k.startsWith("q:book/"+key+"#"))?'<div class="lt-actions"><button type="button" class="btn primary" data-test-review="book/'+attr(key)+'">틀린 문제 복습하기</button></div>':'')+'</section>';
}
/* A test finished earlier opens with its result; "처음부터 다시" starts it anew. */
function restore(key,t){
 const run=!timers.has(key)&&!submitted.has(key)&&runs()[key];
 if(run&&run.a.length===t.sections.length&&Date.now()-run.d<7*864e5){run.a.forEach((a,i)=>answers.set(key+"#"+i,a));timers.set(key,{start:Date.now()-run.u*1000});setTimeout(()=>toast("풀던 시험을 이어서 봅니다."));return;}
 const r=store()[key];if(timers.has(key)||submitted.has(key)||!r?.a||r.a.length!==t.sections.length||t.sections.some((s,i)=>s.exercises.length!==r.a[i].length))return;
 r.a.forEach((l,si)=>{const a={};l.forEach((v,i)=>{if(v>=0)a[i]=v;});answers.set(key+"#"+si,a);});
 const now=Date.now();timers.set(key,{start:now-(r.u||0)*1000,end:now});submitted.add(key);
}
function testPage(lang,level,bk,t){
 const key=unitKey(lang,level,t.no);restore(key,t);const graded=submitted.has(key);
 /* Opening the page starts nothing: the clock runs from "시험 시작". */
 if(!graded&&!timers.has(key))return head(lang,level,t.title,"제한 시간 "+t.minutes+"분 · "+t.sections.reduce((n,s)=>n+s.exercises.length,0)+"문제",printTools(lang,level,t.no))+'<section class="panel lt-panel"><ul class="lt-list"><li>시작하면 타이머가 돌아가고, 시간이 끝나면 자동으로 제출됩니다.</li><li>중간에 닫아도 답과 남은 시간이 그대로 남아 이어서 풀 수 있습니다.</li><li>제출하면 채점하고 해설을 보여 드립니다.</li></ul>'+(t.sections.some(s=>s.exercises.some(x=>x.script?.length))?PolyglotVoice.note(lang):'')+'<button type="button" class="btn primary" data-bk-begin="'+attr(key)+'"><span>시험 시작</span>'+ic("arrow",15)+'</button></section>'+nav(lang,level,bk,t.no);
 let offset=0;
 /* The pronunciation and translation of the texts come with the result, as in a real test. */
 const sections=t.sections.map((s,si)=>{
  const secKey=key+"#"+si;
  const boxes=(s.passages||[]).map((p,i)=>'<article class="bk-passage-box"'+NT(lang)+'><span class="micro">지문 '+(i+1)+'</span><div class="bk-passage">'+p.text.split(/\n+/).map(x=>'<p lang="'+BOOKS[lang].attr+'">'+esc(x)+'</p>').join("")+'</div>'+(p.p&&graded?'<p class="bk-p-block">'+P(p.p)+'</p>':'')+(p.k&&graded?'<details class="bk-trans"'+(lang==="ko"?' translate="yes"':'')+'><summary>'+esc(transName(lang))+' 보기</summary><p'+EX(lang)+'>'+esc(p.k)+'</p></details>':'')+'</article>');
  const sub=quiz(lang,secKey,s.exercises,(si+1)+". "+s.name,s.passages,boxes,graded?{graded:true,start:offset+1}:{exam:true,start:offset+1}).replace('<ol class="bk-qs">','<ol class="bk-qs" start="'+(offset+1)+'">');
  offset+=s.exercises.length;return sub;
 }).join("");
 const total=offset;
 return head(lang,level,t.title,graded?"번호를 누르면 그 문제의 해설로 이동합니다.":"다 풀고 제출하면 채점과 해설이 나옵니다. 시간이 끝나면 자동으로 제출됩니다.",printTools(lang,level,t.no))+glossRow(lang)+
 timerBox(key,t)+(graded?testSummary(key,t):'')+sections+
 (graded?'':'<div class="bk-submit-end"><button type="button" class="btn primary" data-bk-submit="'+attr(key)+'">제출하고 채점하기</button></div>')+nav(lang,level,bk,t.no);
}

/* ---------- entry ---------- */
/* The book last opened in each language, so the language home can offer it first. */
function remember(lang,level,unit){
 /* A unit of a closed level, given as homework, does not become the learner's textbook. */
 if(viewer?.role==="member"&&globalThis.PolyglotLock&&BOOKS[lang].levels.indexOf(level)>PolyglotLock.open(lang))return;
 const m=state.bookLast||(state.bookLast={}),v=m[lang];
 if(v&&v.l===level&&v.no===String(unit))return;
 m[lang]={l:level,no:String(unit)};persist();
}
function page(lang,level,unit){
 if(!BOOKS[lang])return home();
 glossLevel=lang==="ko"?level||"":"";
 if(!level)return shelf(lang);
 if(!BOOKS[lang].levels.includes(level))return shelf(lang);
 if(unit==null||unit==="")return contents(lang,level);
 remember(lang,level,unit);
 const bk=data(lang,level);if(!bk){ensure(lang,level);return head(lang,level,"교재를 불러오는 중입니다…","");}
 if(/^\d+$/.test(unit)){const u=bk.units.find(x=>x.no===Number(unit));if(u)return unitPage(lang,level,bk,u);}
 if(/^r\d$/.test(unit)){const r=bk.reviews.find(x=>x.no===unit);if(r)return reviewPage(lang,level,bk,r);}
 if(/^t\d$/.test(unit)){const t=bk.tests.find(x=>x.no===unit);if(t)return testPage(lang,level,bk,t);}
 return contents(lang,level);
}

/* ---------- actions ---------- */
/* Missed questions become review cards (wrong.js): one by one in units and reviews, all at once after a mock test. */
function missed(base,i,j){
 const [lang,level,no]=base.split("/"),bk=data(lang,level),u=/^\d+$/.test(no)?bk?.units.find(x=>x.no===Number(no)):bk?.reviews.find(x=>x.no===no),x=u?.exercises[i],r=/^\d+$/.test(no)?raw(lang,level)?.units.find(x=>x.no===Number(no)):raw(lang,level)?.reviews.find(x=>x.no===no);
 if(x){globalThis.PolyglotBank?.note(lang,level,r?.exercises[i]||x,"",j===x.answer);persist();}
 if(x&&j!==x.answer)globalThis.PolyglotWrong?.add(lang,"book/"+base,i+1,x,x.type==="reading"?u.reading?.text:"",j);
}
function missedTest(key){
 const [lang,level,no]=key.split("/"),t=data(lang,level)?.tests.find(x=>x.no===no);if(!t)return;let n=0;const list=[],r=raw(lang,level)?.tests.find(x=>x.no===no);
 t.sections.forEach((s,si)=>{const a=answers.get(key+"#"+si)||{};s.exercises.forEach((x,i)=>{n++;if(a[i]!=null)globalThis.PolyglotBank?.note(lang,level,r?.sections[si]?.exercises[i]||x,s.name,a[i]===x.answer);if(a[i]!=null&&a[i]!==x.answer)list.push([n,x,s.passages?.[x.passage]?.text,a[i]]);});});
 globalThis.PolyglotWrong?.addTest(lang,"book/"+key,list);
}
function record(key,force){
 /* A mock test is recorded when every section is answered. */
 const [base]=key.split("#");const parts=base.split("/");const [lang,level,no]=parts;const bk=data(lang,level);if(!bk)return;
 let lists;
 if(/^t\d$/.test(no)){const t=bk.tests.find(x=>x.no===no);lists=t.sections.map((s,i)=>[base+"#"+i,s.exercises]);}
 else{const u=/^\d+$/.test(no)?bk.units.find(x=>x.no===Number(no)):bk.reviews.find(x=>x.no===no);lists=[[base,u.exercises]];}
 let s=0,n=0;
 if(/^t\d$/.test(no)&&!force)return;
 for(const [k,list] of lists){const a=answers.get(k)||{};if(!force&&Object.keys(a).length<list.length)return;list.forEach((x,i)=>{n++;if(a[i]===x.answer)s++;});}
 const rec={s,n,d:todayKey()};
 /* A mock test keeps the chosen answers (-1: blank), the seconds it took and the scores before, so its result can be opened again. */
 if(/^t\d$/.test(no)){const old=store()[base],T=timers.get(base);rec.a=lists.map(([k,list])=>{const a=answers.get(k)||{};return list.map((x,i)=>a[i]??-1);});rec.u=T?Math.round(((T.end||Date.now())-T.start)/1000):0;
  if(old)rec.h=[...(old.h||[]),{s:old.s,n:old.n,d:old.d}].slice(-5);}
 store()[base]=rec;activity();persist();
}
document.addEventListener("click",e=>{
 const pick=e.target.closest("[data-bk-pick]");
 if(pick){
  const key=pick.dataset.bkKey,i=Number(pick.dataset.bkPick),j=Number(pick.dataset.bkOpt);
  const base=key.split("#")[0],exam=/\/t\d$/.test(base);if(exam&&submitted.has(base))return;
  const a=answers.get(key)||{};if(a[i]!=null&&!exam)return;a[i]=j;answers.set(key,a);
  if(again.has(key)){if(!document.querySelector(".bk-q .bk-opt:not(:disabled):not([data-bk-pick=\""+i+"\"])"))activity();const y=window.scrollY;render(false);window.scrollTo(0,y);return;}
  if(exam)keepRun(base);else keepUnit(key,pick.closest(".bk-qs").querySelectorAll(".bk-q").length);record(key);
  if(!exam)missed(base,i,j);
  const y=window.scrollY;render(false);window.scrollTo(0,y);return;
 }
 const reset=e.target.closest("[data-bk-reset]");
 const begin=e.target.closest("[data-bk-begin]");
 if(begin){timers.set(begin.dataset.bkBegin,{start:Date.now()});render(true);return;}
 const re=e.target.closest("[data-bk-again]");
 if(re){const k=re.dataset.bkAgain,a=answers.get(k)||{},l=re.dataset.no.split(",");l.forEach(i=>delete a[i]);again.add(k);render(false);document.querySelectorAll("#bk-quiz .bk-q")[l[0]]?.scrollIntoView({block:"center"});return;}
 if(reset){again.delete(reset.dataset.bkReset);answers.delete(reset.dataset.bkReset);dropRun(reset.dataset.bkReset);const y=window.scrollY;render(false);window.scrollTo(0,y);return;}
 const say=e.target.closest("[data-bk-say]");
 if(say){PolyglotVoice.follow(say,say.closest(".bk-sec-head")?.parentElement,say.dataset.bkLang,say.dataset.bkSay);return;}
 const all=e.target.closest("[data-bk-saveall]");
 if(all){const k=document.querySelector("[data-bk-unit]").dataset.bkUnit.split("/"),u=data(k[0],k[1])?.units.find(u=>String(u.no)===k[2]);if(!u)return;let n=0;
  for(const v of u.vocab){const c=wordKeyOf(v.w,k[0]);if(state.cards[c])continue;state.cards[c]={type:"word",front:v.w,reading:v.r||"",back:v.k,stage:0,due:todayKey(dayShift(Math.floor(n/10))),...(k[0]!=="ja"?{lang:k[0]}:{})};n++;}
  persist();render(false);toast("단어 "+n+"개를 복습 노트에 담았습니다.");return;}
 const jump=e.target.closest("[data-bk-jump]");
 if(jump){e.preventDefault();if(step(jump.dataset.bkJump.slice(3)))return;document.getElementById(jump.dataset.bkJump)?.scrollIntoView({behavior:"smooth",block:"start"});return;}
 const sub=e.target.closest("[data-bk-submit]");
 if(sub){const k=sub.dataset.bkSubmit;askSubmit(()=>submitTest(k));return;}
const restart=e.target.closest("[data-bk-restart]");
 if(restart){const k=restart.dataset.bkRestart;submitted.delete(k);dropRun(k);for(let i=0;i<Number(restart.dataset.bkNsec);i++)answers.delete(k+"#"+i);timers.set(k,{start:Date.now()});render(false);window.scrollTo(0,0);return;}
});
document.addEventListener("change",e=>{
 if(e.target.matches("[data-bk-trans]")){showTrans=e.target.checked;document.querySelectorAll(".bk-k").forEach(k=>k.hidden=!showTrans);}
});
/* ---------- printing (handouts for tutoring) ----------
   A print button on every unit, review and test page, and on the contents page for a range of units.
   The dialog (print.js) picks the version: for students (no answers), for teachers (answers and explanations)
   or for students with the answer key on its own last page, the last two for the teacher's account only;
   and whether translations are printed. print.js prints the HTML built here; print CSS in book.css lays it out. */
const CIRCLED="①②③④⑤";
const scriptLine=x=>x.script.map(l=>(l.s?esc(l.s)+": ":"")+esc(l.t)).join(" / ");
function printQs(lang,list,opts,start,passages){
 return '<ol class="pr-qs" start="'+start+'">'+list.map(x=>{
  const [first,...rest]=String(x.q).split("\n");
  return '<li class="pr-q">'+(x.passage!=null&&passages?.[x.passage]?'<span class="pr-ref">지문 '+(x.passage+1)+'</span> ':'')+(Array.isArray(x.script)&&x.script.length?opts.read?'<b>[듣기]</b> ':'<div class="pr-prompt" lang="'+BOOKS[lang].attr+'"><b>[듣기 대본]</b> '+scriptLine(x)+'</div>':'')+'<span'+EX(lang)+'>'+esc(first)+'</span>'+(rest.length?'<div class="pr-prompt" lang="'+BOOKS[lang].attr+'">'+rest.map(esc).join("<br>")+'</div>':'')+
   '<ol class="pr-opts">'+x.options.map((o,j)=>'<li class="'+(opts.kind==="teacher"&&j===x.answer?"right":"")+'"><span class="pr-n">'+CIRCLED[j]+'</span><span lang="'+BOOKS[lang].attr+'">'+esc(o)+'</span></li>').join("")+'</ol>'+
   (opts.kind==="teacher"?'<p class="pr-ans"><b>정답 '+CIRCLED[x.answer]+'</b> <span'+EX(lang)+'>'+esc(x.explain||"")+'</span></p>':'')+'</li>';}).join("")+'</ol>';
}
/* lang: with the scripts of the listening questions, which the learners' sheets of a test leave out. */
function printKey(groups,lang){
 return '<section class="pr-keypage"><h2>정답</h2>'+groups.map(([title,list,start])=>'<div class="pr-keygroup"><h3>'+esc(title)+'</h3><ol class="pr-keylist" start="'+start+'">'+list.map(x=>'<li>'+CIRCLED[x.answer]+'</li>').join("")+'</ol></div>').join("")+
  (lang&&groups.some(g=>g[1].some(x=>x.script?.length))?'<h2>듣기 대본</h2><div class="pr-keygroup" lang="'+BOOKS[lang].attr+'">'+groups.map(([,list,start])=>list.map((x,i)=>x.script?.length?'<p><b>'+(start+i)+'.</b> '+scriptLine(x)+'</p>':'').join("")).join("")+'</div>':'')+'</section>';
}
const prTrans=(lang,k,opts,cls="pr-k")=>opts.trans&&k?'<div class="'+cls+'"'+EX(lang)+'>'+esc(k).replace(/\n+/g,"<br>")+'</div>':"";
const prP=p=>p?'<div class="pr-p">'+esc(p)+'</div>':"";
function printHeader(lang,level,title,sub,opts){
 return '<header class="pr-head"><div><span class="pr-book">'+'<span>'+esc(BOOKS[lang].exam+" "+label(lang,level))+' 교재</span>'+(opts.kind==="teacher"?' · <span>교사용</span>':'')+'</span><h1>'+esc(title)+'</h1>'+(sub?'<p'+EX(lang)+'>'+esc(sub)+'</p>':'')+'</div>'+
  (opts.kind==="teacher"?'':'<div class="pr-name"><span>이름</span><i></i><span>날짜</span><i></i></div>')+'</header>';
}
function printUnit(lang,level,u,opts){
 const A=BOOKS[lang].attr;
 const g=u.grammar.map((x,i)=>'<div class="pr-gram"><h3><span>'+(i+1)+'</span><b lang="'+A+'">'+esc(x.pattern)+'</b> <em'+EX(lang)+'>'+esc(x.meaning)+'</em></h3><p'+EX(lang)+'>'+esc(x.explain)+'</p><ul>'+x.examples.map(e=>'<li><span lang="'+A+'">'+esc(e.t)+'</span>'+prP(e.p)+prTrans(lang,e.k,opts)+'</li>').join("")+'</ul></div>').join("");
 const v='<table class="pr-vocab"><tbody>'+Array.from({length:Math.ceil(u.vocab.length/2)},(_,i)=>[u.vocab[i*2],u.vocab[i*2+1]]).map(pair=>'<tr>'+pair.map(w=>w?'<th lang="'+A+'">'+esc(w.w)+(w.r?'<small>'+esc(w.r)+'</small>':'')+'</th><td'+EX(lang)+'>'+esc(w.k)+'</td>':'<th></th><td></td>').join("")+'</tr>').join("")+'</tbody></table>';
 const d=u.dialogue;
 const dl='<p class="pr-scene"'+EX(lang)+'>'+esc(d.scene)+'</p><table class="pr-lines"><tbody>'+d.lines.map(l=>'<tr><th lang="'+A+'">'+esc(l.s)+'</th><td><span lang="'+A+'">'+esc(l.t)+'</span>'+prP(l.p)+prTrans(lang,l.k,opts)+'</td></tr>').join("")+'</tbody></table>';
 const r=u.reading;
 const rd='<h3 class="pr-rtitle" lang="'+A+'">'+esc(r.title)+'</h3><div class="pr-passage">'+r.text.split(/\n+/).map(p=>'<p lang="'+A+'">'+esc(p)+'</p>').join("")+'</div>'+prP(r.p)+prTrans(lang,r.k,opts,"pr-k pr-ktext");
 const sec=(t,b)=>'<section class="pr-sec"><h2>'+t+'</h2>'+b+'</section>';
 return '<article class="pr-doc">'+printHeader(lang,level,u.no+"과 · "+u.title+(u.title_en?" ("+u.title_en+")":""),u.goal,opts)+
  sec("핵심 문법",g)+sec("단어",v)+sec("대화",dl)+sec("읽기",rd)+sec("연습 문제",printQs(lang,u.exercises,opts,1))+
  (opts.kind==="key"?printKey([[u.no+"과 연습 문제",u.exercises,1]]):"")+'</article>';
}
function printReview(lang,level,r,opts){
 const A=BOOKS[lang].attr;
 return '<article class="pr-doc">'+printHeader(lang,level,r.title,r.covers?r.covers[0]+"과부터 "+r.covers[1]+"과까지 복습":"",opts)+
  '<section class="pr-sec"><h2>문법 정리</h2><table class="pr-vocab pr-sum"><tbody>'+r.summary.map(s=>'<tr><th lang="'+A+'">'+esc(s.pattern)+'</th><td'+EX(lang)+'>'+esc(s.meaning)+'</td></tr>').join("")+'</tbody></table></section>'+
  '<section class="pr-sec"><h2>복습 문제</h2>'+printQs(lang,r.exercises,opts,1)+'</section>'+(opts.kind==="key"?printKey([[r.title,r.exercises,1]]):"")+'</article>';
}
function printTest(lang,level,t,opts){
 /* A test for learners: no translation or pronunciation beside the texts, and a teacher's class hears the scripts read aloud. */
 const teach=opts.kind==="teacher";opts={...opts,trans:opts.trans&&teach,read:opts.teacher&&!teach};
 const A=BOOKS[lang].attr;let n=1;const groups=[];
 const secs=t.sections.map((s,si)=>{const start=n;n+=s.exercises.length;groups.push([(si+1)+". "+s.name,s.exercises,start]);
  const ps=(s.passages||[]).map((p,i)=>'<div class="pr-passage pr-box"><span class="pr-ref">지문 '+(i+1)+'</span>'+p.text.split(/\n+/).map(x=>'<p lang="'+A+'">'+esc(x)+'</p>').join("")+(teach?prP(p.p):"")+prTrans(lang,p.k,opts,"pr-k pr-ktext")+'</div>');
  /* Each passage is printed right above the first question that uses it; the questions in between keep their numbers. */
  const used=new Set(s.exercises.map(x=>x.passage).filter(v=>v!=null)),shown=new Set();let html=ps.filter((_,i)=>!used.has(i)).join(""),run=[],runStart=start;
  const flush=()=>{if(run.length)html+=printQs(lang,run,opts,runStart,s.passages);run=[];};
  s.exercises.forEach((x,i)=>{if(x.passage!=null&&ps[x.passage]&&!shown.has(x.passage)){flush();shown.add(x.passage);html+=ps[x.passage];runStart=start+i;}run.push(x);});flush();
  return '<section class="pr-sec"><h2>'+(si+1)+'. '+esc(s.name)+'</h2>'+html+'</section>';}).join("");
 return '<article class="pr-doc">'+printHeader(lang,level,t.title,"제한 시간 "+t.minutes+"분 · "+(n-1)+"문제",opts)+secs+(opts.kind==="key"?printKey(groups,opts.read?lang:""):"")+'</article>';
}
/* What to print: one unit, review or test, or units from..to of a book (with the reviews inside the range). */
function printDocs(lang,level,what,opts){
 const bk=data(lang,level);if(!bk)return "";
 if(what.range){const [a,b]=what.range;let html="";
  for(let i=a;i<=b;i++){const u=bk.units.find(x=>x.no===i);if(u)html+=printUnit(lang,level,u,opts);
   const r=bk.reviews.find(x=>x.covers&&x.covers[1]===i);if(r&&what.reviews)html+=printReview(lang,level,r,opts);}
  return html;}
 const no=what.no;
 if(/^\d+$/.test(no)){const u=bk.units.find(x=>x.no===Number(no));return u?printUnit(lang,level,u,opts):"";}
 if(/^r\d$/.test(no)){const r=bk.reviews.find(x=>x.no===no);return r?printReview(lang,level,r,opts):"";}
 if(/^t\d$/.test(no)){const t=bk.tests.find(x=>x.no===no);return t?printTest(lang,level,t,opts):"";}
 return "";
}
/* Beside the title. A learner on a phone finds printing in the settings of a unit instead. */
const printTools=(lang,level,no)=>phone()&&viewer.role==="member"?"":'<div class="bk-tools">'+printButton(lang,level,no)+'</div>';
function printButton(lang,level,no){return '<button type="button" class="btn bk-print-btn" data-bk-print="'+attr(lang+"|"+level+"|"+(no||""))+'">'+ic("printer",16)+'인쇄</button>';}
/* The print dialog of a book page (shared dialog in print.js): the textbook itself, or the units' words
   as a writing practice sheet or a dictation test. On the contents page a range of units is chosen first. */
function printDialog(lang,level,no){
 const bk=data(lang,level),P=globalThis.PolyglotPrint;if(!bk||!P)return;
 const units=bk.units.map(u=>u.no),tag=BOOKS[lang].exam+" "+label(lang,level)+" 교재";
 const common=!no?'<fieldset><legend>인쇄할 단원</legend><div class="pr-range"><select name="from">'+units.map(n=>'<option value="'+n+'">'+n+'과</option>').join("")+'</select><span>부터</span><select name="to">'+units.map(n=>'<option value="'+n+'"'+(n===Math.min(units[0]+4,units.at(-1))?" selected":"")+'>'+n+'과</option>').join("")+'</select><span>까지</span></div><label class="pr-check pp-reviews"><input type="checkbox" name="reviews" checked><span>범위 안의 복습도 함께</span></label></fieldset>':"";
 const range=f=>{if(no){if(/^\d+$/.test(no))return [+no,+no];const r=bk.reviews.find(x=>x.no===no);return r?.covers||null;}const a=+f.from.value,b=+f.to.value;return [Math.min(a,b),Math.max(a,b)];};
 const words=f=>{const r=range(f);return r?bk.units.filter(u=>u.no>=r[0]&&u.no<=r[1]).flatMap(u=>u.vocab||[]).map(v=>({w:v.w,r:v.r,k:v.k})):[];};
 const name=f=>{const r=range(f);return r?(r[0]===r[1]?r[0]+"과":r[0]+"~"+r[1]+"과"):"";};
 const test=/^t\d$/.test(no||""),choices=[{id:"book",label:test?"모의고사":"교재",desc:test?"학생용에는 지문의 번역과 발음을 넣지 않습니다":"문법·단어·대화·읽기·문제",kinds:true,trans:true,build:(opts,f)=>printDocs(lang,level,no?{no}:{range:range(f),reviews:f.reviews?.checked},opts)}];
 if(!test)choices.push(...P.wordChoices(lang,tag,name,words,lang==="ko"?GLOSS[glossFor(level)].attr:""));
 P.open({key:"book",common,choices});
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-bk-print]");if(!b)return;
 const [lang,level,no]=b.dataset.bkPrint.split("|");printDialog(lang,level,no);
});
/* ---------- the textbook block on the language home and the #home cards ---------- */
/* The book to show first: the one last opened, else the first one not finished. */
function current(lang){
 const ready=available(lang);if(!ready.length)return null;
 const last=state.bookLast?.[lang]?.l;
 if(last&&ready.includes(last))return last;
 /* No book opened yet: the level the placement test found, as far as it is open. */
 const all=BOOKS[lang].levels,rec=all.indexOf(state.place?.[lang]?.l),open=viewer?.role==="member"&&globalThis.PolyglotLock?PolyglotLock.open(lang):99,at=all[Math.min(rec,open)];
 if(rec>0&&ready.includes(at)&&progress(lang,at).pct<100)return at;
 return ready.find(l=>progress(lang,l).pct<100)||ready[ready.length-1];
}
/* The next thing to study in a book, from the index alone: the first unit not done, then reviews and tests. */
function nextOf(lang,level){
 const info=index()[lang+"/"+level];if(!info)return null;
 const done=store(),k=no=>done[unitKey(lang,level,no)];
 const last=state.bookLast?.[lang];
 if(last?.l===level&&!k(last.no)){const no=last.no;
  if(/^\d+$/.test(no)&&+no<=info.units)return {no:+no,head:no+"과",title:info.titles?.[no-1]||""};
  if(/^r\d$/.test(no))return {no,head:"복습 "+no.slice(1),title:"단원 복습"};
  if(/^t\d$/.test(no))return {no,head:"모의고사 "+no.slice(1),title:"실전 모의고사"};}
 for(let i=1;i<=info.units;i++)if(!k(i))return {no:i,head:i+"과",title:info.titles?.[i-1]||""};
 for(let i=1;i<=info.reviews;i++)if(!k("r"+i))return {no:"r"+i,head:"복습 "+i,title:"단원 복습"};
 for(let i=1;i<=info.tests;i++)if(!k("t"+i))return {no:"t"+i,head:"모의고사 "+i,title:"실전 모의고사"};
 return null;
}
/* The next unit of the book to show first, for the "continue" card of the language home. */
function nextBook(lang){
 let cur=BOOKS[lang]&&current(lang),moved=false;if(!cur)return null;
 let nx=nextOf(lang,cur);
 /* A book finished to the last test: on to the next level that is open and has something left. */
 if(!nx){const open=viewer?.role==="member"&&globalThis.PolyglotLock?PolyglotLock.open(lang):99,all=BOOKS[lang].levels;
  for(const l of available(lang))if(all.indexOf(l)>all.indexOf(cur)&&all.indexOf(l)<=open&&nextOf(lang,l)){cur=l;nx=nextOf(lang,l);moved=true;break;}}
 const p=progress(lang,cur);
 return {level:cur,exam:BOOKS[lang].exam,label:label(lang,cur),pct:p.pct,started:p.done>0||state.bookLast?.[lang]?.l===cur,opened:moved||state.bookLast?.[lang]?.l===cur,
  no:nx?.no,head:nx?.head||"",title:nx?.title||"",href:"#book/"+lang+"/"+cur+(nx?"/"+nx.no:"")};
}
/* Mock tests of one book, from the index. */
const testsOf=(lang,level)=>index()[lang+"/"+level]?.tests||0;
document.addEventListener("change",e=>{if(!e.target.matches?.("[data-bk-gloss]"))return;const y=window.scrollY;setGloss(e.target.value);window.scrollTo(0,y);document.querySelector("[data-bk-gloss]")?.focus({preventScroll:true});});
/* The textbook being studied is fetched quietly once the first page is up, so it opens at once (only fetched, not run). */
function warm(lang){
 if(navigator.connection?.saveData||!BOOKS[lang])return;const l=state.bookLast?.[lang]?.l||available(lang)[0];if(!l||raw(lang,l))return;
 const g=glossLang(),list=["book-"+lang+"-"+l+".js?v="+(index()[lang+"/"+l]?.units||0),...(lang==="ko"&&g!=="en"&&glossReady(l,g)?["book-ko-"+l+"-"+g+".js?v="+(index()["ko/"+l]?.units||0)]:[])];
 setTimeout(async()=>{for(const u of list)try{await (await fetch(u,{priority:"low"})).arrayBuffer();}catch{}},3500);
}
globalThis.PolyglotBook={data,warm,ensure,say:sayText,step,printDocs,nextBook,testsOf,glossPicker,setGloss,glossLang,GLOSS,page,progress,available,label,levels:l=>BOOKS[l]?.levels||[]};
})();
