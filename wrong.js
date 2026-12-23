"use strict";
/* Missed questions of the textbooks, mock tests and level tests become review cards (state.cards, type "quiz").
   Called with the route of the page the question is on, so that the card can link back to its passage or audio:
     PolyglotWrong.add("zh","book/zh/HSK3/5",questionNo,exercise,text) one question, as soon as it is missed
     PolyglotWrong.addTest("ko","lt/ko/L2/r1",[[questionNo,exercise,text,chosen],…]) every missed question of a finished test
   text: the passage the question is about, if it has one.
   The learner's whole state is one Firestore document (1 MB at most), so texts are cut and the number of these
   cards is limited: the best known ones make room first. */
(()=>{
const LIMIT=150,PER_DAY=10,cut=(s,n)=>{s=String(s||"").trim();return s.length>n?s.slice(0,n-1)+"…":s;};
const mine=()=>Object.entries(state.cards).filter(([k,v])=>v.type==="quiz"&&v.src);
function room(){
 const l=mine();if(l.length<LIMIT)return;
 l.sort((a,b)=>(b[1].stage||0)-(a[1].stage||0)||String(b[1].due).localeCompare(String(a[1].due)));
 for(const [k] of l.slice(0,l.length-LIMIT+1))delete state.cards[k];
}
function card(lang,route,no,x,text,due,pick){
 const key="q:"+route.replace(/\/r(\d+)$/,"/$1")+"#"+no;
 const old=state.cards[key];if(!old)room();
 const explain=lang==="ko"?(x["explain_"+(globalThis.PolyglotBook?.glossLang?.()||"en")]||x.explain):x.explain;
 const mine=globalThis.PolyglotWhy?.keep(route,x,explain,pick);
 state.cards[key]={type:"quiz",front:(text?cut(text,400)+"\n\n":"")+cut(x.q,360)+"\n"+x.options.map((o,i)=>(i+1)+". "+cut(o,90)).join("\n"),back:(x.answer+1)+". "+cut(x.options[x.answer],120),
  reason:cut(explain,320),stage:0,due,src:route,...(Array.isArray(x.script)?{say:cut(x.script.map(l=>l.t).join("\n"),500)}:{}),...(lang==="ja"?{}:{lang}),...(x.photo?{photo:x.photo}:{}),...mine};
 /* The number may belong to another question by now (questions added to a test), so the card is written anew;
    without a chosen answer, the one kept for the same question stays. */
 if(old&&!mine&&old.mine!=null&&old.front===state.cards[key].front)for(const f of ["mine","mt","why","wk","wg","reason"])if(old[f]!=null)state.cards[key][f]=old[f];
}
function add(lang,route,no,x,text,pick){card(lang,route,no,x,text,todayKey(),pick);persist();}
/* A test can bring many cards at once: ten a day. */
/* from: how many cards were already spread over the coming days. */
function addTest(lang,route,list,from=0){list.forEach(([no,x,text,pick],i)=>card(lang,route,no,x,text,todayKey(dayShift(Math.floor((from+i)/PER_DAY))),pick));if(list.length)persist();return list.length;}
globalThis.PolyglotWrong={add,addTest,room:()=>Math.max(0,LIMIT-mine().length),count:()=>mine().length};
})();
