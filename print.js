/* Printing for every page of the site.
   - Every content page gets a print button under its title; textbook pages keep their own button.
   - One dialog offers what fits the page: a lesson handout, writing practice sheets (characters or words:
     a model, copies to trace over, then empty boxes), a word dictation test, or the screen as it is.
   - Teacher versions and answer keys are offered only to the site owner and to members the owner gave
     teacher rights (member management); other members (students) can print student versions only.
   The sheets are built as plain HTML in #bk-print and printed with window.print(); print.css lays them out on A4. */
"use strict";
(()=>{
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"};
const isTeacher=()=>typeof viewer!=="undefined"&&(viewer?.role==="owner"||viewer?.role==="teacher");
const KINDS=[["student","학생용","정답 없이 빈 답란으로"],["teacher","교사용","정답과 풀이를 함께"],["key","학생용 + 정답지","마지막 쪽에 정답표를 따로"]];
const CIRCLED="①②③④⑤⑥";
const memo={kind:"student",trans:true,choice:{},fields:{}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const sp=s=>String(s??"").replace(/_/g," ");

/* ---------- printing ---------- */
/* The sheet is laid out off screen first so the fonts for its characters load before the print dialog opens. */
function run(html){
 if(!html)return;
 let root=document.getElementById("bk-print");
 if(!root){root=document.createElement("div");root.id="bk-print";root.setAttribute("translate","no");document.body.appendChild(root);}
 root.innerHTML=html;root.classList.add("pg-preparing");document.body.classList.add("bk-printing");
 const done=()=>{document.body.classList.remove("bk-printing");root.classList.remove("pg-preparing");root.innerHTML="";removeEventListener("afterprint",done);};
 addEventListener("afterprint",done);
 const go=()=>{root.classList.remove("pg-preparing");window.print();};
 const ready=document.fonts?.ready||Promise.resolve();
 Promise.race([ready,new Promise(r=>setTimeout(r,1500))]).then(()=>setTimeout(go,80));
}
/* Printing from the browser's own menu on a certificate or a report gives the same sheet as the button. */
addEventListener("beforeprint",()=>{
 const paper=document.querySelector(".mr-paper");if(!paper||document.body.classList.contains("bk-printing"))return;
 let root=document.getElementById("bk-print");if(!root){root=document.createElement("div");root.id="bk-print";root.setAttribute("translate","no");document.body.appendChild(root);}
 root.innerHTML=paper.innerHTML;document.body.classList.add("bk-printing");
 addEventListener("afterprint",()=>{document.body.classList.remove("bk-printing");root.innerHTML="";},{once:true});
});

/* ---------- the dialog ----------
   cfg={key, common?, choices:[{id,label,desc,fields?,kinds?,trans?,build(opts,form)}]} */
function open(cfg){
 const choices=(cfg?.choices||[]).filter(Boolean);if(!choices.length)return;
 document.getElementById("pg-print-dlg")?.remove();
 const teach=isTeacher(),pick=choices.find(c=>c.id===memo.choice[cfg.key])||choices[0],many=choices.length>1;
 const dlg=document.createElement("dialog");dlg.id="pg-print-dlg";dlg.className="bk-print-dlg pg-print-dlg";
 const list=many?'<fieldset class="pp-choices"><legend>인쇄할 내용</legend>'+choices.map(c=>'<div class="pp-choice"><label class="pr-radio"><input type="radio" name="choice" value="'+c.id+'"'+(c===pick?" checked":"")+'><span><b>'+esc(c.label)+'</b><small>'+esc(c.desc||"")+'</small></span></label>'+(c.fields?'<div class="pp-fields">'+c.fields+'</div>':'')+'</div>').join("")+'</fieldset>'
  :'<input type="hidden" name="choice" value="'+pick.id+'">'+(pick.desc?'<p class="pp-desc"><b>'+esc(pick.label)+'</b> · <span>'+esc(pick.desc)+'</span></p>':'')+(pick.fields?'<div class="pp-fields pp-open">'+pick.fields+'</div>':'');
 const kinds=teach?'<fieldset class="pp-kinds"><legend>인쇄 종류</legend>'+KINDS.map(([v,t,d])=>'<label class="pr-radio"><input type="radio" name="kind" value="'+v+'"'+(memo.kind===v?" checked":"")+'><span><b>'+t+'</b><small>'+d+'</small></span></label>').join("")+'</fieldset>'
  :'<p class="pp-note pp-kinds">'+ic("info",15)+'<span>교사용·정답지는 교사 권한이 있는 계정만 인쇄할 수 있습니다.</span></p>';
 dlg.innerHTML='<form method="dialog"><div class="modal-top"><h2>인쇄하기</h2><button class="round" value="cancel" aria-label="닫기">'+ic("close",16)+'</button></div>'+(cfg.common||"")+list+kinds+
  '<label class="pr-check pp-trans"><input type="checkbox" name="trans"'+(memo.trans?" checked":"")+'><span>해석·번역 포함</span></label>'+
  '<div class="group"><button class="btn" value="cancel">취소</button><button class="btn primary" value="print">'+ic("printer",16)+'인쇄하기</button></div></form>';
 document.body.appendChild(dlg);
 const f=dlg.querySelector("form");
 /* Restore the options chosen last time (same field names on every page). */
 for(const [k,v] of Object.entries(memo.fields)){const el=f.elements[k];if(!el||el.type==="hidden")continue;if(el.type==="checkbox")el.checked=v;else if(el.tagName==="SELECT"&&[...el.options].some(o=>o.value===v))el.value=v;}
 const cur=()=>choices.find(c=>c.id===(f.elements.choice.value||pick.id))||pick;
 const sync=()=>{const c=cur();dlg.querySelector(".pp-kinds").hidden=!c.kinds;dlg.querySelector(".pp-trans").hidden=!c.trans;
  dlg.querySelectorAll(".pp-choice").forEach(d=>{const x=d.querySelector(".pp-fields");if(x)x.hidden=!d.querySelector("input[name=choice]").checked;});};
 f.addEventListener("change",sync);sync();
 dlg.addEventListener("close",()=>{
  if(dlg.returnValue!=="print"){dlg.remove();return;}
  const c=cur();
  const opts={kind:teach&&c.kinds&&f.elements.kind?f.elements.kind.value:"student",trans:c.trans?f.elements.trans.checked:false,teacher:teach};
  for(const el of f.elements){if(!el.name||["choice","kind","trans"].includes(el.name))continue;memo.fields[el.name]=el.type==="checkbox"?el.checked:el.value;}
  memo.choice[cfg.key]=c.id;if(c.kinds&&teach)memo.kind=opts.kind;if(c.trans)memo.trans=opts.trans;
  let html="";try{html=c.build(opts,f.elements);}catch(e){console.warn(e);}
  dlg.remove();
  if(html)run(html);else globalThis.toast?.("인쇄할 내용이 없습니다.");
 });
 dlg.showModal();
}

/* ---------- shared pieces ---------- */
function head(tag,title,sub,opts,subLang){
 return '<header class="pr-head"><div><span class="pr-book"><span>'+esc(tag)+'</span>'+(opts.kind==="teacher"?' · <span>교사용</span>':'')+'</span><h1>'+esc(title)+'</h1>'+(sub?'<p'+(subLang?' lang="'+subLang+'"':'')+'>'+esc(sub)+'</p>':'')+'</div>'+
  (opts.kind==="teacher"?'':'<div class="pr-name"><span>이름</span><i></i><span>날짜</span><i></i></div>')+'</header>';
}
const sec=(t,b)=>b?'<section class="pr-sec"><h2>'+t+'</h2>'+b+'</section>':"";
const sel=(name,list,v)=>'<select name="'+name+'">'+list.map(([val,t])=>'<option value="'+val+'"'+(String(val)===String(v)?" selected":"")+'>'+esc(t)+'</option>').join("")+'</select>';
const fieldRow=(label,control)=>'<label class="pp-field"><span>'+label+'</span>'+control+'</label>';
const SIZES=[["13","작게 (13mm)"],["16","보통 (16mm)"],["20","크게 (20mm)"]];
/* Options of a writing sheet; p is a prefix so every choice of one dialog has its own fields. */
function sheetFields(p,{trace=3,extra=0}={}){
 return '<div class="pp-grid">'+fieldRow("따라 쓰기",sel(p+"trace",[0,1,2,3,4,5].map(n=>[n,n?n+"번":"없음"]),trace))+fieldRow("칸 크기",sel(p+"size",SIZES,"16"))+fieldRow("빈 줄 추가",sel(p+"extra",[[0,"없음"],[1,"1줄"],[2,"2줄"]],extra))+'</div>';
}
const sheetOpts=(f,p)=>({trace:+(f[p+"trace"]?.value??3),size:+(f[p+"size"]?.value||16),extra:+(f[p+"extra"]?.value||0)});
const LATIN=lang=>lang==="en";
const hasKanji=s=>/[\p{Script=Han}々]/u.test(s);

/* ---------- writing boxes ---------- */
const perRow=size=>Math.floor(184/size);
function cell(g,kind,label){
 return '<span class="pw-c'+(kind?" pw-"+kind:"")+'">'+(g&&g.trim()?'<b>'+esc(g)+'</b>':'')+(label?'<i class="pw-s">'+esc(label)+'</i>':'')+'</span>';
}
/* A model, then copies to trace, then empty boxes, flowed into rows; a copy is never split across rows unless it is longer than a row. */
function boxes(text,lang,o,label=""){
 const ch=Array.from(String(text)),len=Math.max(1,ch.length),N=perRow(o.size);
 const copies=[["m",ch],...Array.from({length:o.trace},()=>["t",ch])];
 const rows=[];let cur=[];
 const push=()=>{while(cur.length<N)cur.push(cell(""));rows.push(cur.join(""));cur=[];};
 for(const [k,c] of copies){
  if(cur.length&&len<=N&&cur.length+len>N)push();
  c.forEach((g,i)=>{cur.push(cell(g,k,k==="m"&&i===0?label:""));if(cur.length===N)push();});
 }
 const free=cur.length?N-cur.length:0;
 if(cur.length)push();
 if(free<len&&!o.extra)rows.push(Array.from({length:N},()=>cell("")).join(""));
 for(let i=0;i<o.extra;i++)rows.push(Array.from({length:N},()=>cell("")).join(""));
 return rows.map(r=>'<div class="pw-cells" lang="'+ATTR[lang]+'" style="--n:'+N+'">'+r+'</div>').join("");
}
/* Four-line handwriting rows for the alphabet and pinyin: the text sits on the baseline of an SVG in millimetres. */
const LW=c=>/[ilj.,'!|:;]/.test(c)?.3:/[ftrI ]/.test(c)?.38:/[mw]/.test(c)?.86:/[MW]/.test(c)?.95:/[A-Z]/.test(c)?.7:/[̀-ͯ]/.test(c)?0:.58;
const textW=(t,F)=>Array.from(t.normalize("NFC")).reduce((n,c)=>n+LW(c),0)*F;
function fourLine(parts,o){
 const F=o.size>=20?15:o.size<=13?10:12,cap=.72*F,x=.54*F,top=1,base=top+cap,mid=base-x,bot=base+.26*F+.6,H=bot+1,W=184;
 let pos=3,t="";
 for(const p of parts){const w=textW(p.t,F);if(pos+w>W-2)break;t+='<text x="'+pos.toFixed(1)+'" y="'+base.toFixed(2)+'" class="pw-'+p.k+'">'+esc(p.t)+'</text>';pos+=w+Math.max(6,F*.6);}
 const ln=(y,c)=>'<line x1="0" x2="'+W+'" y1="'+y.toFixed(2)+'" y2="'+y.toFixed(2)+'" class="'+c+'"/>';
 return '<svg class="pw-4l" viewBox="0 0 '+W+' '+H.toFixed(2)+'" width="'+W+'mm" height="'+H.toFixed(2)+'mm" font-size="'+F+'" aria-hidden="true">'+ln(top,"l-top")+ln(mid,"l-mid")+ln(base,"l-base")+ln(bot,"l-bot")+t+'</svg>';
}
function lineRows(text,o){
 const parts=[{t:text,k:"m"},...Array.from({length:o.trace},()=>({t:text,k:"t"}))];
 let html=fourLine(parts,o);
 const F=o.size>=20?15:o.size<=13?10:12,w=textW(text,F),room=184-3-(w+Math.max(6,F*.6))*(o.trace+1);
 if(room<w+4||o.extra)html+=fourLine([],o);
 for(let i=1;i<o.extra;i++)html+=fourLine([],o);
 return html;
}

/* ---------- writing practice sheets ---------- */
/* items: [{g, s (sound label), cap (caption)}] */
function glyphSheet(lang,tag,title,sub,items,o,opts){
 const rows=items.map(it=>'<div class="pw-item">'+(it.cap?'<div class="pw-ih"><span>'+esc(it.cap)+'</span></div>':'')+(o.latin?lineRows(it.g,o):boxes(it.g,lang,o,it.s))+'</div>').join("");
 return '<article class="pr-doc pw-doc" style="--cell:'+o.size+'mm">'+head(tag,title,sub,opts)+'<p class="pw-how">맨 앞 글자를 보고 회색 글자를 따라 쓴 뒤 빈칸에 혼자 써 보세요.</p>'+rows+'</article>';
}
/* A grid table: each row of glyphs to trace (like 가 갸 거 겨 …), followed by an empty row. */
function tableSheet(lang,tag,title,sub,rows,o,opts){
 const N=rows[0].length;
 const body=rows.map(r=>'<div class="pw-item">'+'<div class="pw-cells" lang="'+ATTR[lang]+'" style="--n:'+N+'">'+r.map(g=>cell(g,"t")).join("")+'</div>'+Array.from({length:1+o.extra},()=>'<div class="pw-cells" style="--n:'+N+'">'+r.map(()=>cell("")).join("")+'</div>').join("")+'</div>').join("");
 return '<article class="pr-doc pw-doc" style="--cell:17mm">'+head(tag,title,sub,opts)+'<p class="pw-how">회색 글자를 따라 쓴 뒤 아래 빈칸에 같은 글자를 혼자 써 보세요.</p>'+body+'</article>';
}
/* words: [{w, r (reading), k (meaning)}]; mLang: the language the meaning is written in. */
function cleanWords(words){const seen=new Set();return words.filter(x=>x&&x.w&&!seen.has(x.w)&&seen.add(x.w));}
function wordHead(lang,x,mLang){
 const r=x.r&&x.r!==x.w?'<span lang="'+(lang==="ko"?"en":ATTR[lang])+'">'+esc(x.r)+'</span>':'';
 return '<div class="pw-ih"><b lang="'+ATTR[lang]+'">'+esc(x.w)+'</b>'+r+(x.k?'<em'+(mLang?' lang="'+mLang+'"':'')+'>'+esc(x.k)+'</em>':'')+'</div>';
}
function wordSheet(lang,tag,title,words,o,opts,mLang){
 words=cleanWords(words);if(!words.length)return "";
 const rows=words.map(x=>'<div class="pw-item">'+wordHead(lang,x,mLang)+(LATIN(lang)?lineRows(x.w,o):boxes(x.w,lang,o))+'</div>').join("");
 return '<article class="pr-doc pw-doc" style="--cell:'+o.size+'mm">'+head(tag,title+" · 단어 쓰기 연습",words.length+"개 단어",opts)+'<p class="pw-how">단어를 소리 내어 읽으며 회색 글자를 따라 쓰고, 빈칸에 뜻을 떠올리며 혼자 써 보세요.</p>'+rows+'</article>';
}
/* A dictation test: the meaning (and for Japanese kanji words or Chinese, the reading) is given; the word is written. */
function testPrompt(lang,x){
 if(lang==="ja"&&hasKanji(x.w)&&x.r)return [x.r,x.k];
 if(lang==="zh"&&x.r)return [x.r,x.k];
 return ["",x.k];
}
function testSheet(lang,tag,title,words,opts,mLang,shuf){
 words=cleanWords(words).filter(x=>x.k);if(!words.length)return "";
 const list=shuf?shuffle(words):words,show=opts.kind==="teacher";
 const items=list.map(x=>{const [r,k]=testPrompt(lang,x),ch=Array.from(x.w);
  const ans=LATIN(lang)||ch.length>8?'<div class="pw-tl" lang="'+ATTR[lang]+'">'+(show?esc(x.w):"")+'</div>':'<div class="pw-cells pw-small" lang="'+ATTR[lang]+'" style="--n:'+ch.length+'">'+ch.map(g=>cell(show?g:"",show?"a":"")).join("")+'</div>';
  return '<li class="pw-ti"><div class="pw-tq">'+(r?'<span lang="'+(lang==="ko"?"en":ATTR[lang])+'">'+esc(r)+'</span> · ':'')+'<span'+(mLang?' lang="'+mLang+'"':'')+'>'+esc(k)+'</span></div>'+ans+'</li>';}).join("");
 const key=opts.kind==="key"?'<section class="pr-keypage"><h2>정답</h2><ol class="pw-keyw">'+list.map(x=>'<li lang="'+ATTR[lang]+'">'+esc(x.w)+'</li>').join("")+'</ol></section>':"";
 return '<article class="pr-doc pw-doc">'+head(tag,title+" · 단어 받아쓰기","뜻"+(lang==="ja"||lang==="zh"?"과 읽기":"")+"를 보고 단어를 쓰세요. "+list.length+"문제",opts)+'<ol class="pw-test">'+items+'</ol>'+key+'</article>';
}
/* The three word choices every page with a word list offers. */
function wordChoices(lang,tag,title,getWords,mLang){
 const T=f=>typeof title==="function"?title(f):title;
 return [
  {id:"words",label:"단어 쓰기 연습장",desc:"단어마다 따라 쓰는 칸과 빈칸",fields:sheetFields("ws_",{trace:2,extra:LATIN(lang)?0:1}),build:(opts,f)=>wordSheet(lang,tag,T(f),getWords(f),sheetOpts(f,"ws_"),opts,mLang)},
  {id:"dictation",label:"단어 받아쓰기 시험지",desc:"뜻을 보고 단어를 쓰는 시험",kinds:true,fields:'<label class="pr-check"><input type="checkbox" name="wt_shuffle" checked><span>문제 순서 섞기</span></label>',build:(opts,f)=>testSheet(lang,tag,T(f),getWords(f),opts,mLang,f.wt_shuffle?.checked)}
 ];
}

/* ---------- the screen as it is ---------- */
function screenDoc(opts,pics){
 const main=document.querySelector("#main");if(!main)return "";
 const big=[...main.querySelectorAll("svg,img")].filter(n=>{const r=n.getBoundingClientRect();return r.width>72||r.height>72;});
 big.forEach(n=>n.setAttribute("data-pp-big",""));
 const c=main.cloneNode(true);big.forEach(n=>n.removeAttribute("data-pp-big"));
 c.querySelectorAll("[hidden],canvas,dialog,script,.pg-print-btn,.bk-tools,.lesson-top,.steps,.study-footer,.ks-nav-area,.ks-lang-tabs,nav,.tabbar,.sc-pad-tools,.ks-search,.ks-filters,.ks-more").forEach(n=>n.remove());
 if(!pics)c.querySelectorAll("[data-pp-big]").forEach(n=>n.remove());
 /* Answer choices stay as text; other buttons and form controls go. */
 c.querySelectorAll(".ks-choices button,.answers button,.sc-opts button").forEach(b=>{const s=document.createElement("span");s.className="pp-opt";s.innerHTML=b.innerHTML;b.replaceWith(s);});
 c.querySelectorAll("button,input,select").forEach(n=>n.remove());
 c.querySelectorAll("textarea").forEach(t=>{const d=document.createElement("div");d.className="pp-lines";d.textContent=t.value||"";t.replaceWith(d);});
 c.querySelectorAll("details").forEach(d=>d.setAttribute("open",""));
 c.querySelectorAll("[id]").forEach(n=>{if(n.id!=="kotoba-studio")n.removeAttribute("id");});
 c.querySelectorAll("a").forEach(a=>a.removeAttribute("href"));
 const title=main.querySelector("h1")?.textContent?.trim()||"폴리글롯";
 return '<article class="pr-doc pr-screen">'+head("폴리글롯",title,"",opts)+'<div class="pp-screen">'+c.innerHTML.replace(/<h1[\s\S]*?<\/h1>/,"")+'</div></article>';
}
const screenChoice={id:"screen",label:"이 화면 그대로",desc:"지금 보이는 내용을 버튼 없이 인쇄",fields:'<label class="pr-check"><input type="checkbox" name="sc_pics"><span>그림도 함께 인쇄</span></label>',build:(opts,f)=>screenDoc(opts,f.sc_pics?.checked)};

/* ---------- script basics: character practice sheets ---------- */
const ZH_HANZI={"一":["yī","하나"],"二":["èr","둘"],"三":["sān","셋"],"人":["rén","사람"],"口":["kǒu","입"],"大":["dà","크다"],"小":["xiǎo","작다"],"中":["zhōng","가운데"],"日":["rì","해·날"],"月":["yuè","달"],"山":["shān","산"],"水":["shuǐ","물"],"木":["mù","나무"],"火":["huǒ","불"],"土":["tǔ","흙"],"上":["shàng","위"],"下":["xià","아래"],"天":["tiān","하늘"],"女":["nǚ","여자"],"子":["zǐ","아이"],"好":["hǎo","좋다"],"学":["xué","배우다"],"你":["nǐ","너"],"我":["wǒ","나"]};
const toKata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
const JA_ROWS=["あ","か","さ","た","な","は","ま","や","ら","わ"];
const KO_I=[0,2,3,5,6,7,9,11,12,14,15,16,17,18],KO_V=[0,2,4,6,8,12,13,17,18,20],KO_IN="ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ";
const syl=(i,v)=>String.fromCharCode(0xAC00+(i*21+v)*28);
/* Sets per language: [id, label, items(form) | {table:rows} , latin?] */
function scriptSets(lang){
 const d=globalThis.PolyglotScriptData||{};
 if(lang==="ja"){
  const rowOf=ch=>{const i=d.GOJUON.findIndex(r=>r.includes(ch));return i<0?9:Math.min(i,9);};
  const kana=(src,f)=>{const a=+f.gl_from.value,b=+f.gl_to.value,lo=Math.min(a,b),hi=Math.max(a,b);return d.HIRA.map((r,i)=>[r,src[i]]).filter(([h])=>{const k=rowOf(h[0]);return k>=lo&&k<=hi;}).map(([,r])=>({g:r[0],s:r[1]}));};
  return [["hira","히라가나 (행 선택)",f=>kana(d.HIRA,f)],["kata","가타카나 (행 선택)",f=>kana(d.KATA,f)],
   ["daku","탁음·반탁음 (히라가나)",()=>d.DAKU.flat().map(([g,s])=>({g,s}))],["dakuk","탁음·반탁음 (가타카나)",()=>d.DAKU.flat().map(([g,s])=>({g:toKata(g),s}))],
   ["yoon","요음 (히라가나)",()=>d.YOON.flat().map(([g,s])=>({g,s}))],["yoonk","요음 (가타카나)",()=>d.YOON.flat().map(([g,s])=>({g:toKata(g),s}))],
   ["ext","외래어 표기 가타카나",()=>d.KATA_EXT.map(r=>({g:r[0],s:r[1]}))]];
 }
 if(lang==="ko")return [["cons","기본 자음 14자 · Consonants",()=>d.KO_CONS.map(r=>({g:r[0],s:r[1],cap:r[2]}))],["double","쌍자음 5자 · Double consonants",()=>d.KO_DOUBLE.map(r=>({g:r[0],s:r[1],cap:r[2]}))],
   ["vow","기본 모음 10자 · Vowels",()=>d.KO_VOW.map(r=>({g:r[0],s:r[1]}))],["vow2","복합 모음 11자 · Compound vowels",()=>d.KO_VOW2.map(r=>({g:r[0],s:r[1]}))],
   ["table","음절표 따라 쓰기 (가 갸 거 겨 …) · Syllable chart",()=>({table:KO_I.map(i=>KO_V.map(v=>syl(i,v)))})],
   ["words","그림 단어 쓰기 · Example words",()=>({words:[...d.KO_CONS,...d.KO_DOUBLE,...d.KO_VOW].filter(r=>r[3]).map(r=>({w:r[3],k:r[4]}))})]];
 if(lang==="en")return [["upper","대문자 A–Z",()=>d.EN_ABC.map(r=>({g:r[0]})),1],["lower","소문자 a–z",()=>d.EN_ABC.map(r=>({g:r[0].toLowerCase()})),1],["pair","대문자·소문자 함께 (Aa)",()=>d.EN_ABC.map(r=>({g:r[0]+r[0].toLowerCase()})),1],
   ["words","알파벳 예시 단어 (apple, bag …)",()=>({words:d.EN_ABC.map(r=>({w:r[3],k:r[4]}))})]];
 if(lang==="zh")return [["hanzi","기초 한자 24자",()=>d.ZH_WRITE.map(g=>({g,s:ZH_HANZI[g]?.[0]||"",cap:ZH_HANZI[g]?g+" "+ZH_HANZI[g][0]+" · "+ZH_HANZI[g][1]:""}))],
   ["strokes","기본 필획 8가지",()=>d.ZH_STROKES.map(r=>({g:r[0],s:r[2],cap:r[1]+" "+r[2]+" · "+r[3]+" (예: "+r[4]+")"}))],
   ["rad","자주 쓰는 부수 20가지",()=>d.ZH_RAD.map(r=>({g:r[0],cap:r[0]+" "+r[1]+" · 예: "+r[2]+" "+r[3]}))],
   ["tones","성조 기호 (ā á ǎ à)",()=>["a","o","e","i","u","ü"].map(v=>({g:["̄","́","̌","̀"].map(m=>(v+m).normalize("NFC")).join(" ")})),1],
   ["init","성모 21개",()=>d.ZH_INIT.map(r=>({g:r[0],cap:r[0]+" · "+r[1]+" "+r[2]+" "+r[3]})),1],["final","운모 35개",()=>d.ZH_FINAL.map(r=>({g:r[0],cap:r[0]+" · "+r[1]+" "+r[2]+" "+r[3]})),1]];
 return [];
}
const SCRIPT_TAG={ja:"히라가나·가타카나 쓰기 연습",ko:"한글 쓰기 연습 · Hangul writing practice",en:"알파벳 쓰기 연습",zh:"병음·한자 쓰기 연습"};
function scriptChoice(lang){
 const sets=scriptSets(lang);if(!sets.length)return null;
 const rows=lang==="ja"?'<div class="pp-grid pp-range">'+fieldRow("시작 행",sel("gl_from",JA_ROWS.map((r,i)=>[i,r+"·"+toKata(r)+"행"]),0))+fieldRow("끝 행",sel("gl_to",JA_ROWS.map((r,i)=>[i,r+"·"+toKata(r)+"행"]),9))+'</div><p class="pp-hint">행 선택은 히라가나·가타카나 50음에만 적용됩니다.</p>':"";
 return {id:"glyphs",label:"문자 쓰기 연습장",desc:"글자마다 보고 쓰기 → 따라 쓰기 → 빈칸",
  fields:'<div class="pp-grid">'+fieldRow("연습할 글자",sel("gl_set",sets.map(s=>[s[0],s[1]]),sets[0][0]))+'</div>'+rows+sheetFields("gl_",{trace:3,extra:0}),
  build:(opts,f)=>{
   const s=sets.find(x=>x[0]===f.gl_set.value)||sets[0],o=sheetOpts(f,"gl_"),got=s[2](f),tag=SCRIPT_TAG[lang];
   if(got.table)return tableSheet(lang,tag,s[1],"",got.table,o,opts);
   if(got.words)return wordSheet(lang,tag,s[1],got.words,{...o,trace:Math.min(o.trace,3)},opts,lang==="ko"?"en":"");
   return glyphSheet(lang,tag,s[1],got.length+"자",got,{...o,latin:!!s[3]},opts);
  }};
}

/* ---------- lessons ---------- */
/* A scene lesson of the studio (#studio/…/lesson/<id>): dialogue, reading, key expressions, questions and a writing task. */
function studioLessonDoc(p,opts){
 const l=p.lesson,A=p.attr,T=p.lang==="ko"?' lang="en"':'',teach=opts.kind==="teacher";
 const tr=t=>opts.trans&&t?'<div class="pr-k"'+T+'>'+esc(t)+'</div>':"";
 const pron=t=>p.lang==="zh"&&t?'<div class="pr-p">'+esc(t)+'</div>':"";
 const dl=(l.dialogue||[]).length?'<table class="pr-lines"><tbody>'+l.dialogue.map(x=>'<tr><th>'+esc(x.speaker)+'</th><td><span lang="'+A+'">'+p.ruby(x.ja)+'</span>'+pron(x.pron)+tr(x.ko)+'</td></tr>').join("")+'</tbody></table>':"";
 const rd=(l.reading||[]).length?'<div class="pr-passage">'+l.reading.map(x=>'<p lang="'+A+'">'+p.ruby(x.ja)+'</p>'+pron(x.pron)+tr(x.ko)).join("")+'</div>':"";
 const pts=(l.points||[]).length?'<table class="pr-vocab pr-sum"><tbody>'+l.points.map(x=>'<tr><th lang="'+A+'">'+esc(x.ja)+(x.reading&&x.reading!==x.ja?'<small>'+esc(x.reading)+'</small>':'')+'</th><td><span'+T+'>'+esc(x.ko)+'</span>'+(x.note?'<div class="pr-p">'+esc(x.note)+'</div>':'')+'</td></tr>').join("")+'</tbody></table>':"";
 const qs=l.questions||[];
 const q=qs.length?'<ol class="pr-qs">'+qs.map(x=>{const plain=p.lang!=="ja"||x.testsReading||/독음|음독|훈독|읽는 법|읽는 방법|読み方/.test(x.prompt);const show=t=>plain?esc(t):p.ruby(t);
  return '<li class="pr-q"><span>'+show(x.prompt)+'</span><ol class="pr-opts">'+x.choices.map((c,j)=>'<li class="'+(teach&&j===x.answer?"right":"")+'"><span class="pr-n">'+CIRCLED[j]+'</span><span>'+show(c)+'</span></li>').join("")+'</ol>'+(teach?'<p class="pr-ans"><b>정답 '+CIRCLED[x.answer]+'</b> '+esc(x.explanation||"")+'</p>':'')+'</li>';}).join("")+'</ol>':"";
 const w=l.writing;
 const wr=w?'<div class="pr-box"><b>'+esc(w.title||"직접 써 보기")+'</b><div lang="'+A+'">'+esc(w.source||"")+'</div><p>'+esc(w.prompt||"")+'</p></div>'+(teach?'<div class="pr-box"><b>모범 답안</b><p lang="'+A+'">'+esc(w.model||"")+'</p>'+tr(w.translation)+((w.checks||[]).length?'<ul>'+w.checks.map(c=>'<li>'+esc(c)+'</li>').join("")+'</ul>':'')+'</div>':'<div class="pp-lines pp-write"></div>'):"";
 const key=opts.kind==="key"&&qs.length?'<section class="pr-keypage"><h2>정답</h2><ol class="pr-keylist">'+qs.map(x=>'<li>'+CIRCLED[x.answer]+'</li>').join("")+'</ol></section>':"";
 return '<article class="pr-doc">'+head(p.name+" 장면 레슨 · "+p.track+" "+l.level,l.title,l.description||"",opts)+sec("대화",dl)+sec("읽기",rd)+sec("핵심 표현",pts)+sec("이해 확인",q)+sec("직접 써 보기",wr)+key+'</article>';
}
/* A lesson of the Japanese JLPT curriculum or the daily/business courses (#lesson/<course>/<n>). */
function jaLessonDoc(c,l,opts){
 const teach=opts.kind==="teacher";
 const words=(l.words||[]).length?'<table class="pr-vocab"><tbody>'+Array.from({length:Math.ceil(l.words.length/2)},(_,i)=>[l.words[i*2],l.words[i*2+1]]).map(pair=>'<tr>'+pair.map(w=>w?'<th lang="ja">'+esc(w[0])+'<small>'+esc(w[1])+'</small></th><td>'+esc(w[2])+'</td>':'<th></th><td></td>').join("")+'</tr>').join("")+'</tbody></table>':"";
 const lines=(l.lines||[]).length?'<table class="pr-lines"><tbody>'+l.lines.map(([jp,ko],i)=>'<tr><th>'+(i+1)+'</th><td><span lang="ja">'+esc(jp)+'</span>'+(opts.trans?'<div class="pr-k">'+esc(ko)+'</div>':'')+'</td></tr>').join("")+'</tbody></table>':"";
 const q=(l.quiz||[]).length?'<ol class="pr-qs">'+l.quiz.map(([qq,ch,ans,why])=>'<li class="pr-q"><span>'+esc(qq)+'</span><ol class="pr-opts">'+ch.map((x,j)=>'<li class="'+(teach&&j===ans?"right":"")+'"><span class="pr-n">'+CIRCLED[j]+'</span><span lang="ja">'+esc(x)+'</span></li>').join("")+'</ol>'+(teach?'<p class="pr-ans"><b>정답 '+CIRCLED[ans]+'</b> '+esc(why||"")+'</p>':'')+'</li>').join("")+'</ol>':"";
 const task=l.task?'<div class="pr-box"><p>'+esc(l.task)+'</p></div>'+(teach?'<div class="pr-box"><b>모범 답안</b><p lang="ja">'+esc(l.sample||"")+'</p>'+((l.criteria||[]).length?'<ul>'+l.criteria.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':'')+'</div>':'<div class="pp-lines pp-write"></div>'):"";
 const key=opts.kind==="key"&&(l.quiz||[]).length?'<section class="pr-keypage"><h2>정답</h2><ol class="pr-keylist">'+l.quiz.map(x=>'<li>'+CIRCLED[x[2]]+'</li>').join("")+'</ol></section>':"";
 return '<article class="pr-doc">'+head("일본어 "+c+" 레슨 · "+(l.kind||""),l.title,l.goal||"",opts)+sec("핵심 개념",l.teach?'<p>'+esc(l.teach)+'</p>':"")+sec("핵심 어휘",words)+sec("예문",lines)+sec("이해도 확인",q)+sec("나의 일본어로 표현하기",task)+key+'</article>';
}
const langOfText=s=>/[가-힣]/.test(s)?"ko":/[ぁ-ゖァ-ヺ]/.test(s)?"ja":/[\p{Script=Han}]/u.test(s)?"ja":"en";

/* ---------- what each page offers ---------- */
function configFor(route){
 const [page,a,b,c]=route.split("/");
 if(!page||page==="home"||page==="admin"||page==="book"||page==="download")return null;
 if(["ja","ko","en","zh"].includes(page)&&!a)return null;
 const out={key:page,choices:[]};
 if(page==="script"&&ATTR[a]){out.key="script";out.choices.push(scriptChoice(a),screenChoice);return out;}
 if(page==="lesson"&&typeof keyFor==="function"&&typeof itemFor==="function"){
  const l=itemFor(keyFor(a,Number(b)));
  if(l){out.key="lesson";const words=()=>(l.words||[]).map(([w,r,k])=>({w,r,k}));
   out.choices.push({id:"handout",label:"레슨 학습지",desc:"개념·어휘·예문·문제·표현 과제를 한 번에",kinds:true,trans:true,build:opts=>jaLessonDoc(a,l,opts)},...wordChoices("ja","일본어 "+a+" 레슨",l.title,words),screenChoice);return out;}
 }
 if(page==="studio"){
  const p=globalThis.KotobaStudio?.printable?.();
  if(p?.kind==="lesson"){out.key="studio-lesson";const words=()=>(p.lesson.points||[]).map(x=>({w:x.ja,r:x.reading,k:x.ko}));
   out.choices.push({id:"handout",label:"레슨 학습지",desc:"대화·지문·핵심 표현·문제·쓰기 과제",kinds:true,trans:true,build:opts=>studioLessonDoc(p,opts)},...wordChoices(p.lang,p.name+" 장면 레슨",p.lesson.title,words,p.lang==="ko"?"en":""),screenChoice);return out;}
  if(p?.kind==="words"){out.key="studio-words";
   const limit='<div class="pp-grid">'+fieldRow("단어 수",sel("wl_n",[[10,"10개"],[20,"20개"],[30,"30개"],[50,"50개"],[100,"100개"]],20))+'</div>';
   const words=f=>p.words.slice(0,+(f.wl_n?.value||20)).map(x=>({w:x.ja,r:x.reading,k:x.ko}));
   out.common='<p class="pp-desc">지금 단어장에 보이는 목록(<span>'+esc(p.title)+'</span>, <span>'+p.words.length+'개</span>)에서 앞쪽부터 인쇄합니다.</p>'+limit;
   out.choices.push(...wordChoices(p.lang,p.name+" 단어장",p.title,words,p.lang==="ko"?"en":""),{id:"list",label:"단어 목록",desc:"단어·읽기·뜻을 표로",build:(opts,f)=>{const ws=words(f);return '<article class="pr-doc">'+head(p.name+" 단어장",p.title,ws.length+"개 단어",opts)+'<table class="pr-vocab pr-wlist"><tbody>'+ws.map((x,i)=>'<tr><td class="pp-no">'+(i+1)+'</td><th lang="'+p.attr+'">'+esc(x.w)+(x.r&&x.r!==x.w?'<small>'+esc(x.r)+'</small>':'')+'</th><td'+(p.lang==="ko"?' lang="en"':'')+'>'+esc(x.k)+'</td></tr>').join("")+'</tbody></table></article>';}});
   return out;}
  out.key="studio";out.choices.push(screenChoice);return out;
 }
 if(page==="review"&&typeof state!=="undefined"){
  const cards=Object.values(state.cards||{}).filter(v=>v.type==="word"&&v.front);
  if(cards.length){
   const by={};for(const v of cards){const l=langOfText(v.front);(by[l]??=[]).push({w:v.front,r:v.reading,k:v.back});}
   const langs=Object.keys(by),lang=langs.sort((x,y)=>by[y].length-by[x].length)[0];
   out.key="review";out.choices.push(...wordChoices(lang,"복습 노트","저장한 표현",()=>by[lang]));
  }
  out.choices.push(screenChoice);return out;
 }
 out.choices.push(screenChoice);return out;
}

/* ---------- the button under each page title ---------- */
function decorate(){
 const main=document.querySelector("#main");if(!main)return;
 const route=(location.hash.slice(1)||"home").replace(/^\//,"");
 const [page,a]=route.split("/");
 /* A learner on a phone has no printer at hand; textbook pages keep the button in their settings. */
 const skip=!page||!isTeacher()&&matchMedia("(max-width:760px)").matches||["home","homework","monthly","cert","classes","fixes","reports","listen","view","help"].includes(page)||page==="place"&&!document.querySelector(".lt-review-head")||page==="admin"||page==="book"||page==="download"||page==="practice"||page==="display"||page==="records"||page==="courses"||(page==="lt"&&location.hash.split("/").length<4)||location.hash==="#en/courses"||location.hash==="#zh/courses"||(["ja","ko","en","zh"].includes(page)&&!a);
 const olds=[...main.querySelectorAll(".pg-print-btn")];
 olds.filter(x=>skip||x.closest("[hidden]")).forEach(x=>x.remove());
 if(skip||olds.some(x=>x.isConnected))return;
 if(main.querySelector("[data-bk-print],.rv-run,.rv-end"))return;
 const vis=x=>!x.closest("[hidden]");
 let h=[...main.querySelectorAll(".page-head,.ks-header,.sc-head,.lx-head")].find(vis);
 if(!h){const t=[...main.querySelectorAll("h1")].find(vis);if(!t)return;const b=document.createElement("div");b.className="pg-print-row";t.after(b);h=b;}
 const b=document.createElement("button");b.type="button";b.className="btn pg-print-btn";b.dataset.pgPrint="";b.innerHTML=ic("printer",16)+"<span>인쇄</span>";b.setAttribute("aria-label","인쇄");b.title="인쇄";
 h.append(b);
}
let queued=false;
const later=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorate();});};
function watch(){const root=document.querySelector("#layout")||document.body;new MutationObserver(later).observe(root,{childList:true,subtree:true});later();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch,{once:true});else watch();
addEventListener("hashchange",later);
document.addEventListener("click",e=>{
 if(!e.target.closest("[data-pg-print]"))return;
 const route=(location.hash.slice(1)||"home").replace(/^\//,"");
 open(configFor(route));
});

globalThis.PolyglotPrint={open,run,isTeacher,head,sheetFields,sheetOpts,wordSheet,testSheet,wordChoices,screenChoice,configFor,KINDS};
})();
