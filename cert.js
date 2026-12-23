"use strict";
/* Certificates for a finished textbook and a passed level test, drawn from the learner's record and printed on A4.
     #cert/<lang>/<level>/book     every unit, review and mock test of the textbook is done
     #cert/<lang>/<test id>/test   the level test is passed (the whole mock exams give a grade, not a pass) */
(()=>{
const S=t=>'<span>'+esc(t)+'</span>',T8=x=>globalThis.PolyglotI18n?.tr(x)??x,EXAM={ja:"JLPT ",ko:"TOPIK ",en:"TOEIC ",zh:""};
const L=()=>globalThis.PolyglotLock,B=()=>globalThis.PolyglotBook,LT=()=>globalThis.PolyglotLT;
function earned(st=state){
 const out=[];if(!L()||!B()||!LT())return out;
 for(const c of LANG_CODES){
  L().levels(c).forEach((l,i)=>{if(!B().available(c).includes(l)||!L().bookDone(L().book(c,i,st)))return;const d=Object.entries(st.book||{}).filter(([k])=>k.startsWith(c+"/"+l+"/")).map(([,r])=>r?.d||"").sort().at(-1);out.push({c,id:l,k:"book",n:EXAM[c]+B().label(c,l),d});});
  for(const t of LT().tests(c).filter(t=>!["F","I","II"].includes(t.id))){const r=(st.lt?.[c+"/"+t.id]||[]).filter(r=>r.pass).sort((a,b)=>b.total-a.total)[0];if(r)out.push({c,id:t.id,k:"test",n:t.name,d:r.d,s:r.total+" / "+r.max});}
 }
 return out.sort((a,b)=>String(b.d).localeCompare(String(a.d)));
}
const name=x=>x.k==="book"?"수료증":"합격증";
function sheet(x){
 return '<article class="ct" style="--ct:'+LMETA[x.c].color+'"><div><img src="assets/mark.svg" alt=""><h1>'+name(x)+'</h1><small lang="en">'+(x.k==="book"?"Certificate of Completion":"Certificate of Achievement")+'</small><h2 translate="no" data-private>'+esc(state.settings.name)+'</h2><h3>'+S(x.n)+' '+S(x.k==="book"?"종합 교재":"레벨 테스트")+'</h3>'+
  '<p>'+(x.k==="book"?"위 사람은 이 교재의 모든 단원과 복습, 모의고사를 성실히 마쳤기에 이 증서를 드립니다.":"위 사람은 이 시험에서 합격 기준을 넘는 성적을 거두었기에 이 증서를 드립니다.")+'</p>'+(x.s?'<p class="ct-score"><span>점수</span> '+esc(x.s)+'</p>':'')+'<time>'+S(Number(x.d.slice(0,4))+"년 "+Number(x.d.slice(5,7))+"월 "+Number(x.d.slice(8,10))+"일")+'</time><b class="ct-by">폴리글롯</b><footer>폴리글롯의 학습 기록으로 만든 증서이며, 공식 시험의 성적이나 자격이 아닙니다.</footer></div></article>';
}
let cur=null;
function page(c,id,k){
 cur=earned().find(x=>x.c===c&&x.id===id&&x.k===k);const back='<div class="lx-top"><a href="#records">'+ic("left",15)+'나의 성장</a></div>';
 if(!cur)return back+pageHead("수료증","아직 받을 수 있는 증서가 아닙니다.");
 return '<div class="mr-page">'+back+'<div class="mr-tools"><p class="muted">'+S("이름은 설정에서 바꿀 수 있습니다.")+'</p><button type="button" class="btn primary" data-ct="print">'+ic("printer",16)+'<span>인쇄 · PDF 저장</span></button></div><div class="panel mr-paper">'+sheet(cur)+'</div></div>';
}
document.addEventListener("click",e=>{if(e.target.closest?.("[data-ct]")&&cur)PolyglotPrint.run(sheet(cur));});
/* On the growth page. */
function wall(){
 const l=earned();return '<section class="panel list-panel ct-wall"><div class="table-head"><h2>수료증</h2></div>'+(l.length?l.map(x=>'<a class="lesson-row" href="#cert/'+x.c+'/'+x.id+'/'+x.k+'"><span class="row-num finished">'+ic("check",16)+'</span><span class="grow"><small>'+S(LMETA[x.c].name)+' · '+S(name(x))+'</small><b>'+S(x.n)+' '+S(x.k==="book"?"종합 교재":"레벨 테스트")+'</b></span><span class="duration">'+esc(x.d)+'</span>'+ic("chev",16)+'</a>').join(""):'<p class="empty-small">교재 한 권을 모두 마치거나 레벨 테스트에 합격하면 이름이 적힌 증서를 받습니다.</p>')+'</section>';
}
globalThis.PolyglotCert={page,wall,earned};
})();
