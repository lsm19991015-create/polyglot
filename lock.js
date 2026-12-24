"use strict";
/* Level lock: a learner (role "member") studies one level at a time in each language.
   The next level opens when the learner (a) passes the open level's level test at the real pass mark, or
   (b) finishes all of the open level's learning: its textbook (every unit, review and mock test, each mock test
   answered in full); for a level whose textbook is not published yet, its level course (en/zh: the CEFR/HSK course
   lessons, ko: the TOPIK course lessons of that level).
   The admin can set a learner's open level by hand (members/{uid}.levels.<lang> = index into LEVELS[lang]);
   a level set by hand is used instead of (a) and (b) until the admin returns it to automatic.
   The lock is on in every language. Teachers and the admin are never locked.
   Locked: the textbook, JLPT course, scene-lesson level track and level test of every level above the open one.
   Tools (script basics, words, dialogues, long readings, review notes, travel/daily/business tracks) stay open. */
(()=>{
const LEVELS={ja:["N5","N4","N3","N2","N1"],ko:["TOPIK1","TOPIK2","TOPIK3","TOPIK4","TOPIK5","TOPIK6"],en:["A1","A2","B1","B2","C1",...(globalThis.PolyglotBookIndex?.["en/C2"]?["C2"]:[])],zh:["HSK1","HSK2","HSK3","HSK4","HSK5","HSK6"]};
const LT=()=>globalThis.PolyglotLT,B=()=>globalThis.PolyglotBook;
const name=(lang,i)=>B()?B().label(lang,LEVELS[lang][i]):LEVELS[lang][i];
/* The level test that judges level i, and whether that test was passed at level i. */
/* Korean: the one-grade test L1–L6 once it is published, else TOPIK I or II. Either one opens the next level. */
const topik=i=>i<2?"I":"II",gradeTest=i=>"L"+(i+1),TOEIC=[300,450,600,750,900,950];
const testFor=(lang,i)=>lang==="zh"&&(LT()?.tests("zh")||[]).some(t=>t.id==="H"+(i+1))?"H"+(i+1):lang!=="ko"?LEVELS[lang][i]:(LT()?.tests("ko")||[]).some(t=>t.id===gradeTest(i))?gradeTest(i):topik(i);
function passed(lang,i,st){
 const res=id=>LT()?.results(lang,id,st)||[];
 return lang==="ko"?res(topik(i)).some(r=>(r.grade||0)>=i+1)||res(gradeTest(i)).some(r=>r.pass)
  :res(LEVELS[lang][i]).some(r=>r.pass)||lang==="zh"&&res("H"+(i+1)).some(r=>r.pass)||(lang==="en"&&res("F").some(r=>(r.grade||0)>=TOEIC[i]));
}
/* Mock tests needed to finish a textbook, for books that got more tests later: the number they had before, so a level
   that a learner opened by finishing the book does not lock again. Other books need all their tests. */
const NEED={"ja/N3":2,"ja/N2":2,"ja/N1":2,"ja/N4":4,"ko/TOPIK1":2,"ko/TOPIK2":2,"ko/TOPIK4":2,"ko/TOPIK5":2,"ko/TOPIK6":2,"en/A1":2,"en/A2":2,"en/B1":2,"en/B2":2,"en/C1":2};
/* Textbook progress of level i: units, reviews and mock tests finished. Null when the book is not published. */
function book(lang,i,st){
 const info=(globalThis.PolyglotBookIndex||{})[lang+"/"+LEVELS[lang][i]];if(!info)return null;
 const pre=lang+"/"+LEVELS[lang][i]+"/",keys=Object.keys((st||state).book||{}).filter(k=>k.startsWith(pre));
 const cnt=re=>keys.filter(k=>re.test(k.slice(pre.length))).length;
 return {units:cnt(/^\d+$/),unitsTotal:info.units,reviews:cnt(/^r\d+$/),reviewsTotal:info.reviews,tests:cnt(/^t\d+$/),testsTotal:Math.min(info.tests,NEED[lang+"/"+LEVELS[lang][i]]??info.tests)};
}
const bookDone=b=>!!b&&b.units>=b.unitsTotal&&b.reviews>=b.reviewsTotal&&b.tests>=b.testsTotal;
/* Level course progress of level i, used when the level has no published textbook. Null when there is none (yet). */
function course(lang,i,st){
 st=st||state;
 if(lang==="en"||lang==="zh"){const id=LEVELS[lang][i],list=(globalThis.KOTOBA_LANG||{})[lang]?.[id];if(!list?.length)return null;
  const d=st.lang||{};return {done:list.filter((x,n)=>d[lang+":"+id+":"+n]?.done).length,total:list.length};}
 if(lang==="ko"){const S=globalThis.KotobaStudio,lv=S?.levelsInfo?.("ko")?.[i]?.level,ids=lv&&S.levelLessons?.("ko",lv);if(!ids?.length)return null;
  const d=st.studio||{};return {done:ids.filter(id=>d["done:"+id]).length,total:ids.length};}
 return null;
}
function learned(lang,i,st){const b=book(lang,i,st);if(b)return bookDone(b);const c=course(lang,i,st);return !!c&&c.done>=c.total;}
/* levels["koFrom"]: the level the owner let the learner begin at (after the placement test); from there it goes up by itself.
   levels["ko"], set in the level dialog, is fixed instead. */
const base=(lang,levels)=>{const v=(levels||{})[lang+"From"];return Number.isInteger(v)?Math.min(v,LEVELS[lang].length-1):null;};
function auto(lang,st,levels){let o=base(lang,levels)||0;while(o<LEVELS[lang].length-1&&(passed(lang,o,st)||learned(lang,o,st)))o++;return o;}
const on=lang=>!!LEVELS[lang];
const manual=(lang,levels)=>{const v=(levels||{})[lang];return Number.isInteger(v)?v:null;};
/* The highest level index open to this learner (st and levels default to the signed-in learner). */
function open(lang,st,levels,role){
 if(!on(lang))return LEVELS[lang]?LEVELS[lang].length-1:0;
 if((role||viewer?.role)!=="member")return LEVELS[lang].length-1;
 const m=manual(lang,levels||viewer?.levels);return m!=null?Math.min(m,LEVELS[lang].length-1):auto(lang,st,levels||viewer?.levels);
}
const locked=(lang,i)=>i>open(lang);
/* Homework opens its own page, also of a level that is still closed: a teacher chose it. The rest of the level stays closed. */
const given=(route=currentRoute)=>viewer?.role==="member"&&Object.values(viewer.homework||{}).some(h=>Array.isArray(h?.items)&&h.items.some(i=>route===i||route.startsWith(i+"/")));
const free=(lang,i)=>!locked(lang,i)||given()&&LEVELS[lang][i]===currentRoute.split("/")[2];

/* The language and level index a route belongs to, or null for routes that are never locked. */
function levelOf(route){
 const [p,a,b,c,d]=route.split("/");
 if(p==="book"&&LEVELS[a]&&b)return [a,LEVELS[a].indexOf(b)];
 if(p==="courses"&&a)return ["ja",LEVELS.ja.indexOf(a)];
 if(p==="lesson"&&a)return ["ja",LEVELS.ja.indexOf(a)];
 if(p==="lt"&&LEVELS[a]&&b)return [a,a==="ko"?(b==="I"?0:b==="II"?2:/^L[1-6]$/.test(b)?Number(b[1])-1:-1):/^H[1-6]$/.test(b)?Number(b[1])-1:LEVELS[a].indexOf(b)];
 if(p==="studio"){
  const code=["ko","en","zh"].includes(a)?a:"ja",rest=code==="ja"?[a,b,c,d]:[b,c,d];
  const S=globalThis.KotobaStudio;if(!S)return null;
  const info=S.levelsInfo?.(code)||[],main=S.mainTrack?.(code);
  let lv=null;
  if(rest[0]==="courses"&&rest[1]===main&&rest[2]){try{lv=decodeURIComponent(rest[2]);}catch{lv=rest[2];}}
  if(rest[0]==="lesson"&&rest[1]){let id=rest[1];try{id=decodeURIComponent(id);}catch{}const l=S.lessonInfo?.(code,id);if(l&&l.track===main)lv=l.level;}
  if(lv==null)return null;
  return [code,info.findIndex(x=>x.level===lv)];
 }
 /* CEFR and HSK course lessons: #en/A2, #zh/HSK3/4 */
 if((p==="en"||p==="zh")&&a&&LEVELS[p].includes(a))return [p,LEVELS[p].indexOf(a)];
 return null;
}
function check(route){
 const hit=levelOf(route);if(!hit||given(route))return null;const [lang,i]=hit;
 if(!(i>=0)||!locked(lang,i))return null;
 return page(lang,i);
}
const LOCK_ICON='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
function page(lang,i){
 const o=open(lang),b=book(lang,o),c=b?null:course(lang,o),S=x=>'<span>'+esc(x)+'</span>';
 const courseHref=lang==="ko"?globalThis.KotobaStudio?.levelsInfo?.("ko")?.[o]?.href:(lang==="en"||lang==="zh")?"#"+lang+"/"+LEVELS[lang][o]:"";
 const testId=testFor(lang,o),hasTest=(LT()?.tests(lang)||[]).find(t=>t.id===testId);
 const prog=b?'<ul class="lk-prog"><li>'+S("단원")+' <b>'+b.units+' / '+b.unitsTotal+'</b></li><li>'+S("복습")+' <b>'+b.reviews+' / '+b.reviewsTotal+'</b></li><li>'+S("교재 모의고사")+' <b>'+b.tests+' / '+b.testsTotal+'</b></li></ul>':'';
 return '<header class="page-head"><div><h1>'+S(name(lang,i))+' '+S("레벨은 아직 잠겨 있습니다")+'</h1><p>'+S("지금 열린 레벨")+': '+S(name(lang,o))+'</p></div></header>'+
  '<section class="panel lk-panel"><h2>'+LOCK_ICON+S(name(lang,o+1))+' '+S("레벨을 여는 방법")+'</h2><ol class="lk-ways">'+
  '<li><b>'+S(name(lang,o))+' '+S("레벨 테스트 합격")+'</b><p>'+S("실제 시험의 합격 기준으로 채점합니다.")+'</p>'+(hasTest?'<a class="btn primary" href="#lt/'+lang+'/'+testId+'">'+S("레벨 테스트 보기")+'</a>':'<p class="muted">'+S("이 레벨의 레벨 테스트는 준비 중입니다.")+'</p>')+'</li>'+
  (b?'<li><b>'+S(name(lang,o))+' '+S("교재 학습 모두 마치기")+'</b><p>'+S("모든 단원과 복습을 풀고, 교재 모의고사를 끝까지 응시하면 자동으로 열립니다.")+'</p>'+prog+'<a class="btn" href="#book/'+lang+'/'+LEVELS[lang][o]+'">'+S("교재 이어서 공부하기")+'</a></li>'
  :'<li><b>'+S(name(lang,o))+' '+S("코스 학습 모두 마치기")+'</b><p>'+S("이 레벨 코스의 레슨을 모두 완료하면 자동으로 열립니다.")+'</p>'+(c?'<ul class="lk-prog"><li>'+S("레슨")+' <b>'+c.done+' / '+c.total+'</b></li></ul>':'')+(courseHref?'<a class="btn" href="'+attr(courseHref)+'">'+S("코스 이어서 학습하기")+'</a>':'')+'</li>')+'</ol>'+
  (manual(lang,viewer?.levels)!=null?'<p class="muted lk-note">'+S("관리자가 열린 레벨을 지정했습니다. 레벨 조정은 관리자에게 문의하세요.")+'</p>':'')+'</section>';
}
/* The lock mark on the language home's level tabs. */
const mark=(lang,i)=>on(lang)&&LEVELS[lang]&&locked(lang,i)?LOCK_ICON:"";
/* The language home: how far the open level is from opening the next one. Learners only. */
function progress(lang){
 if(viewer?.role!=="member"||!on(lang)||manual(lang,viewer?.levels)!=null)return "";
 const o=open(lang);if(o>=LEVELS[lang].length-1)return "";
 const b=book(lang,o),c=b?null:course(lang,o),done=b?b.units+b.reviews+Math.min(b.tests,b.testsTotal):c?c.done:0,total=b?b.unitsTotal+b.reviewsTotal+b.testsTotal:c?c.total:0,pct=total?Math.min(100,Math.round(100*done/total)):0;
 const id=testFor(lang,o),has=(LT()?.tests(lang)||[]).some(t=>t.id===id),S=x=>'<span>'+esc(x)+'</span>';
 return '<div class="lk-next"><span class="lk-next-icon">'+LOCK_ICON+'</span><div class="grow"><b>'+S("다음 레벨")+' '+S(name(lang,o+1))+'</b><small>'+S("지금 레벨의 학습을 모두 마치거나 레벨 테스트에 합격하면 열립니다.")+'</small><span class="lk-next-bar"><span class="bar"><i style="width:'+pct+'%"></i></span><em>'+done+' / '+total+'</em></span></div>'+(has?'<a class="btn" href="#lt/'+lang+'/'+id+'">'+S("레벨 테스트 보기")+'</a>':'')+'</div>';
}
globalThis.PolyglotLock={base,given,free,progress,check,open,auto,book,course,bookDone,on,mark,levels:l=>LEVELS[l]||[],name,icon:LOCK_ICON};
})();
