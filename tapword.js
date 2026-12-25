"use strict";
/* Tap a word in a textbook dialogue, example or reading text to see what it means.
   The word is worked out from the place that was tapped, so the text itself is left as it is (furigana included). Meanings
   come from the word list of the same textbook. A word is shown only when the form in the text really belongs to an
   entry: Korean endings and particles are checked against the forms an entry can take, not guessed from its beginning. */
(()=>{
const B=()=>globalThis.PolyglotBook,ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"};
const WHERE=".bk-lines .bk-t,.bk-examples .bk-t,.bk-unit .bk-passage p[lang],.pl-text p[lang],.lx-line .lx-t,.lx-sample .lx-t,.ks-dialogue [lang],.ks-paragraph [lang],.rl-doc p[lang],.br-talk div>[lang]:first-child,.bk-lines .grow>[lang]:first-child,.nr-list p[lang],.dr-ex[lang],.example-row .jp,.sample-box .sample";
/* ---------- Korean forms ---------- */
const HAN=c=>{const n=c.charCodeAt(0)-0xac00;return n>=0&&n<11172?[Math.floor(n/588),Math.floor(n%588/28),n%28]:null;},SYL=(l,v,t)=>String.fromCharCode(0xac00+l*588+v*28+t);
const A=0,AE=1,EO=4,E_=5,YEO=6,O=8,WA=9,WAE=10,OE=11,U=13,WO=14,EU=18,I=20,T_N=4,T_D=7,T_L=8,T_B=17,T_S=19,T_SS=20;
const last=(s,f)=>{const h=HAN(s.at(-1));return h?s.slice(0,-1)+f(...h):s;};
const REG_B=/[입잡좁씹뽑접집업]$/,REG_D=/[받닫믿얻쏟뜯]$/,IRR_S=/[낫짓붓잇긋]$/;
/* [what follows the bare stem, the -아/어 form, the form before 으] of a verb or adjective. */
function stems(st){
 const h=HAN(st.at(-1));if(!h)return null;const [l,v,t]=h,head=st.slice(0,-1),bright=x=>{const p=HAN(x.at(-1)||"");return p&&(p[1]===A||p[1]===O);};
 if(st.endsWith("하"))return [st,head+"해",st];
 if(st.endsWith("르")&&head&&!/[따들치]르$/.test(st)&&HAN(head.at(-1))?.[2]===0){const p=HAN(head.at(-1));return [st,head.slice(0,-1)+SYL(p[0],p[1],T_L)+(bright(head)?"라":"러"),st];}
 if(t===27&&/[갛렇얗떻멓옇]$/.test(st)){const b=head+SYL(l,v,0);return [st,head+SYL(l,v===2?3:v===YEO?7:AE,0),b];}
 if(t===T_B&&!REG_B.test(st)){const b=head+SYL(l,v,0);return [st,b+(/돕$|곱$/.test(st)?"와":"워"),b+"우"];}
 if(t===T_D&&!REG_D.test(st)){const b=head+SYL(l,v,T_L);return [st,b+(v===A||v===O?"아":"어"),b+"으"];}
 if(t===T_S&&IRR_S.test(st)){const b=head+SYL(l,v,0);return [st,b+(v===A||v===O?"아":"어"),b+"으"];}
 if(t)return [st,st+(v===A||v===O?"아":"어"),t===T_L?head+SYL(l,v,0):st+"으",t===T_L?st:""];
 const m={[O]:WA,[U]:WO,[I]:YEO,[OE]:WAE};
 if(v===EU)return [st,head+SYL(l,bright(head)?A:EO,0),st];
 return [st,m[v]!=null?head+SYL(l,m[v],0):st,st];
}
const END1=/^(?:고|는|지|게|기|네|겠|거나|던|다|자|나요|니|죠|잖|습니|도록|더|군|구나|진|든|자마자)/,END2=/^(?:$|요|서|도|야|라|보|봤|봐|주|줬|줘|있|버|놓|두|지(?:다|고|는|면|기|네|지|만|요|$)|진(?:$|다)|졌|집니|질|드려|야)/,END3=/^(?:어|습니|는|지|고|던|을|네|거|다|으|죠|기|나|더|군|던|으니|을)/,END4=/^(?:면|니까|니$|시|세|십|셨|려|러|며|므로)/,ENDN=/^(?:$|데|지|다|가요|대)/,ENDL=/^(?:$|까|게|래|거|수|때|지|걸)/,ENDB=/^(?:니다|니까|시다)/;
function verb(st,tok){
 const s=stems(st);if(!s)return false;if(st.length>1&&st.endsWith("시")&&/^(?:요|$)/.test(tok.slice(st.length))&&tok.startsWith(st.slice(0,-1)+"세"))return true;const [a,b,c,d]=s,h=HAN(st.at(-1)),full=!h[2]?st+(st.endsWith("하")?"여":h[1]===A||h[1]===O?"아":"어"):"",after=(p,re)=>tok.startsWith(p)&&re.test(tok.slice(p.length));
 if(after(a,END1)||after(b,END2)||full&&(after(full,END2)||after(last(full,(l,v)=>SYL(l,v,T_SS)),END3))||after(c,END4)||d&&after(d,END4))return true;
 if(after(last(b,(l,v,t)=>SYL(l,v,T_SS)),END3))return true;
 const open=HAN(c.at(-1))?.[2]===0;return open&&(after(last(c,(l,v)=>SYL(l,v,T_N)),ENDN)||after(last(c,(l,v)=>SYL(l,v,T_L)),ENDL)||after(last(c,(l,v)=>SYL(l,v,T_B)),ENDB)||a.length===c.length-1&&after(a,ENDB));
}
const PART=/^(?:들|님|씨)?(?:은|는|이|가|을|를|에|에서|에게|에게서|한테|한테서|께|께서|의|도|만|와|과|하고|랑|이랑|로|으로|까지|부터|보다|처럼|마다|밖에|이나|나|요|이요|에는|에도|에서는|에서도|으로는|로는|까지는|부터는|만은|이에요|예요|이예요|이다|입니다|입니까|이었어요|였어요|이었습니다|였습니다|이고|고|이라서|라서|이지만|지만|인데|이라고|라고|이|이세요|세요|일|인|이거나|였고|이었고|이네|네|이네요|네요|이군요|군요|이라면|라면|뿐|뿐만|뿐이|이야|야|이죠|죠|이잖아요|잖아요|이니까|니까|이었는데|였는데|이면|면|대로|이란|란|이든|든|에요)?요?$/;
const SHORT={이에요:"이다",예요:"이다",입니다:"이다",입니까:"이다",이게:"이것",이건:"이것",이걸:"이것",그게:"그것",그건:"그것",그걸:"그것",저게:"저것",저건:"저것",저걸:"저것",뭐:"무엇",뭘:"무엇",뭐가:"무엇",뭔가:"무엇",제:"저",제가:"저",내가:"나",내:"나",네가:"너",누가:"누구",아니에요:"아니다",아니예요:"아니다",아닙니다:"아니다",아니라:"아니다",아니고:"아니다",아닌:"아니다",여기요:"여기",거예요:"것",건:"것",게:"것",걸:"것",거:"것"};
const bare=v=>v.b??=v.w.replace(/\s*[(（].*$/,"").replace(/[~～]/g,"").trim(),first=c=>{const h=HAN(c||"");return h?h[0]:-1;};
/* Entries that fit best, at most three: the longest match wins, and the order of the list decides between equal ones. */
const best=hits=>{const n=Math.max(0,...hits.map(h=>h.n)),seen=new Set();return hits.filter(h=>h.n===n&&!seen.has(h.v.w)&&seen.add(h.v.w)).slice(0,3).map(h=>h.v);};
/* The entries a Korean token is a form of. */
function korean(tok,list){
 tok=tok.replace(/^[0-9]+(?=.)/,"");const same=SHORT[tok]&&list.find(v=>bare(v)===SHORT[tok]);if(same)return [same];
 const hits=[],l=first(tok[0]);for(const v of list){const w=bare(v);if(!w||first(w[0])!==l)continue;
  if(w===tok)hits.push({v,n:9});else if(/다$/.test(w)&&w.length>1){if(verb(w.slice(0,-1),tok))hits.push({v,n:w.length-1});}
  else if(tok.startsWith(w)&&PART.test(tok.slice(w.length)))hits.push({v,n:w.length});
  /* 공부합니다: the verb is made from a noun of the list */
  else if(w.length>1&&tok.startsWith(w)&&/^[하해합했할한되된됐됩될돼]/.test(tok.slice(w.length)))hits.push({v,n:w.length-.5});}
 return best(hits);
}
/* ---------- English ---------- */
const IRR={};("be:am,is,are,was,were,been,being|have:has,had|do:does,did,done|go:went,gone,goes|get:got,gotten|make:made|take:took,taken|come:came|see:saw,seen|know:knew,known|think:thought|give:gave,given|find:found|tell:told|say:said|become:became|leave:left|feel:felt|bring:brought|begin:began,begun|keep:kept|hold:held|write:wrote,written|stand:stood|hear:heard|mean:meant|meet:met|run:ran|pay:paid|sit:sat|speak:spoke,spoken|lead:led|grow:grew,grown|lose:lost|fall:fell,fallen|send:sent|build:built|understand:understood|draw:drew,drawn|break:broke,broken|spend:spent|rise:rose,risen|drive:drove,driven|buy:bought|wear:wore,worn|choose:chose,chosen|sell:sold|teach:taught|catch:caught|fly:flew,flown,flies|eat:ate,eaten|drink:drank,drunk|sleep:slept|win:won|forget:forgot,forgotten|throw:threw,thrown|show:shown|sing:sang,sung|swim:swam,swum|ride:rode,ridden|lend:lent|hide:hid,hidden|shake:shook,shaken|steal:stole,stolen|good:better,best|bad:worse,worst|man:men|woman:women|child:children|person:people|foot:feet|tooth:teeth|life:lives|shelf:shelves|knife:knives|wife:wives|half:halves|leaf:leaves|can:could|will:would").split("|").forEach(x=>{const [w,f]=x.split(":");f.split(",").forEach(y=>IRR[y]=w.toLowerCase());});
function english(text,at,list){
 const L=text.toLowerCase().replace(/’/g,"'"),word=/\p{L}[\p{L}'-]*/gu;let m,tok="",from=0;while(m=word.exec(L))if(at>=m.index&&at<m.index+m[0].length){tok=m[0].replace(/'$/,"");from=m.index;break;}if(!tok)return {tok:""};
 const base=new Set([tok]),add=x=>x.length>1&&base.add(x),t=tok.replace(/'(s|re|m|ve|ll|d)$/,"").replace(/n't$/,"");add(t);
 if(IRR[t])base.add(IRR[t]);if(/ies$/.test(t))add(t.slice(0,-3)+"y");if(/ied$/.test(t))add(t.slice(0,-3)+"y");if(/es$/.test(t))add(t.slice(0,-2));if(/[^s]s$/.test(t))add(t.slice(0,-1));
 for(const e of ["ed","ing","er","est"])if(t.endsWith(e)&&t.length>e.length+2){const r=t.slice(0,-e.length);add(r);add(r+"e");if(/([^aeiou])\1$/.test(r))add(r.slice(0,-1));}if(/i(er|est)$/.test(t))add(t.replace(/i(er|est)$/,"y"));
 const hits=[],rank=[...base];for(const v of list){const w=bare(v).toLowerCase();if(!w)continue;
  if(w.includes(" ")){let i=-1;while((i=L.indexOf(w,i+1))>=0)if(at>=i&&at<i+w.length&&!/[a-z]/.test(L[i-1]||" ")&&!/[a-z]/.test(L[i+w.length]||" "))hits.push({v,n:100+w.length});continue;}
  /* The word itself before a form of another: "left" is an entry of its own and also belongs to "leave". */
  const i=rank.indexOf(w);if(i>=0)hits.push({v,n:w===tok||w===t?50:49});}
 const top=best(hits),also=top.length&&hits.filter(h=>h.n===49&&IRR[t]===bare(h.v).toLowerCase()&&!top.includes(h.v)).map(h=>h.v);return {tok:text.slice(from,from+tok.length),all:[...top,...also||[]].slice(0,3)};
}
/* ---------- Japanese and Chinese ---------- */
const KANJI=/[一-鿿々〇]/,KANA=/[ぁ-んァ-ヶー]/,ROW={う:"わいうえおっ",く:"かきくけこいっ",ぐ:"がぎぐげごい",す:"さしすせそ",つ:"たちつてとっ",ぬ:"なにぬねのん",ぶ:"ばびぶべぼん",む:"まみむめもん",る:"るらりれろってたなまよ",い:"いくかけさそ"};
const LOOSE=new Set("って した して しま なり ても でも いて いた れる られ から まし ませ なん んだ たい たり する です ます とか ながら".split(" ")),cutter={};const edges=(lang,text)=>{const s=new Set([0,text.length]);try{for(const x of (cutter[lang]??=new Intl.Segmenter(lang==="zh"?"zh-CN":"ja",{granularity:"word"})).segment(text))s.add(x.index);}catch{return null;}return s;};
function dense(lang,text,at,list){
 const near=text.slice(Math.max(0,at-14),at+15),cut=edges(lang,text),hits=[];
 for(const v of list){const w=bare(v);if(!w||!near.includes(w[0]))continue;const keys=[[w,""]];
  if(lang==="ja"){if(/ます$/.test(w)&&w.length>3)keys.push([w.slice(0,-2),"まてたなそい"]);else if(/する$/.test(w)&&w.length>3)keys.push([w.slice(0,-2),"しさすせで"]);else if(KANJI.test(w)&&ROW[w.at(-1)]&&w.length>1)keys.push([w.slice(0,-1),ROW[w.at(-1)]]);}
  for(const [k,next] of keys){let i=near.indexOf(k);for(;i>=0;i=near.indexOf(k,i+1)){const p=i+Math.max(0,at-14),e=p+k.length;if(at<p||at>=e+(next?1:0)||next&&!next.includes(text[e]||"。"))continue;
   const kanji=KANJI.test(k),whole=!cut||cut.has(p)&&(next||cut.has(e));
   /* Letters without kanji belong to many words by chance: only whole words count. */
   if(!kanji&&(!whole||k.length<2||LOOSE.has(k)))continue;hits.push({v,n:k.length+(next?.9:0)+(whole?lang==="zh"?20:.5:0)});}}}
 const all=best(hits);let a=at,b=at;if(KANJI.test(text[at]||"")){while(KANJI.test(text[a-1]||""))a--;while(KANJI.test(text[b+1]||""))b++;}/* Kana that is no entry is mostly grammar: nothing is shown for it. */else if(!all.length)return {tok:""};
 return {tok:text.slice(a,b+1),all};
}
/* What stands at a place in a text: {tok: the letters, all: the entries it can be}. */
function find(lang,text,at,list){
 if(lang==="en")return english(text,at,list);if(lang==="ja"||lang==="zh")return dense(lang,text,at,list);
 const g=c=>/[가-힣A-Za-z0-9]/.test(c||"");if(!g(text[at]))return {tok:""};let a=at,b=at;while(g(text[a-1]))a--;while(g(text[b+1]))b++;const tok=text.slice(a,b+1);return {tok,all:korean(tok,list)};
}
/* ---------- the dictionary: tap/<lang>.txt, made by tap/build.cjs, fetched at the first tap ---------- */
const books={};
const book=(lang,g)=>{const f=lang==="ko"?"ko-"+g:lang;return books[f]??=fetch("tap/"+f+".txt").then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>t.trim().split("\n").slice(1).map(l=>{const [w,r,k]=l.split("\t");return {w,r,k};})).catch(()=>{delete books[f];return [];});};
/* ---------- where was it tapped ---------- */
/* The text of an element without furigana, and the place of the tap in it. */
function place(el,x,y){
 const r=document.caretPositionFromPoint?.(x,y),q=r?null:document.caretRangeFromPoint?.(x,y);let node=r?r.offsetNode:q?.startContainer,off=r?r.offset:q?.startOffset;if(!node||node.nodeType!==3||!el.contains(node))return null;
 const rt=node.parentElement.closest("rt");if(rt){const w=document.createTreeWalker(rt.parentElement,NodeFilter.SHOW_TEXT);node=w.nextNode();off=0;}
 /* A tap beside the text belongs to no word. */
 const box=document.createRange();box.selectNodeContents(rt?rt.parentElement:node);if(![...box.getClientRects()].some(b=>x>=b.left-3&&x<=b.right+3&&y>=b.top-6&&y<=b.bottom+6))return null;
 let text="",at=-1;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest("rt,rp"))continue;if(n===node){at=text.length+Math.min(off,n.data.length);/* the caret may stand after the tapped letter */if(off>0){const c=document.createRange();c.setStart(n,off-1);c.setEnd(n,off);const b=c.getBoundingClientRect();if(x>=b.left&&x<=b.right&&y>=b.top-6&&y<=b.bottom+6)at--;}}text+=n.data;}
 return at<0?null:{text,at};
}
/* ---------- the card ---------- */
let card=null,shown="",turn=0,top0=0;
const close=()=>{turn++;card?.remove();card=null;shown="";};
/* One entry: the word, its reading and meaning, a button to hear it and one to keep it for review. */
function wordRow(lang,v){const g=lang==="ko"?B().glossLang():"ko",tag=g==="zh"?"zh-CN":g;return '<div class="tw-word"><div class="grow"><b lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+esc(v.w)+'</b>'+(v.r&&v.r!==v.w?' <small translate="no" lang="'+(lang==="zh"?"zh-Latn":ATTR[lang])+'">'+esc(v.r)+'</small>':'')+'<p'+(lang==="ko"?' lang="'+tag+'"':'')+'>'+esc(v.k)+'</p></div>'+(globalThis.PolyglotPic?.word(lang,v.w,v.k)||"")+'<button type="button" class="round" data-hub-say="'+attr(v.w)+'" data-hub-lang="'+lang+'" aria-label="듣기" title="듣기">'+ic("volume",16)+'</button>'+bookmarkButton(v.w,v.r||"",v.k,lang)+'</div>';}
function open(lang,f,x,y){
 close();shown=f.tok;top0=scrollY;card=document.createElement("div");card.className="tw";card.setAttribute("role","dialog");card.setAttribute("aria-label","단어 뜻");
 card.innerHTML=f.all.length?f.all.map(v=>wordRow(lang,v)).join("")
  :'<div class="tw-word"><div class="grow"><b lang="'+ATTR[lang]+'" translate="no" data-no-furi>'+esc(f.tok)+'</b><p>단어장에 없는 말입니다.</p></div></div>';
 document.body.append(card);const w=card.offsetWidth,h=card.offsetHeight,vw=document.documentElement.clientWidth;card.style.left=Math.max(10,Math.min(vw-w-10,x-w/2))+"px";const up=y-h-18;card.style.top=(up>70?up:y+22)+"px";
}
/* Pressing anywhere else puts the card away (a tap on empty space is no click on an iPhone); the same word again only closes it. */
let before="";document.addEventListener("pointerdown",e=>{before=card?shown:"";if(card&&!card.contains(e.target))close();},true);
document.addEventListener("click",async e=>{
 if(card&&card.contains(e.target))return;
 let el=e.target.closest?.(WHERE);for(let up;up=el?.parentElement.closest(WHERE);)el=up;if(el&&el.lang.slice(0,2)!==currentLang(currentRoute))el=null;if(!el||String(getSelection()||"").trim()||e.target.closest("button,a")){if(card)close();return;}
 const lang=currentLang(currentRoute),[page,,level]=location.hash.replace(/^#\/?/,"").split("/"),bk=page==="book"&&B()?.data(lang,level),p=ATTR[lang]&&place(el,e.clientX,e.clientY),was=before;close();if(!p)return;
 const x=e.clientX,y=e.clientY,now=turn,more=await book(lang,lang==="ko"?B().glossLang():"");if(now!==turn)return;
 const f=find(lang,p.text,p.at,[...(bk?.units||[]).flatMap(u=>u.vocab),...more]);if(!f.tok||f.tok===was||!/\p{L}/u.test(f.tok))return;
 /* "A:" names a speaker; letters in a Korean, Japanese or Chinese text are names. */
 if(/^[A-Za-z]$/.test(f.tok)&&/^\s*[:：]/.test(p.text.slice(p.at+1))||lang!=="en"&&!f.all.length&&/^[A-Za-z]+$/.test(f.tok))return;
 open(lang,f,x,y);try{localStorage.setItem("polyglot-tap","1");}catch{}document.querySelectorAll(".tw-tip").forEach(t=>t.remove());
});
addEventListener("scroll",()=>{if(card&&Math.abs(scrollY-top0)>16)close();},{passive:true});addEventListener("hashchange",()=>{if(card)close();});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&card)close();});
/* What was typed in the search box: a word of the language (in any form), its reading, or a meaning. */
async function look(lang,q,max=4){
 q=q.trim();if(!q||q.length>30)return "";const l=await book(lang,lang==="ko"?B().glossLang():""),low=q.toLowerCase(),out=[],add=v=>{if(v&&out.length<max&&!out.includes(v))out.push(v);};
 const heads=v=>v.h??=v.k.toLowerCase().replace(/\([^)]*\)/g,"").split(/[;,/、，；]/).map(x=>x.replace(/^to /,"").replace(/[~～]/g,"").trim());
 l.forEach(v=>bare(v).toLowerCase()===low&&add(v));if(!/\s/.test(q)&&(lang==="ko"?/^[가-힣]+$/:lang==="en"?/^[a-z'’-]+$/i:/^[ぁ-んァ-ヶー一-鿿々]+$/).test(q))(find(lang,q,0,l).all||[]).filter(v=>lang!=="ja"&&lang!=="zh"||bare(v).length>=q.length-3).forEach(add);
 l.forEach(v=>v.r&&(v.r===q||v.r.normalize("NFD").replace(/[\u0300-\u036f\s]/g,"").toLowerCase()===low)&&add(v));l.forEach(v=>heads(v).includes(low)&&add(v));if(q.length>1&&!out.length)l.forEach(v=>bare(v).toLowerCase().startsWith(low)&&add(v));
 return out.map(v=>wordRow(lang,v)).join("");
}
/* One line that tells about it, until a word has been looked up once. */
const KEY="polyglot-tap";const used=()=>{try{return !!localStorage.getItem(KEY);}catch{return false;}};
const tip=()=>used()?"":'<p class="tw-tip">단어를 누르면 뜻이 나옵니다.</p>';
globalThis.PolyglotTap={find,korean,verb,tip,look};
})();
