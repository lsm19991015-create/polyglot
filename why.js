"use strict";
/* Why the chosen answer is wrong. Every question page asks PolyglotWhy for the box under the explanation.
   The reason comes from, in this order:
     1. why/<group>-<explanation language>.js (group: ko/TOPIK2 textbook, lt/ko/L2 level test, q/ja lesson quizzes,
        s/ja scene lessons, c/ja grammar comparisons, p/ja readings): reasons written for each wrong option (why/build.cjs);
     2. the part of the question's own explanation that speaks about the chosen option, moved into the box;
     3. the meaning of the chosen word in the textbook's word list.
   When none of them knows, only the chosen answer is shown: a reason is never made up.
   Written reasons are keyed by a hash of the question and its options, so an edited question simply loses them. */
(()=>{
/* group: explanation languages that have a file. Kept by why/build.cjs. */
const READY={"c/en":["ko"],"c/ja":["ko"],"c/ko":["en","ja","zh","ko"],"c/zh":["ko"],"en/A1":["ko"],"en/A2":["ko"],"en/B1":["ko"],"en/B2":["ko"],"en/C1":["ko"],"en/C2":["ko"],"ja/N1":["ko"],"ja/N2":["ko"],"ja/N3":["ko"],"ja/N4":["ko"],"ja/N5":["ko"],"ko/TOPIK1":["en","ja","zh","ko"],"ko/TOPIK2":["en","ja","zh","ko"],"ko/TOPIK3":["en","ja","zh","ko"],"ko/TOPIK4":["en","ja","zh","ko"],"ko/TOPIK5":["en","ja","zh","ko"],"ko/TOPIK6":["en","ja","zh","ko"],"lt/en/A1":["ko"],"lt/en/A2":["ko"],"lt/en/B1":["ko"],"lt/en/B2":["ko"],"lt/en/C1":["ko"],"lt/en/C2":["ko"],"lt/en/F":["ko"],"lt/ja/N1":["ko"],"lt/ja/N2":["ko"],"lt/ja/N3":["ko"],"lt/ja/N4":["ko"],"lt/ja/N5":["ko"],"lt/ko/I":["en","ja","zh","ko"],"lt/ko/II":["en","ja","zh","ko"],"lt/ko/L1":["en","ja","zh","ko"],"lt/ko/L2":["en","ja","zh","ko"],"lt/ko/L3":["en","ja","zh","ko"],"lt/ko/L4":["en","ja","zh","ko"],"lt/ko/L5":["en","ja","zh","ko"],"lt/ko/L6":["en","ja","zh","ko"],"lt/zh/HSK1":["ko"],"lt/zh/HSK2":["ko"],"lt/zh/HSK3":["ko"],"lt/zh/HSK4":["ko"],"lt/zh/HSK5":["ko"],"lt/zh/HSK6":["ko"],"p/en":["ko"],"p/ja":["ko"],"p/ko":["en","ja","zh","ko"],"p/zh":["ko"],"q/en":["ko"],"q/ja":["ko"],"q/ko":["en"],"q/zh":["ko"],"s/en":["ko"],"s/ja":["ko"],"s/ko":["ko"],"s/zh":["ko"],"zh/HSK1":["ko"],"zh/HSK2":["ko"],"zh/HSK3":["ko"],"zh/HSK4":["ko"],"zh/HSK5":["ko"],"zh/HSK6":["ko"]};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* The first line of a ko textbook question is its instruction, which follows the explanation language: it is left out.
   wk: the key book.js kept from before the question was laid over with another explanation language. */
function hash(x,group=""){if(x.wk)return x.wk;const q=group.startsWith("ko/")?x.q.split("\n").slice(1).join("\n"):x.q;let a=0xdeadbeef,b=0x41c6ce57;for(const c of q+"\u0001"+x.options.join("\u0001")){const n=c.codePointAt(0);a=Math.imul(a^n,2654435761);b=Math.imul(b^n,1597334677);}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return ((b>>>0)*1048576+((a>>>0)>>>12)).toString(36);}
const store=()=>globalThis.PolyglotWhyData||(globalThis.PolyglotWhyData={});
/* The language a group is explained in: Korean questions follow the learner's explanation language. */
const glossOf=group=>/^(lt\/|[cp]\/)?ko(\/|$)/.test(group)?globalThis.PolyglotBook?.glossLang?.()||"en":group==="q/ko"?"en":"ko";
const fileOf=group=>{const g=glossOf(group),has=READY[group]||[];return has.includes(g)?group+"/"+g:"";};
const loading={};
function ensure(group){
 const k=fileOf(group);if(!k||store()[k]||loading[k])return;loading[k]=1;
 const s=document.createElement("script");s.src="why/"+k.replace(/\//g,"-")+".js";
 s.onload=()=>{if(document.querySelector("[data-why],.bk-q.bad,.feedback.bad,.tl-q .wrong,.ks-wrong")){const y=scrollY;render(false);scrollTo(0,y);}};s.onerror=()=>{delete loading[k];s.remove();};document.head.append(s);
}
/* A written reason, or "". */
const written=(group,h,i)=>{const k=fileOf(group);return k&&store()[k]?.[h]?.[i]||"";};
/* ---------- the question's own explanation ---------- */
/* Sentences end with . ! ? or 。 outside brackets and quotation marks. */
function sentences(t){
 const out=[];let from=0,deep=0,q=0,dq=0;
 for(let i=0;i<t.length;i++){const c=t[i],p=t[i-1]||" ",n=t[i+1]||" ";
  if("(「『‘“（《【".includes(c))deep++;else if(")」』’”）》】".includes(c)){if(!(c==="’"&&/[a-z]/i.test(p)&&/[a-z]/i.test(n)))deep=Math.max(0,deep-1);}
  else if(c==='"')dq^=1;
  else if(c==="'"){if(!q&&!/[\p{L}\p{N}]/u.test(p)&&n!==" ")q=1;else if(q&&!(/[a-z]/i.test(p)&&/[a-z]/i.test(n)))q=0;}
  if(!deep&&!q&&!dq&&("。！？".includes(c)||(".!?".includes(c)&&n===" "&&!/\b(Mr|Ms|Mrs|Dr|vs|etc|a\.m|p\.m|e\.g|i\.e)$/.test(t.slice(0,i))))){out.push(t.slice(from,i+1).trim());from=i+1;}}
 if(from<t.length&&t.slice(from).trim())out.push(t.slice(from).trim());return out;
}
const clean=s=>String(s).replace(/^\([A-D]\)\s*/,"").replace(/[.。!?！？]+$/,"").trim();
/* Does the text name this word or sentence? Latin words must stand alone; one letter proves nothing. */
function names(t,o){
 if(!o||(/^[\x00-\u024f]+$/.test(o)?o.length<2:[...o].length<2))return false;
 let i=-1;while((i=t.indexOf(o,i+1))>=0){const p=t[i-1]||" ",n=t[i+o.length]||" ";if(!/[a-z]/i.test(o[0])||!/[a-z]/i.test(p)){if(!/[a-z]/i.test(o.at(-1))||!/[a-z]/i.test(n))return true;}}return false;
}
/* Options as the explanation calls them: (A)–(D) of a listening question stand for the lines of its script. */
function spoken(x){return x.options.map(o=>{const m=/^\(([A-D])\)$/.exec(String(o).trim()),l=m&&Array.isArray(x.script)&&x.script.find(l=>l.t.startsWith("("+m[1]+")"));return clean(l?l.t:o);});}
/* {main, why}: the explanation without, and only, its sentences about the chosen option. */
function split(x,explain,i){
 const t=String(explain||""),none={main:t,why:""};if(!t||i===x.answer||x.type==="order"||/★|배열|순서/.test(x.q))return none;
 const o=spoken(x),me=o[i],list=sentences(t);if(list.length<2)return none;
 /* longer options that contain this one are taken out first (열고 is not 열) */
 const without=s=>o.filter(v=>v!==me&&v.length>me.length&&v.includes(me)).reduce((a,v)=>a.split(v).join("\u0000"),s);
 const mine=list.map(s=>names(without(s),me)&&!names(s.split(me).join("\u0000"),o[x.answer]));
 if(!mine.some(Boolean)||mine.every(Boolean))return none;
 return {main:list.filter((_,k)=>!mine[k]).join(" "),why:list.filter((_,k)=>mine[k]).join(" ")};
}
/* ---------- word lists of the textbook ---------- */
const words={};
function meaning(group,o){
 const [l,lv]=group.split("/"),bk=globalThis.PolyglotBook?.data?.(l,lv);if(!bk)return "";
 const k=group+"/"+glossOf(group);if(!words[k]||words[k].bk!==bk){const m=new Map();for(const u of bk.units)for(const v of u.vocab||[])if(!m.has(v.w))m.set(v.w,v.k);words[k]={bk,m};}
 return words[k].m.get(clean(o))||"";
}
/* What is known about option i: {main, why, word}. */
function about(group,x,explain,i){
 if(i==null||i<0||i===x.answer)return {main:String(explain||""),why:"",word:""};
 ensure(group);const w=written(group,hash(x,group),i);if(w)return {main:String(explain||""),why:w,word:""};
 const s=split(x,explain,i);return {...s,word:s.why?"":meaning(group,x.options[i])};
}
/* The chosen option with one fact about it (word and letter tests). html: more markup, such as a listen button. */
const note=(option,no,label,text,attrs="",html="")=>'<span class="why" data-why><b><span>고른 답</span> '+(no!=null?(no+1)+'. ':'')+'<span translate="no" data-no-furi>'+esc(option)+'</span></b><span>'+(text?(label?'<span>'+label+'</span>: ':'')+'<span'+attrs+'>'+esc(text)+'</span>':'')+html+'</span></span>';
/* The box. attrs: lang/translate attributes of the explanation. */
function box(option,no,a,attrs=""){
 if(!a.why&&!a.word)return "";
 return a.word?note(option,no,"뜻",a.word,attrs):note(option,no,"",a.why,attrs);
}
/* ---------- review cards ---------- */
/* What a card keeps about the chosen answer: its number and text, the reason known now, and the key of a written one. */
function keep(route,x,explain,i,of=""){
 if(i==null||i<0||i===x.answer)return null;const p=route.split("/"),group=p[0]==="lt"?p.slice(0,3).join("/"):p[0]==="book"?p.slice(1,3).join("/"):p[0]==="read"||p[0]==="life"||p[0]==="photo"?"p/"+p[1]:of,a=about(group,x,explain,i);
 return {mine:i,mt:String(spoken(x)[i]).slice(0,100),why:(a.why||(a.word?"= "+a.word:"")).slice(0,220),...(group?{wk:hash(x,group),wg:group}:{}),...(a.why&&a.main!==String(explain||"")?{reason:a.main.slice(0,320)}:{})};
}
function ofCard(v){
 if(v.mine==null)return "";let w="";if(v.wg){ensure(v.wg);w=written(v.wg,v.wk,v.mine);}w=w||v.why||"";
 return note(v.mt,v.mine,"",w);
}
globalThis.PolyglotWhy={hash,about,box,note,keep,ofCard,split,sentences,written,ensure,ready:g=>!!fileOf(g)};
})();
