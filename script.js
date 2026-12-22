/* Script basics: the first thing each language is learned from.
   Route #script/<lang>/<section>. Every section has a chart with audio, and every language has
   a quiz (see → pick, hear → pick) and a tracing pad. Best quiz scores are kept on this device. */
"use strict";
(()=>{
const D=()=>globalThis.PolyglotScriptData||{};
PATHS.letters='<path d="M4 19 9 5l5 14M5.8 14h6.4"/><path d="M15.5 10.5c.6-1 1.5-1.5 2.7-1.5 1.8 0 2.8 1 2.8 2.8V19m0-4.6c-.9-.6-1.9-.9-3-.9-1.8 0-3 .9-3 2.4s1.1 2.5 2.7 2.5c1.4 0 2.5-.6 3.3-1.6"/>';
const VOICE={ja:"ja-JP",ko:"ko-KR",en:"en-US",zh:"zh-CN"};
const ATTR={ja:"ja",ko:"ko",en:"en",zh:"zh-CN"};
const KEY="pg-script-v1";
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch{return {};}};
const save=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));}catch{}};
const sp=s=>String(s).replace(/_/g," ");
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ---------- speech ---------- */
function say(text,lang){
 if(!text)return;
 if(!("speechSynthesis" in window)){toast("이 브라우저에서는 음성 재생을 지원하지 않습니다.");return;}
 stopSpeech();
 const tag=VOICE[lang]||lang,voices=speechSynthesis.getVoices();
 const v=voices.find(x=>x.lang.replace("_","-").toLowerCase()===tag.toLowerCase())||voices.find(x=>x.lang.toLowerCase().startsWith(tag.slice(0,2)));
 const u=new SpeechSynthesisUtterance(text);u.lang=tag;if(v)u.voice=v;u.rate=speechRate();
 speechSynthesis.speak(u);
}
const sayBtn=(text,lang,label="듣기")=>'<button type="button" class="round sc-say" data-sc-say="'+attr(text)+'" data-sc-lang="'+lang+'" aria-label="'+attr(label)+'" title="'+attr(label)+'">'+ic("volume",15)+'</button>';

/* ---------- small building blocks ---------- */
/* A chart cell: big glyph, its sound, and an optional example; pressing it reads the glyph and example aloud. */
function cell(lang,glyph,sound,ex,meaning,speech,extra=""){
 if(!glyph)return '<span class="sc-cell blank" aria-hidden="true"></span>';
 return '<button type="button" class="sc-cell'+extra+'" data-sc-say="'+attr(speech||glyph)+'" data-sc-lang="'+lang+'" aria-label="'+attr(glyph+" "+sound+" 듣기")+'"><b lang="'+ATTR[lang]+'">'+esc(glyph)+'</b><small>'+esc(sound)+'</small>'+(ex&&ex!=="-"?'<em><span lang="'+ATTR[lang]+'">'+esc(sp(ex))+'</span>'+(meaning?' · '+esc(sp(meaning)):'')+'</em>':'')+'</button>';
}
const grid=(cols,html,cls="")=>'<div class="sc-grid'+(cls?" "+cls:"")+'" style="--cols:'+cols+'">'+html+'</div>';
const card=(title,body,sub="")=>'<section class="panel sc-panel"><div class="sc-panel-head"><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+body+'</section>';
/* Rule cards: a title, an explanation and spoken examples. */
function rules(lang,list,enText=false){
 return '<div class="sc-rules">'+list.map(r=>'<article class="sc-rule"><h3>'+esc(r.t)+'</h3><p'+(enText?' lang="en"':'')+'>'+esc(r.d)+'</p><ul>'+r.ex.map(([w,m])=>'<li>'+sayBtn(w.split(/[\s/→·]+/).filter(x=>!/^[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+$/.test(x)||lang==="en").join(" ")||w,lang)+'<b lang="'+ATTR[lang]+'">'+esc(w)+'</b><span'+(enText?' lang="en"':'')+'>'+esc(m)+'</span></li>').join("")+'</ul></article>').join("")+'</div>';
}

/* ---------- per-language sections ---------- */
const TOP={
 ja:{name:"히라가나·가타카나",sub:"일본어의 기본 문자 두 가지를 50음도 표, 탁음·요음, 발음 규칙, 퀴즈와 쓰기 연습으로 익혀요."},
 ko:{name:"한글",sub:"Learn Hangul: consonants, vowels, final consonants, how syllable blocks are built and the main sound rules, with audio, quizzes and tracing."},
 en:{name:"알파벳·파닉스",sub:"알파벳 26자의 이름과 소리, 파닉스 규칙, 한국어 화자가 헷갈리는 발음까지 듣고 따라 하며 익혀요."},
 zh:{name:"병음·성조·필획",sub:"중국어 발음 표기인 병음(성모·운모)과 네 가지 성조, 한자의 기본 필획·필순·부수를 익혀요."}
};
const SECTIONS={
 ja:[["hira","히라가나"],["kata","가타카나"],["sounds","탁음·요음"],["rules","발음 규칙"],["quiz","퀴즈"],["write","쓰기 연습"]],
 ko:[["consonants","Consonants 자음"],["vowels","Vowels 모음"],["final","Final 받침"],["build","Build 음절 만들기"],["rules","Sound rules 발음 규칙"],["quiz","Quiz 퀴즈"],["write","Writing 쓰기"]],
 en:[["abc","알파벳"],["phonics","파닉스"],["pairs","헷갈리는 발음"],["quiz","퀴즈"],["write","쓰기 연습"]],
 zh:[["tones","성조"],["initials","성모"],["finals","운모"],["rules","표기·변조 규칙"],["strokes","필획·부수"],["quiz","퀴즈"],["write","쓰기 연습"]]
};

function gojuon(set){
 const d=D(),src=set==="kata"?d.KATA:d.HIRA,by=Object.fromEntries(d.HIRA.map((r,i)=>[r[0],src[i]]));
 return d.GOJUON.map(row=>Array.from(row.padEnd(5,"_")).map(ch=>{const r=by[ch];return ch==="_"||!r?cell("ja"):cell("ja",r[0],r[1],r[2],r[3],r[0]+"、"+(r[2]!=="-"&&!r[2].startsWith("(")?sp(r[2]):""));}).join("")).join("");
}
const toKata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
function jaSection(sec){
 const d=D();
 if(sec==="hira"||sec==="kata"){
  const k=sec==="kata";
  return card((k?"가타카나":"히라가나")+" 50음도",grid(5,gojuon(sec),"sc-kana"),"글자를 누르면 글자와 예시 단어를 읽어 줍니다. 가로줄은 같은 자음, 세로줄은 같은 모음(아·이·우·에·오)입니다.")+
   card("이렇게 익혀요",'<ol class="sc-steps">'+(k?["가타카나는 외래어, 외국 이름, 의성어, 강조에 씁니다. 히라가나와 소리가 같고 모양만 다릅니다.","장음은 ー로 씁니다(コーヒー). 히라가나에 없는 ファ·ティ 같은 조합은 '탁음·요음' 탭에서 확인하세요.","シ·ツ, ソ·ン처럼 닮은 글자는 '발음 규칙' 탭의 설명을 보고 구별하세요."]:["あ행(모음)부터 한 줄씩, 소리 내어 읽으며 익히세요.","글자를 볼 때 예시 단어를 함께 떠올리면 오래 기억됩니다.","한 줄을 익히면 퀴즈 탭에서 '글자 보고 소리 고르기'로 확인하세요."]).map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol>');
 }
 if(sec==="sounds"){
  const dk=d.DAKU.map(r=>r.map(([g,s])=>cell("ja",g,s,"","",g)).join("")).join("");
  const yo=d.YOON.map(r=>r.map(([g,s])=>cell("ja",g,s,"","",g)).join("")).join("");
  const ex=d.KATA_EXT.map(r=>cell("ja",r[0],r[1],r[2],r[3],r[2])).join("");
  return card("탁음·반탁음",grid(5,dk,"sc-kana")+'<div class="sc-kata-row">'+grid(5,d.DAKU.map(r=>r.map(([g,s])=>cell("ja",toKata(g),s,"","",toKata(g))).join("")).join(""),"sc-kana")+'</div>',"점 두 개(゛)를 찍으면 탁음, 동그라미(゜)를 붙이면 반탁음이 됩니다. か→が, は→ば→ぱ. 아래 줄은 같은 소리의 가타카나입니다.")+
   card("요음",grid(3,yo,"sc-kana sc-wide"),"い단 글자(き·し·ち…) 뒤에 작은 ゃ·ゅ·ょ를 붙여 한 박자로 읽습니다. 가타카나도 같은 방식입니다(キャ·シュ·チョ).")+
   card("외래어용 가타카나 조합",grid(4,ex,"sc-kana sc-wide"),"외국어 소리를 옮기기 위해 작은 ァ·ィ·ゥ·ェ·ォ를 붙인 조합입니다.");
 }
 if(sec==="rules")return card("발음 규칙",rules("ja",d.JA_RULES),"글자만으로는 알 수 없는 박자와 소리 변화를 정리했습니다.");
 return "";
}
const JAMO_I="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ",JAMO_V="ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ",JAMO_F=" ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const ROM_I=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
const ROM_V=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
const ROM_F=["","k","k","k","n","n","n","t","l","k","m","l","l","l","p","l","m","p","p","t","t","ng","t","t","k","t","p","t"];
const syl=(i,v,f=0)=>String.fromCharCode(0xAC00+(i*21+v)*28+f);
let build={i:0,v:0,f:0};
function koSection(sec){
 const d=D();
 if(sec==="consonants"){
  const c=d.KO_CONS.map(r=>cell("ko",r[0],r[1]+" · "+r[2],r[3],r[4],r[2]+". "+r[3])).join("");
  const dd=d.KO_DOUBLE.map(r=>cell("ko",r[0],r[1]+" · "+r[2],r[3],r[4],r[2]+". "+r[3])).join("");
  return card("Basic consonants 기본 자음",grid(7,c,"sc-ko"),"14 basic consonants. Their shapes copy the mouth: ㄱ the tongue touching the back of the mouth, ㄴ the tongue touching the gums, ㅁ the closed lips, ㅅ the teeth, ㅇ the throat. Press a letter to hear its name and an example word.")+
   card("Aspirated and tense 격음·경음",'<p class="sc-note" lang="en">Three-way contrast: plain ㄱ ㄷ ㅂ ㅈ (soft), aspirated ㅋ ㅌ ㅍ ㅊ (a strong puff of air) and tense ㄲ ㄸ ㅃ ㅉ ㅆ (tight throat, no air). Hold a paper in front of your mouth: it moves only for the aspirated ones.</p>'+grid(5,dd,"sc-ko"));
 }
 if(sec==="vowels"){
  const v=d.KO_VOW.map(r=>cell("ko",r[0],r[1],r[3],r[4],r[2]+". "+r[3])).join("");
  const v2=d.KO_VOW2.map(r=>cell("ko",r[0],r[1],r[3],r[4],r[2]+". "+r[3])).join("");
  return card("Basic vowels 기본 모음",grid(5,v,"sc-ko"),"Vowels are built from three ideas: heaven (a dot, now a short stroke), earth (ㅡ) and person (ㅣ). Adding a second short stroke adds a y-sound: ㅏ a → ㅑ ya. A vowel is always written with a consonant; the silent ㅇ fills the empty spot: 아, 오.")+
   card("Compound vowels 이중 모음",grid(4,v2,"sc-ko"),"Combined vowels. In everyday speech ㅐ and ㅔ sound almost the same, and so do ㅙ ㅚ ㅞ.");
 }
 if(sec==="final"){
  const rows=d.KO_FINAL.map(r=>'<tr><td>'+sayBtn(r[3].split(" · ")[0],"ko")+'<b lang="ko">'+esc(r[0])+'</b></td><td>['+esc(r[1])+']</td><td lang="ko">'+esc(r[2])+'</td><td><span lang="ko">'+esc(r[3])+'</span><small lang="en">'+esc(r[4])+'</small></td></tr>').join("");
  return card("Final consonants 받침",'<p class="sc-note" lang="en">A consonant at the bottom of a syllable block is a 받침. However it is written, it is pronounced as one of only seven sounds, and the sound is not released.</p><div class="sc-table-wrap"><table class="sc-table"><thead><tr><th>Sound</th><th>Roman</th><th>Written as</th><th>Examples</th></tr></thead><tbody>'+rows+'</tbody></table></div>');
 }
 if(sec==="build"){
  const s=syl(build.i,build.v,build.f),rom=ROM_I[build.i]+ROM_V[build.v]+ROM_F[build.f];
  const pick=(name,list,cur)=>'<div class="sc-pick"><span lang="en">'+name+'</span><div>'+Array.from(list).map((j,n)=>'<button type="button" class="'+(n===cur?"on":"")+'" data-sc-build="'+name.split(" ")[0].toLowerCase()+':'+n+'" lang="ko">'+(j===" "?"—":j)+'</button>').join("")+'</div></div>';
  return card("Build a syllable 음절 만들기",'<div class="sc-builder"><div class="sc-block"><b lang="ko">'+s+'</b><small>'+esc(rom)+'</small>'+sayBtn(s,"ko","Listen")+'</div><div class="sc-picks">'+pick("Initial consonant",JAMO_I,build.i)+pick("Vowel",JAMO_V,build.v)+pick("Final consonant",JAMO_F,build.f)+'</div></div>',"Every Korean syllable is a block: initial consonant + vowel (+ optional final consonant). Pick the parts and listen.")+
   card("Stroke order 쓰는 순서",'<p class="sc-note" lang="en">'+esc(d.KO_STROKE)+'</p>');
 }
 if(sec==="rules")return card("Sound rules 발음 규칙",rules("ko",d.KO_RULES,true),"Korean is written by meaning, so some letters change sound next to others. The pronunciation is in [brackets].");
 return "";
}
function enSection(sec){
 const d=D();
 if(sec==="abc"){
  const c=d.EN_ABC.map(r=>cell("en",r[0]+" "+r[0].toLowerCase(),r[1]+" "+r[2],r[3],r[4],r[0]+". "+r[3])).join("");
  return card("알파벳 26자",grid(6,c,"sc-en"),"글자를 누르면 알파벳 이름과 예시 단어를 읽어 줍니다. 글자 이름(에이)과 단어 속 소리(/æ/)가 다르다는 점에 주의하세요. 모음 글자는 A·E·I·O·U 다섯 개입니다.");
 }
 if(sec==="phonics")return card("파닉스 규칙",rules("en",d.EN_PHONICS),"철자를 보고 소리를 짐작하는 규칙입니다. 예외도 있지만 대부분의 기초 단어에 통합니다.");
 if(sec==="pairs")return card("한국어 화자가 헷갈리는 발음",'<div class="sc-pairs">'+d.EN_PAIRS.map(p=>'<article class="sc-pair"><h3>'+esc(p[0])+'</h3><div><button type="button" data-sc-say="'+attr(p[1])+'" data-sc-lang="en">'+ic("volume",14)+'<b lang="en">'+esc(p[1])+'</b><small>'+esc(p[3])+'</small></button><button type="button" data-sc-say="'+attr(p[2])+'" data-sc-lang="en">'+ic("volume",14)+'<b lang="en">'+esc(p[2])+'</b><small>'+esc(p[4])+'</small></button></div><p>'+esc(p[5])+'</p></article>').join("")+'</div>',"두 단어를 번갈아 들으며 차이를 느껴 보고, 퀴즈 탭의 '듣고 단어 고르기'로 확인하세요.");
 return "";
}
function zhSection(sec){
 const d=D();
 if(sec==="tones"){
  const t=d.ZH_TONES.map(r=>'<button type="button" class="sc-tone tone-'+r[0]+'" data-sc-say="'+attr(r[2])+'" data-sc-lang="zh"><svg viewBox="0 0 60 40" aria-hidden="true"><path d="'+({1:"M8 8H52",2:"M8 24 52 6",3:"M8 18 26 34 52 12",4:"M8 6 52 34",0:"M26 22h8"})[r[0]]+'"/></svg><b lang="zh-CN">'+esc(r[2])+'</b><span>'+esc(r[3])+'</span><small>'+esc(r[0]==="0"?"경성":r[0]+"성")+' · '+esc(r[4])+'</small><em>'+esc(r[5])+'</em></button>').join("");
  return card("네 가지 성조와 경성",'<div class="sc-tones">'+t+'</div>',"같은 ma도 성조에 따라 뜻이 완전히 달라집니다. 각 칸을 눌러 들어 보고 손으로 높낮이를 그리며 따라 하세요.");
 }
 if(sec==="initials"){
  const by=Object.fromEntries(d.ZH_INIT.map(r=>[r[0],r]));
  return card("성모 21개",d.ZH_INIT_GROUPS.map(([g,list])=>'<h3 class="sc-sub">'+esc(g)+'</h3>'+grid(4,list.split(" ").map(k=>{const r=by[k];return cell("zh",r[0],r[2]+" "+r[1],r[1],r[3],r[1]);}).join(""),"sc-zh")).join(""),"음절 앞에 오는 자음입니다. 혓바닥소리 j·q·x와 권설음 zh·ch·sh·r은 한국어에 없는 소리라 특히 자주 들어 보세요.");
 }
 if(sec==="finals")return card("운모",grid(5,d.ZH_FINAL.map(r=>cell("zh",r[0],r[2]+" "+r[1],r[1],r[3],r[1])).join(""),"sc-zh"),"음절의 모음 부분입니다. ü는 입술을 '우'처럼 둥글게 하고 '이'를 발음합니다. -n은 혀끝을 붙이고, -ng는 혀뿌리를 올려 냅니다.");
 if(sec==="rules")return card("표기·변조 규칙",rules("zh",d.ZH_RULES),"병음을 쓰는 규칙과, 이어 읽을 때 성조가 바뀌는 규칙입니다.");
 if(sec==="strokes"){
  const st=d.ZH_STROKES.map(r=>cell("zh",r[0],r[1]+" "+r[2],r[4],r[3],r[4])).join("");
  const od='<ol class="sc-order">'+d.ZH_ORDER.map(([t,c])=>'<li><b lang="zh-CN">'+esc(c)+'</b><span>'+esc(t)+'</span></li>').join("")+'</ol>';
  const rd=d.ZH_RAD.map(r=>cell("zh",r[0],r[1],r[2]+" "+r[3],"",r[2])).join("");
  return card("기본 필획 8가지",grid(4,st,"sc-zh"),"모든 한자는 이 여덟 가지 획의 조합입니다. 예시 한자에서 그 획을 찾아보세요.")+card("필순 규칙",od,"획을 쓰는 순서의 기본 원칙입니다.")+card("자주 쓰는 부수 20",grid(5,rd,"sc-zh"),"부수는 뜻을 알려 주는 부분입니다. 氵가 있으면 물과, 扌가 있으면 손과 관련된 글자가 많습니다.");
 }
 return "";
}

/* ---------- quiz ---------- */
const toneOf=p=>/[āēīōūǖ]/.test(p)?"1":/[áéíóúǘ]/.test(p)?"2":/[ǎěǐǒǔǚ]/.test(p)?"3":/[àèìòùǜ]/.test(p)?"4":"0";
const POOLS={
 ja:[["hira-read","히라가나: 글자 보고 소리 고르기"],["kata-read","가타카나: 글자 보고 소리 고르기"],["hira-hear","히라가나: 듣고 글자 고르기"],["kata-hear","가타카나: 듣고 글자 고르기"],["mix","히라가나 ↔ 가타카나 짝 찾기"]],
 ko:[["cons","Consonants: letter → sound"],["vowels","Vowels: letter → sound"],["syll-read","Syllables: read the block"],["syll-hear","Syllables: listen and pick"]],
 en:[["case","대문자 ↔ 소문자 짝 찾기"],["first","단어 듣고 첫 글자 고르기"],["pairs","듣고 단어 고르기 (헷갈리는 발음)"]],
 zh:[["tone","듣고 성조 고르기"],["pinyin","한자 보고 병음 고르기"],["radical","부수 보고 뜻 고르기"]]
};
/* Each item: prompt (shown), say (spoken), answer, choices pool, and the language of prompt/options. */
function items(lang,pool){
 const d=D();
 if(lang==="ja"){
  const basic=(s)=>(s==="kata"?d.KATA:d.HIRA).filter(r=>r[0]!=="を"&&r[0]!=="ヲ");
  if(pool==="mix"){const h=d.HIRA.filter(r=>r[0]!=="を");return h.map((r,i)=>({show:r[0],ans:d.KATA[d.HIRA.indexOf(r)][0],say:r[0],all:d.KATA.filter(x=>x[0]!=="ヲ").map(x=>x[0]),optLang:"ja",showLang:"ja"}));}
  const set=pool.startsWith("kata")?"kata":"hira",list=basic(set);
  if(pool.endsWith("read"))return list.map(r=>({show:r[0],ans:r[1],say:r[0],all:list.map(x=>x[1]),showLang:"ja"}));
  return list.map(r=>({hear:true,ans:r[0],say:r[0],all:list.map(x=>x[0]),optLang:"ja",same:x=>list.find(y=>y[0]===x)?.[1]===r[1]}));
 }
 if(lang==="ko"){
  if(pool==="cons"){const l=d.KO_CONS.concat(d.KO_DOUBLE);return l.map(r=>({show:r[0],ans:r[1],say:r[2],all:l.map(x=>x[1]),showLang:"ko"}));}
  if(pool==="vowels"){const l=d.KO_VOW.concat(d.KO_VOW2);return l.map(r=>({show:r[0],ans:r[1],say:r[2],all:l.map(x=>x[1]),showLang:"ko"}));}
  const I=[0,2,3,5,6,7,9,11,12,14,15,16,17,18],V=[0,2,4,6,8,12,13,17,18,20,1,5];
  const out=[];I.forEach(i=>V.forEach(v=>out.push({g:syl(i,v),r:(ROM_I[i]||"")+ROM_V[v]})));
  const fix=x=>x.r||"";
  if(pool==="syll-read")return out.map(o=>({show:o.g,ans:fix(o),say:o.g,all:out.map(fix),showLang:"ko"}));
  return out.map(o=>({hear:true,ans:o.g,say:o.g,all:out.map(x=>x.g),optLang:"ko"}));
 }
 if(lang==="en"){
  if(pool==="case")return d.EN_ABC.map(r=>({show:r[0],ans:r[0].toLowerCase(),say:r[0],all:d.EN_ABC.map(x=>x[0].toLowerCase()),showLang:"en",optLang:"en"}));
  if(pool==="first")return d.EN_ABC.filter(r=>!["X"].includes(r[0])).map(r=>({hear:true,ans:r[0],say:r[3],all:d.EN_ABC.map(x=>x[0]),optLang:"en",note:r[3]+" · "+r[4]}));
  const words=d.EN_PAIRS.flatMap(p=>[[p[1],p[2],p[3]],[p[2],p[1],p[4]]]);
  return words.map(([w,partner,m])=>({hear:true,ans:w,say:w,fixed:[w,partner],all:words.map(x=>x[0]),optLang:"en",note:w+" · "+m}));
 }
 if(lang==="zh"){
  const ex=d.ZH_INIT.concat(d.ZH_FINAL).map(r=>({c:r[1],p:r[2],m:r[3]}));
  const uniq=[];ex.forEach(e=>{if(!uniq.find(u=>u.c===e.c))uniq.push(e);});
  if(pool==="tone")return uniq.map(e=>({hear:true,ans:toneOf(e.p)+"성",say:e.c,fixed:["1성","2성","3성","4성"],all:["1성","2성","3성","4성"],note:e.c+" "+e.p+" · "+e.m}));
  if(pool==="pinyin")return uniq.map(e=>({show:e.c,ans:e.p,say:e.c,all:uniq.map(x=>x.p),showLang:"zh-CN",note:e.m}));
  return d.ZH_RAD.map(r=>({show:r[0],ans:r[1],say:r[2],all:d.ZH_RAD.map(x=>x[1]),showLang:"zh-CN",note:r[2]+" "+r[3]}));
 }
 return [];
}
let quiz=null;
function startQuiz(lang,pool){
 const all=shuffle(items(lang,pool)).slice(0,10);
 quiz={lang,pool,i:0,score:0,picked:-1,qs:all.map(q=>{
  let opts;
  if(q.fixed&&q.fixed.length>=4)opts=q.fixed.slice();
  else{
   const base=q.fixed?q.fixed.slice():[q.ans];
   const others=shuffle([...new Set(q.all)].filter(x=>!base.includes(x)&&!(q.same&&q.same(x))&&x!==q.ans));
   opts=base.concat(others.slice(0,4-base.length));
  }
  return {...q,opts:q.fixed&&q.fixed.length>=4?opts:shuffle(opts)};
 })};
}
/* A wrong choice: the letter or word it really belongs to, with its sound. */
function pickedNote(lang,q){
 const o=q.opts[quiz.picked],y=o!==q.ans&&items(lang,quiz.pool).find(y=>y.ans===o);if(!y)return "";
 const t=[y.show,y.note].filter(Boolean).join(" · ");
 return '<span class="why"><b>'+(lang==="ko"?"Your answer":"<span>고른 답</span>")+' <span translate="no">'+esc(o)+'</span></b><span translate="no">'+esc(t)+(y.say?sayBtn(y.say,lang):'')+'</span></span>';
}
function quizView(lang){
 const best=load()[lang]||{};
 if(!quiz||quiz.lang!==lang)return card(lang==="ko"?"Quiz 퀴즈":"퀴즈 고르기",'<div class="sc-pools">'+POOLS[lang].map(([id,t])=>'<button type="button" class="sc-pool" data-sc-quiz="'+id+'"><b'+(lang==="ko"?' lang="en"':'')+'>'+esc(t)+'</b><small>'+(best[id]!=null?(lang==="ko"?"Best ":"최고 ")+best[id]+" / 10":(lang==="ko"?"10 questions":"10문제"))+'</small>'+ic("chev",15)+'</button>').join("")+'</div>',lang==="ko"?"Each quiz has 10 random questions. Your best score is saved on this device.":"10문제씩 무작위로 나옵니다. 최고 점수는 이 기기에 저장됩니다.");
 const q=quiz.qs[quiz.i],done=quiz.i>=quiz.qs.length;
 const title=POOLS[lang].find(p=>p[0]===quiz.pool)?.[1]||"";
 if(done){
  return card(title,'<div class="sc-result"><b>'+quiz.score+' / '+quiz.qs.length+'</b><p>'+(quiz.score>=9?(lang==="ko"?"Excellent!":"아주 잘했어요!"):quiz.score>=6?(lang==="ko"?"Good — try once more.":"좋아요. 한 번 더 해 볼까요?"):(lang==="ko"?"Review the chart and try again.":"표를 다시 보고 도전해 보세요."))+'</p><div class="sc-row"><button type="button" class="btn primary" data-sc-quiz="'+quiz.pool+'">'+(lang==="ko"?"Try again":"다시 풀기")+'</button><button type="button" class="btn" data-sc-quiz="">'+(lang==="ko"?"Other quizzes":"다른 퀴즈")+'</button></div></div>');
 }
 const answered=quiz.picked>=0;
 const prompt=q.hear?'<button type="button" class="sc-hear" data-sc-say="'+attr(q.say)+'" data-sc-lang="'+lang+'">'+ic("volume",28)+'<span>'+(lang==="ko"?"Play again":"다시 듣기")+'</span></button>':'<div class="sc-prompt" lang="'+(q.showLang||ATTR[lang])+'">'+esc(q.show)+'</div>';
 const opts=q.opts.map((o,n)=>{const right=o===q.ans,cls=answered?(right?" correct":n===quiz.picked?" wrong":""):"";return '<button type="button" class="sc-opt'+cls+'" data-sc-pick="'+n+'" '+(answered?"disabled":"")+(q.optLang?' lang="'+ATTR[q.optLang]+'"':'')+'>'+esc(o)+'</button>';}).join("");
 return card(title,'<div class="sc-quiz"><div class="sc-qtop"><span>'+(quiz.i+1)+' / '+quiz.qs.length+'</span><span>'+(lang==="ko"?"Score ":"점수 ")+quiz.score+'</span></div>'+prompt+'<div class="sc-opts">'+opts+'</div>'+(answered?'<div class="sc-feedback '+(q.opts[quiz.picked]===q.ans?"good":"bad")+'">'+(q.opts[quiz.picked]===q.ans?(lang==="ko"?"Correct!":"정답입니다!"):(lang==="ko"?"Answer: ":"정답: ")+'<b>'+esc(q.ans)+'</b>')+(q.note?' <span>· '+esc(q.note)+'</span>':'')+(q.show&&q.say?sayBtn(q.say,lang):'')+pickedNote(lang,q)+'<button type="button" class="btn primary" data-sc-next>'+(lang==="ko"?"Next":"다음")+'</button></div>':'')+'</div>');
}

/* ---------- tracing pad ---------- */
const WRITE={
 ja:()=>[["히라가나",D().HIRA.map(r=>r[0])],["가타카나",D().KATA.map(r=>r[0])]],
 ko:()=>[["Consonants",Array.from("ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ")],["Vowels",Array.from("ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ")],["Syllables","가 나 다 라 마 바 사 아 자 하 한 글 국 말 밥 꽃".split(" ")]],
 en:()=>[["대문자",D().EN_ABC.map(r=>r[0])],["소문자",D().EN_ABC.map(r=>r[0].toLowerCase())]],
 zh:()=>[["기초 한자",D().ZH_WRITE]]
};
let pad={lang:"",set:0,i:0,guide:true};
function writeView(lang){
 if(pad.lang!==lang)pad={lang,set:0,i:0,guide:true};
 const sets=WRITE[lang](),list=sets[pad.set][1],g=list[pad.i%list.length];
 const ko=lang==="ko";
 return card(ko?"Tracing practice 쓰기 연습":"따라 쓰기",'<div class="sc-write"><div class="sc-tabs">'+sets.map(([n],k)=>'<button type="button" class="'+(k===pad.set?"on":"")+'" data-sc-set="'+k+'">'+esc(n)+'</button>').join("")+'</div><div class="sc-pad-wrap"><canvas id="sc-pad" width="560" height="560" data-glyph="'+attr(g)+'" data-lang="'+ATTR[lang]+'" aria-label="'+attr(g+(ko?" tracing pad":" 따라 쓰기 칸"))+'"></canvas></div><div class="sc-row sc-pad-tools"><button type="button" class="btn" data-sc-move="-1">'+ic("left",15)+(ko?"Prev":"이전")+'</button><span class="sc-count"><b lang="'+ATTR[lang]+'">'+esc(g)+'</b> '+((pad.i%list.length)+1)+' / '+list.length+'</span><button type="button" class="btn" data-sc-move="1">'+(ko?"Next":"다음")+ic("arrow",15)+'</button></div><div class="sc-row"><button type="button" class="btn" data-sc-clear>'+(ko?"Clear":"지우기")+'</button><button type="button" class="btn" data-sc-guide>'+(pad.guide?(ko?"Hide guide":"안내 글자 숨기기"):(ko?"Show guide":"안내 글자 보이기"))+'</button>'+sayBtn(g,lang,ko?"Listen":"듣기")+'</div></div>',ko?"Trace the grey letter with your finger or mouse, then hide the guide and write it from memory.":"회색 글자를 손가락이나 마우스로 따라 쓰고, 익숙해지면 안내 글자를 숨기고 써 보세요.");
}
function drawGuide(cv){
 const x=cv.getContext("2d"),w=cv.width;
 x.clearRect(0,0,w,w);x.strokeStyle="#e4ded2";x.lineWidth=2;x.setLineDash([10,10]);
 x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,w);x.moveTo(0,w/2);x.lineTo(w,w/2);x.stroke();x.setLineDash([]);
 if(pad.guide){x.fillStyle="#d9d3c6";x.textAlign="center";x.textBaseline="middle";
  const css=getComputedStyle(document.documentElement),fam=css.getPropertyValue(cv.dataset.lang==="ja"?"--font-ja":cv.dataset.lang==="zh-CN"?"--font-zh":"--font-ko").trim()||"sans-serif";
  const g=cv.dataset.glyph,size=g.length>1&&/[a-z]/i.test(g)?300:400;
  x.font="400 "+size+"px "+fam;x.fillText(g,w/2,w/2+size*0.04);}
}
/* The Hangul page explains Korean in English; with Japanese or Chinese chosen as the explanation language
   (the TOPIK books' choice, else the interface language), its English text is shown in that language. */
const koGl=()=>globalThis.PolyglotBook?.glossLang?.()||"en";
const KO_ATTR={ja:"ja",zh:"zh-CN"};
function koText(t,g){
 const G=globalThis.PolyglotScriptKoGloss||{},hit=x=>G[x]?.[g];
 const lead=t.match(/^\s*/)[0],tail=t.match(/\s*$/)[0],s=t.trim();if(!s)return null;
 if(hit(s))return lead+hit(s)+tail;
 const dot=s.match(/^(·\s*)(.+)$/);if(dot&&hit(dot[2]))return lead+dot[1]+hit(dot[2])+tail;
 if(s.includes(" · ")){let any=false;const parts=s.split(" · ").map(p=>{const q=p.replace(/^·\s*/,"");if(hit(q)){any=true;return p.slice(0,p.length-q.length)+hit(q);}return p;});if(any)return lead+parts.join(" · ")+tail;}
 return null;
}
function koGloss(root){
 const g=koGl();if(g==="en"||!root||!globalThis.PolyglotScriptKoGloss)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let n;while(n=w.nextNode())if(/[A-Za-z]{2,}/.test(n.textContent))nodes.push(n);
 for(const t of nodes){const r=koText(t.textContent,g);if(r==null)continue;t.textContent=r;const el=t.parentElement?.closest('[lang="en"]');if(el)el.setAttribute("lang",KO_ATTR[g]);}
}
function mount(){
 if(/^#script\/ko(\/|$)/.test(location.hash))koGloss(document.querySelector("main"));
 const cv=document.querySelector("#sc-pad");if(!cv)return;
 drawGuide(cv);
 if(document.fonts?.ready)document.fonts.ready.then(()=>drawGuide(cv));
 const x=cv.getContext("2d");let down=false,last=null;
 const at=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
 cv.addEventListener("pointerdown",e=>{down=true;last=at(e);cv.setPointerCapture(e.pointerId);e.preventDefault();});
 cv.addEventListener("pointermove",e=>{if(!down)return;const p=at(e);x.strokeStyle="#b94e38";x.lineWidth=18;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(...last);x.lineTo(...p);x.stroke();last=p;});
 const up=()=>{down=false;last=null;};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
}

/* ---------- page ---------- */
function page(lang,sec){
 if(!SECTIONS[lang])return pageHead("문자 학습","언어를 선택해 주세요.");
 const secs=SECTIONS[lang],cur=secs.some(s=>s[0]===sec)?sec:secs[0][0],top=TOP[lang];
 if(cur!=="quiz"&&quiz?.lang===lang)quiz=null;
 const tabs='<nav class="tabbar sc-nav" aria-label="문자 학습 메뉴">'+secs.map(([id,t])=>'<a href="#script/'+lang+'/'+id+'" class="'+(id===cur?"on":"")+'" '+(id===cur?'aria-current="page"':'')+'>'+esc(t)+'</a>').join("")+'</nav>';
 const body=cur==="quiz"?quizView(lang):cur==="write"?writeView(lang):({ja:jaSection,ko:koSection,en:enSection,zh:zhSection})[lang](cur);
 return '<header class="page-head sc-head"><div><span class="micro">'+esc(LMETA[lang].name)+' · 기초 문자</span><h1>'+esc(top.name)+'</h1><p'+(lang==="ko"?' lang="en"':'')+'>'+esc(top.sub)+'</p></div></header>'+(lang==="ko"&&globalThis.PolyglotBook?.glossPicker?PolyglotBook.glossPicker(""):'')+tabs+'<div class="sc-body">'+body+'</div>';
}
/* A strip for each language home that leads into the script course. */
const STRIP={
 ja:["히라가나·가타카나부터","50음도, 탁음·요음, 퀴즈와 따라 쓰기",["hira","히라가나"],["kata","가타카나"],["quiz","퀴즈"]],
 ko:["Start with Hangul","Consonants, vowels, 받침 and syllable blocks",["consonants","자음"],["vowels","모음"],["build","음절 만들기"]],
 en:["알파벳과 파닉스부터","26자의 이름과 소리, 헷갈리는 발음 구별",["abc","알파벳"],["phonics","파닉스"],["pairs","헷갈리는 발음"]],
 zh:["병음과 성조부터","성모·운모·성조, 기본 필획과 부수",["tones","성조"],["initials","성모"],["strokes","필획"]]
};
function hubStrip(lang){
 const s=STRIP[lang];if(!s)return "";
 const glyph={ja:"あア",ko:"한글",en:"Aa",zh:"mā"}[lang];
 return '<section class="panel sc-strip"><a class="sc-strip-main" href="#script/'+lang+'"><span class="sc-strip-glyph" lang="'+ATTR[lang]+'">'+esc(glyph)+'</span><span><small>기초 문자</small><b'+(lang==="ko"?' lang="en"':'')+'>'+esc(s[0])+'</b><em'+(lang==="ko"?' lang="en"':'')+'>'+esc(s[1])+'</em></span></a><div class="sc-strip-links">'+s.slice(2).map(([id,t])=>'<a href="#script/'+lang+'/'+id+'">'+esc(t)+ic("chev",13)+'</a>').join("")+'</div></section>';
}

/* ---------- events ---------- */
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-sc-say],[data-sc-quiz],[data-sc-pick],[data-sc-next],[data-sc-build],[data-sc-set],[data-sc-move],[data-sc-clear],[data-sc-guide]");
 if(!t)return;
 const route=location.hash.slice(1).split("/"),lang=route[1];
 if(t.dataset.scSay!==undefined){say(t.dataset.scSay,t.dataset.scLang||lang);return;}
 if(t.dataset.scQuiz!==undefined){if(t.dataset.scQuiz){startQuiz(lang,t.dataset.scQuiz);const q=quiz.qs[0];render(false);if(q.hear)setTimeout(()=>say(q.say,lang),250);}else{quiz=null;render(false);}return;}
 if(t.dataset.scPick!==undefined&&quiz&&quiz.picked<0){
  const n=Number(t.dataset.scPick),q=quiz.qs[quiz.i];quiz.picked=n;if(q.opts[n]===q.ans)quiz.score++;
  if(!q.hear)say(q.say,lang);render(false);return;
 }
 if(t.dataset.scNext!==undefined&&quiz){
  quiz.i++;quiz.picked=-1;
  if(quiz.i>=quiz.qs.length){const all=load();all[lang]=all[lang]||{};all[lang][quiz.pool]=Math.max(all[lang][quiz.pool]||0,quiz.score);save(all);}
  render(false);const q=quiz.qs[quiz.i];if(q?.hear)setTimeout(()=>say(q.say,lang),200);return;
 }
 if(t.dataset.scBuild){const [k,n]=t.dataset.scBuild.split(":");build[k==="initial"?"i":k==="vowel"?"v":"f"]=Number(n);render(false);say(syl(build.i,build.v,build.f),"ko");return;}
 if(t.dataset.scSet!==undefined){pad.set=Number(t.dataset.scSet);pad.i=0;render(false);return;}
 if(t.dataset.scMove){const n=WRITE[lang]()[pad.set][1].length;pad.i=(pad.i+Number(t.dataset.scMove)+n)%n;render(false);return;}
 if(t.dataset.scClear!==undefined){const cv=document.querySelector("#sc-pad");if(cv)drawGuide(cv);return;}
 if(t.dataset.scGuide!==undefined){pad.guide=!pad.guide;render(false);}
});

globalThis.PolyglotScript={page,mount,hubStrip,koGloss,say,items,sections:SECTIONS};
})();
