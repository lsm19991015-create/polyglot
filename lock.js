"use strict";
/* Level lock: a learner (role "member") studies one level at a time in each language.
   The next level opens when the learner (a) passes the open level's level test at the real pass mark, or
   (b) finishes all of the open level's textbook: every unit, review and mock test (each mock test answered in full).
   The admin can set a learner's open level by hand (members/{uid}.levels.<lang> = index into LEVELS[lang]);
   a level set by hand is used instead of (a) and (b) until the admin returns it to automatic.
   The lock is on only in a language whose level tests are published. Teachers and the admin are never locked.
   Locked: the textbook, JLPT course, scene-lesson level track and level test of every level above the open one.
   Tools (script basics, words, dialogues, long readings, review notes, travel/daily/business tracks) stay open. */
(()=>{
const LEVELS={ja:["N5","N4","N3","N2","N1"],ko:["TOPIK1","TOPIK2","TOPIK3","TOPIK4","TOPIK5","TOPIK6"],en:["A1","A2","B1","B2","C1"],zh:["HSK1","HSK2","HSK3","HSK4","HSK5","HSK6"]};
const LT=()=>globalThis.PolyglotLT,B=()=>globalThis.PolyglotBook;
const name=(lang,i)=>B()?B().label(lang,LEVELS[lang][i]):LEVELS[lang][i];
/* The level test that judges level i, and whether that test was passed at level i. */
const testFor=(lang,i)=>lang==="ko"?(i<2?"I":"II"):LEVELS[lang][i];
function passed(lang,i,st){
 const res=LT()?.results(lang,testFor(lang,i),st)||[];
 return lang==="ko"?res.some(r=>(r.grade||0)>=i+1):res.some(r=>r.pass);
}
/* Textbook progress of level i: units, reviews and mock tests finished. Null when the book is not published. */
function book(lang,i,st){
 const info=(globalThis.PolyglotBookIndex||{})[lang+"/"+LEVELS[lang][i]];if(!info)return null;
 const pre=lang+"/"+LEVELS[lang][i]+"/",keys=Object.keys((st||state).book||{}).filter(k=>k.startsWith(pre));
 const cnt=re=>keys.filter(k=>re.test(k.slice(pre.length))).length;
 return {units:cnt(/^\d+$/),unitsTotal:info.units,reviews:cnt(/^r\d+$/),reviewsTotal:info.reviews,tests:cnt(/^t\d+$/),testsTotal:info.tests};
}
const bookDone=b=>!!b&&b.units>=b.unitsTotal&&b.reviews>=b.reviewsTotal&&b.tests>=b.testsTotal;
function auto(lang,st){let o=0;while(o<LEVELS[lang].length-1&&(passed(lang,o,st)||bookDone(book(lang,o,st))))o++;return o;}
const on=lang=>!!LEVELS[lang]&&!!LT()?.has(lang);
const manual=(lang,levels)=>{const v=(levels||{})[lang];return Number.isInteger(v)?v:null;};
/* The highest level index open to this learner (st and levels default to the signed-in learner). */
function open(lang,st,levels,role){
 if(!on(lang))return LEVELS[lang]?LEVELS[lang].length-1:0;
 if((role||viewer?.role)!=="member")return LEVELS[lang].length-1;
 const m=manual(lang,levels||viewer?.levels);return m!=null?Math.min(m,LEVELS[lang].length-1):auto(lang,st);
}
const locked=(lang,i)=>i>open(lang);

/* The language and level index a route belongs to, or null for routes that are never locked. */
function levelOf(route){
 const [p,a,b,c,d]=route.split("/");
 if(p==="book"&&LEVELS[a]&&b)return [a,LEVELS[a].indexOf(b)];
 if(p==="courses"&&a)return ["ja",LEVELS.ja.indexOf(a)];
 if(p==="lesson"&&a)return ["ja",LEVELS.ja.indexOf(a)];
 if(p==="lt"&&LEVELS[a]&&b)return [a,a==="ko"?(b==="I"?0:b==="II"?2:-1):LEVELS[a].indexOf(b)];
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
 return null;
}
function check(route){
 const hit=levelOf(route);if(!hit)return null;const [lang,i]=hit;
 if(!(i>=0)||!locked(lang,i))return null;
 return page(lang,i);
}
const LOCK_ICON='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
function page(lang,i){
 const o=open(lang),b=book(lang,o),S=x=>'<span>'+esc(x)+'</span>';
 const testId=testFor(lang,o),hasTest=(LT()?.tests(lang)||[]).find(t=>t.id===testId);
 const prog=b?'<ul class="lk-prog"><li>'+S("단원")+' <b>'+b.units+' / '+b.unitsTotal+'</b></li><li>'+S("복습")+' <b>'+b.reviews+' / '+b.reviewsTotal+'</b></li><li>'+S("교재 모의고사")+' <b>'+b.tests+' / '+b.testsTotal+'</b></li></ul>':'';
 return '<header class="page-head"><div><h1>'+S(name(lang,i))+' '+S("레벨은 아직 잠겨 있습니다")+'</h1><p>'+S("지금 열린 레벨")+': '+S(name(lang,o))+'</p></div></header>'+
  '<section class="panel lk-panel"><h2>'+LOCK_ICON+S(name(lang,o+1)+" 레벨을 여는 방법")+'</h2><ol class="lk-ways">'+
  '<li><b>'+S(name(lang,o)+" 레벨 테스트 합격")+'</b><p>'+S("실제 시험의 합격 기준으로 채점합니다.")+'</p>'+(hasTest?'<a class="btn primary" href="#lt/'+lang+'/'+testId+'">'+S("레벨 테스트 보기")+'</a>':'<p class="muted">'+S("이 레벨의 레벨 테스트는 준비 중입니다.")+'</p>')+'</li>'+
  '<li><b>'+S(name(lang,o)+" 교재 학습 모두 마치기")+'</b><p>'+S("모든 단원과 복습을 풀고, 교재 모의고사를 모두 끝까지 응시하면 자동으로 열립니다.")+'</p>'+prog+(b?'<a class="btn" href="#book/'+lang+'/'+LEVELS[lang][o]+'">'+S("교재 이어서 공부하기")+'</a>':'')+'</li></ol>'+
  (manual(lang,viewer?.levels)!=null?'<p class="muted lk-note">'+S("관리자가 열린 레벨을 지정했습니다. 레벨 조정은 관리자에게 문의하세요.")+'</p>':'')+'</section>';
}
/* The lock mark on the language home's level tabs. */
const mark=(lang,i)=>on(lang)&&LEVELS[lang]&&locked(lang,i)?LOCK_ICON:"";
globalThis.PolyglotLock={check,open,auto,book,bookDone,on,mark,levels:l=>LEVELS[l]||[],name,icon:LOCK_ICON};
})();
