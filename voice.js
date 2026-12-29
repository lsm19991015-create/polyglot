"use strict";
/* Speech for the whole site: picks the most natural voice the device has, gives the speakers of a dialogue different
   voices, and reads long texts sentence by sentence (some browsers stop after about fifteen seconds).
   PolyglotVoice.play(lang, lines, {rate, end, fail, step}) with lines = strings or {s: speaker, t: text}; pick(lang, "m"|"f"|"") = a voice.
   The learner's own choice is kept on the device (voices differ between devices): localStorage "polyglot-voice". */
(()=>{
const KEY="polyglot-voice",TAG={ja:"ja-JP",ko:"ko-KR",en:"en-US",zh:"zh-CN"};
const MALE=/\bmale\b|男|남성|injoon|hyunsu|bongjin|gookmin|minsu|keita|naoki|daichi|otoya|hattori|ichiro|\bguy\b|davis|andrew|brian|christopher|eric|roger|steffan|\balex\b|aaron|\btom\b|david|\bmark\b|daniel|yunxi|yunyang|yunjian|yunxia|yunhao|kangkang|li-?mu|\bevan\b|nathan/i;
const FEMALE=/female|女|여성|sunhi|heami|yuna|suhyun|jimin|yujin|nanami|haruka|ayumi|sayaka|kyoko|o-?ren|\baoi\b|mayu|shiori|jenny|\baria\b|\bava\b|emma|michelle|\bana\b|zira|samantha|allison|susan|nicky|joelle|\bzoe\b|xiaoxiao|xiaoyi|huihui|yaoyao|ting-?ting|yu-?shu|li-?li|google (us english|한국|日本|普通话)/i;
/* Joke and robot voices of macOS, and the thin built-in ones. */
const ODD=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|\bfred\b|eddy|\bflo\b|grandma|grandpa|\breed\b|rocko|sandy|shelley|espeak|compact/i;
const norm=v=>String(v.lang||"").replace("_","-").toLowerCase();
const all=()=>"speechSynthesis" in window?speechSynthesis.getVoices():[];
const saved=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch{return {};}};
function score(v,lang){
 const n=v.name+" "+v.voiceURI;let s=0;
 if(norm(v)===TAG[lang].toLowerCase())s+=20;
 if(/natural|neural/i.test(n))s+=60;else if(/premium/i.test(n))s+=55;else if(/enhanced|siri|고품질|拡張|高品质|增强/i.test(n))s+=45;else if(/google/i.test(n))s+=35;
 if(ODD.test(n))s-=80;return s;
}
/* The voices of a language, best first. Cantonese is not Mandarin. */
const list=lang=>all().filter(v=>norm(v).startsWith(lang)&&!(lang==="zh"&&/hk|yue/.test(norm(v)))).map((v,i)=>[score(v,lang),i,v]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(x=>x[2]);
const sex=v=>{const n=v.name+" "+v.voiceURI;return FEMALE.test(n)?"f":MALE.test(n)?"m":"";};
function pick(lang,who=""){
 const vs=list(lang),own=vs.find(v=>v.voiceURI===saved()[lang]),first=own||vs[0]||null;
 if(!who||!first||sex(first)===who)return first;
 return vs.find(v=>sex(v)===who&&!ODD.test(v.name))||first;
}
/* ---------- texts with a sound of their own ----------
   The dialogues of the textbooks, and more and more of their readings, examples and words, are spoken by a neural voice: a sound
   file for each part of a unit, made and checked as voice/make/README.md tells. The files are too many for this site (700 MB; GitHub
   Pages takes 1 GB), so they are published next to it by the repository polyglot-voice. There <lang>-<level>.json = {unit: {f: file of the
   dialogue with its date, l: [[text, from, to] …], r: {f, l} reading by sentences, e: {f, l} examples, w: {f, l} words}} lists what
   sounds good. Every other text, and every text once the learner has chosen a voice, is read by the device. */
const HOME="../polyglot-voice/",SPOKEN=["ja-N5","ko-TOPIK1","en-A1","zh-HSK1","ja-N4","ko-TOPIK2","en-A2","zh-HSK2","ja-N3","ko-TOPIK3","en-B1","zh-HSK3","ja-N2","ko-TOPIK4","en-B2","zh-HSK4","ja-N1","ko-TOPIK5","en-C1","zh-HSK5","ko-TOPIK6","en-C2","zh-HSK6"],clips=new Map(),got=new Map(),sound=new Map();let player=null,webm=null;
function prepare(route){
 const [p,lang,level]=String(route).split("/"),k=lang+"-"+level;if(!SPOKEN.includes(k)||got.has(k)||!/^(book|dictation|speaking|record)$/.test(p))return;
 webm??=!!new Audio().canPlayType('audio/webm; codecs="opus"');
 got.set(k,fetch(HOME+k+".json").then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{for(const u of Object.values(d))for(const x of [u.w,u.e,u.r,u])if(x?.f&&(webm||!x.f.includes(".webm")))for(const [t,a,b] of x.l)clips.set(lang+"\t"+t,{f:HOME+k+"/"+x.f,a,b});}).catch(()=>{got.delete(k);}));
}
const clipOf=(lang,t)=>saved()[lang]?null:clips.get(lang+"\t"+t)||clips.get(lang+"\t"+plain(t))||null;
/* A text as the pieces that have a sound: itself, or all its sentences; null when one is missing, so that the voice does not change
   in the middle of a text. */
function pieces(lang,t){
 const c=clipOf(lang,t);if(c)return [{t,clip:c}];if(!clips.size)return null;
 const out=String(t).split(/\n+/).flatMap(p=>cut(p).map((s,i,a)=>({t:s,clip:clipOf(lang,s),gap:i===a.length-1?600:250})));return out.length&&out.every(x=>x.clip)?out:null;
}
const load=f=>{if(!sound.has(f)){if(sound.size>7){const [k,v]=sound.entries().next().value;sound.delete(k);v.then(u=>u!==player?.src&&URL.revokeObjectURL(u)).catch(()=>{});}sound.set(f,fetch(f).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>URL.createObjectURL(f.includes(".webm")?b.slice(0,b.size,"audio/webm"):b)));sound.get(f).catch(()=>sound.delete(f));}return sound.get(f);};
/* Plays one line; done(false) when it can not be played. The same player is used all the time: a phone allows sound only to
   a player that was started by a touch. */
function playClip(c,speed,run,done){
 const a=player??=new Audio();let over=false,watch=0;const end=ok=>{if(over)return;over=true;clearInterval(watch);a.onerror=null;if(run===speechRun)a.pause();done(ok);};
 if(!a.src){a.src=SILENT;a.play().catch(()=>{});}
 load(c.f).then(async u=>{
  if(run!==speechRun)return end(true);a.onerror=()=>end(false);
  if(a.src!==u){a.src=u;await new Promise((ok,no)=>{a.onloadedmetadata=ok;setTimeout(no,8000);});}
  if(run!==speechRun)return end(true);a.preservesPitch=true;a.playbackRate=Math.min(4,Math.max(.25,speed));a.currentTime=c.a;await a.play();
  watch=setInterval(()=>{if(run!==speechRun||a.ended||a.currentTime>=c.b)end(true);},30);
 }).catch(e=>end(e?.name==="AbortError"&&run!==speechRun));
}
const SILENT="data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
/* Man or woman, from the speaker's name; other speakers take turns. */
function roles(lines){
 const out=new Map();let n=0;
 for(const l of lines){const s=typeof l==="string"?"":String(l.s||"");if(out.has(s))continue;
  out.set(s,!s?"":/^(여|女|W(oman)?\b|W\d|妻|母)/i.test(s)?"f":/^(남|男|M(an)?\b|M\d|夫|父)/i.test(s)?"m":n++%2?"m":"f");}
 return out;
}
const chunks=t=>String(t).split(/\n+/).flatMap(p=>p.length<=160?[p]:(p.match(/[^.!?。！？]+[.!?。！？]*["'”’」』)）]*\s*/g)||[p]).reduce((a,x)=>{if(a.length&&(a.at(-1)+x).length<=160)a[a.length-1]+=x;else a.push(x);return a;},[])).map(x=>x.trim()).filter(Boolean);
const FAIL={ja:"일본어",ko:"한국어",en:"영어",zh:"중국어"};
/* A stop that does not end the sentence: 8:30 a.m., Mr. Lee, www.example.com, 3.5; and 「…。」と言った. */
const MID=/(?:\b(?:Mr|Mrs|Ms|Dr|Prof|St|No|vs|Inc|Ltd|Co|Corp|Dept|Ave|Rd|Ext|approx|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.|\b[A-Z]\.)\s*$/;
const plain=w=>String(w).replace(/[（(\[][^）)\]]*[）)\]]/g,"").replace(/[~～〜…]/g," ").trim();
const joined=(a,b)=>MID.test(a)||/^\s*(?:\(?\d{1,2}|[가나다라마바사]|[A-Da-d])[.)]\s*$/.test(a)||/[.!?]["'”’)]*$/.test(a)&&/^[\p{L}\p{N}_/-]/u.test(b)||/[a-z][.!?]["'”’)]*\s+$/.test(a)&&/^[a-z]/.test(b)||/[」』”"’')]\s*$/.test(a)&&/^(と|って|という|라고|이라고|라는|하고|고 )/.test(b)||!/[\p{L}\p{N}]/u.test(b);
const cut=p=>(p.match(/[^.!?。！？]*[.!?。！？]+["'”’」』)）]*\s*|[^.!?。！？]+/g)||[p]).reduce((a,x)=>{if(a.length&&joined(a.at(-1),x))a[a.length-1]+=x;else a.push(x);return a;},[]).map(x=>x.trim()).filter(x=>/[\p{L}\p{N}]/u.test(x));
const sentences=t=>String(t).split(/\n+/).flatMap(cut);
/* step(text): called with each sentence as it is read, and with null once nothing is being read any more. */
function play(lang,lines,{rate,end,fail,step}={}){
 const all1=(Array.isArray(lines)?lines:[lines]).filter(Boolean),spoken=all1.length>0&&all1.every(l=>typeof l==="string"?l.includes("\t")?l.split("\n").every(x=>pieces(lang,x.split("\t").at(-1))):pieces(lang,l):pieces(lang,l.t));
 if(!("speechSynthesis" in window)&&!spoken){toast("이 브라우저에서는 음성 재생을 지원하지 않습니다.");fail?.();return;}
 stopSpeech();const run=speechRun;lines=(Array.isArray(lines)?lines:[lines]).filter(Boolean).flatMap(l=>typeof l==="string"&&l.includes("\t")?l.split("\n").map(x=>{const [s,...t]=x.split("\t");return {s,t:t.join(" ")};}):l);
 if(!spoken&&all().length&&!list(lang).length){toast("기기에서 "+FAIL[lang]+" 음성을 추가하면 발음을 들을 수 있습니다.");fail?.();return;}
 const who=roles(lines),talk=[...who.keys()].filter(Boolean).length>1;
 const q=lines.flatMap(l=>{const s=typeof l==="string"?"":String(l.s||""),text=typeof l==="string"?l:l.t,c=pieces(lang,text)||(step?sentences:chunks)(text).map(t=>({t}));return c.map(({t,clip,gap},i)=>({t,clip,who:talk||s?who.get(s):"",gap:i===c.length-1?(talk?450:350):gap||60}));});
 const speed=rate?Math.max(SPEED_MIN,rate*speechRate()):speechRate();
 const go=i=>{if(run!==speechRun)return;if(i>=q.length){step?.(null);end?.();return;}const x=q[i];
  if(x.clip){step?.(x.t);playClip(x.clip,speed,run,ok=>{if(run!==speechRun){step?.(null);return;}if(!ok){x.clip=null;go(i);return;}setTimeout(()=>go(i+1),x.gap);});return;}
  const u=new SpeechSynthesisUtterance(x.t),v=pick(lang,x.who);u.lang=TAG[lang];if(v)u.voice=v;u.rate=speed;
  /* Only one voice on the device: two speakers still sound different. */
  if(talk&&x.who&&(!v||sex(v)!==x.who))u.pitch=x.who==="m"?.75:1.2;
  if(step)u.onstart=()=>run===speechRun&&step(x.t);u.onend=()=>{if(run===speechRun)setTimeout(()=>go(i+1),x.gap);else step?.(null);};u.onerror=e=>{step?.(null);if(!["interrupted","canceled"].includes(e.error)&&run===speechRun)toast(FAIL[lang]+" 음성을 재생하지 못했습니다. 기기의 음성 설정을 확인해 주세요.");if(run===speechRun&&!["interrupted","canceled"].includes(e.error))fail?.();};speechSynthesis.speak(u);};
 go(0);
}
const TRY={ja:"こんにちは。今日も一緒に勉強しましょう。",ko:"안녕하세요. 오늘도 함께 공부해요.",en:"Hello. Let's study together again today.",zh:"你好，今天我们也一起学习吧。"};
/* The row in the settings: the voice of the language being studied. */
function picker(lang){
 const vs=list(lang),cur=saved()[lang];if(vs.length<2)return "";
 return '<div class="field"><span>듣기 목소리</span><div class="voice-row"><select id="voice-pick" data-voice-lang="'+lang+'" aria-label="듣기 목소리"><option value="">자동으로 고르기</option>'+vs.map(v=>'<option value="'+attr(v.voiceURI)+'"'+(v.voiceURI===cur?" selected":"")+' translate="no" lang="'+lang+'">'+esc(v.name)+'</option>').join("")+'</select><button type="button" class="round" data-voice-try="'+lang+'" aria-label="들어 보기" title="들어 보기">'+ic("volume",15)+'</button></div></div>';
}
document.addEventListener("change",e=>{const s=e.target;if(s.id!=="voice-pick")return;const m=saved();if(s.value)m[s.dataset.voiceLang]=s.value;else delete m[s.dataset.voiceLang];try{localStorage.setItem(KEY,JSON.stringify(m));}catch{}play(s.dataset.voiceLang,TRY[s.dataset.voiceLang]);});
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-voice-try]");if(b)play(b.dataset.voiceTry,TRY[b.dataset.voiceTry]);});
/* ---------- following along ----------
   follow(button, root, lang, lines, options): reads aloud and marks the sentence being read in the texts of root; the same
   button stops it. The mark is a CSS highlight, so the text itself (furigana, tapped words) is not touched. */
let now=null;
function follow(b,root,lang,lines,opt={}){
 if(now?.b===b&&now.run===speechRun){stopSpeech();now.clear();return;}
 now?.clear();
 const texts=[...(root?.querySelectorAll(".bk-lines .bk-t,.bk-passage p[lang]")||[])].map(el=>{const nodes=[];let t="";const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(!n.parentElement.closest("rt,rp")){nodes.push([n,t.length]);t+=n.data;}return {el,t,nodes};});
 const icon=b.innerHTML,me={b,run:0};let i=0,at=0;
 const paint=(x,from,to)=>{
  if(!globalThis.Highlight||!CSS.highlights)x.el.classList.add("voice-now");
  else{const spot=(p,end)=>{const k=x.nodes.findLast(([,o])=>end?o<p:o<=p)||x.nodes[0];return [k[0],Math.min(k[0].data.length,p-k[1])];},r=document.createRange();r.setStart(...spot(from));r.setEnd(...spot(to,true));CSS.highlights.set("voice-now",new Highlight(r));}
  const y=x.el.getBoundingClientRect();if(y.height&&(y.top<110||Math.min(y.bottom,y.top+200)>innerHeight-110))x.el.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});};
 const wipe=()=>{globalThis.CSS?.highlights?.delete("voice-now");texts.forEach(x=>x.el.classList.remove("voice-now"));};
 me.clear=()=>{if(now!==me)return;now=null;wipe();b.classList.remove("playing");b.innerHTML=icon;b.setAttribute("aria-pressed","false");};
 const step=t=>{if(t==null){me.clear();return;}wipe();for(let k=i;k<texts.length;k++){const p=texts[k].t.indexOf(t,k===i?at:0);if(p>=0){i=k;at=p+t.length;if(texts[k].el.isConnected)paint(texts[k],p,at);return;}}};
 play(lang,lines,{...opt,step});me.run=speechRun;now=me;b.classList.add("playing");b.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>';b.setAttribute("aria-pressed","true");
}
/* Said before listening starts, not in the middle of a test: this device can not read the language aloud. The browser often
   hands over its voices only after a moment, so the place is filled when they are known. */
const missing=lang=>!("speechSynthesis" in window)||all().length>0&&!list(lang).length;
const words=lang=>missing(lang)?'<p class="vo-none">'+ic("volume",15)+'<span>'+esc((globalThis.PolyglotI18n?.tr??(x=>x))("이 기기에는 "+FAIL[lang]+" 음성이 없어 발음과 듣기 문제를 들을 수 없습니다. 크롬이나 엣지로 열거나 기기 설정에서 음성을 추가해 주세요."))+'</span></p>':"";
const note=lang=>'<div data-vo-note="'+lang+'">'+words(lang)+'</div>';
if("speechSynthesis" in window)speechSynthesis.addEventListener?.("voiceschanged",()=>document.querySelectorAll("[data-vo-note]").forEach(e=>{e.innerHTML=words(e.dataset.voNote);}));
/* stopSpeech (core.js) */
const hush=()=>player?.pause();
globalThis.PolyglotVoice={sentences,plain,prepare,hush,clipOf,note,missing,play,follow,pick,list,picker,roles};
})();
