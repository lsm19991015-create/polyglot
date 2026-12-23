"use strict";
/* Speech for the whole site: picks the most natural voice the device has, gives the speakers of a dialogue different
   voices, and reads long texts sentence by sentence (some browsers stop after about fifteen seconds).
   PolyglotVoice.play(lang, lines, {rate, end, fail}) with lines = strings or {s: speaker, t: text}; pick(lang, "m"|"f"|"") = a voice.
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
/* Man or woman, from the speaker's name; other speakers take turns. */
function roles(lines){
 const out=new Map();let n=0;
 for(const l of lines){const s=typeof l==="string"?"":String(l.s||"");if(out.has(s))continue;
  out.set(s,!s?"":/^(여|女|W(oman)?\b|W\d|妻|母)/i.test(s)?"f":/^(남|男|M(an)?\b|M\d|夫|父)/i.test(s)?"m":n++%2?"m":"f");}
 return out;
}
const chunks=t=>String(t).split(/\n+/).flatMap(p=>p.length<=160?[p]:(p.match(/[^.!?。！？]+[.!?。！？]*["'”’」』)）]*\s*/g)||[p]).reduce((a,x)=>{if(a.length&&(a.at(-1)+x).length<=160)a[a.length-1]+=x;else a.push(x);return a;},[])).map(x=>x.trim()).filter(Boolean);
const FAIL={ja:"일본어",ko:"한국어",en:"영어",zh:"중국어"};
function play(lang,lines,{rate,end,fail}={}){
 if(!("speechSynthesis" in window)){toast("이 브라우저에서는 음성 재생을 지원하지 않습니다.");fail?.();return;}
 stopSpeech();const run=speechRun;lines=(Array.isArray(lines)?lines:[lines]).filter(Boolean).flatMap(l=>typeof l==="string"&&l.includes("\t")?l.split("\n").map(x=>{const [s,...t]=x.split("\t");return {s,t:t.join(" ")};}):l);
 if(all().length&&!list(lang).length){toast("기기에서 "+FAIL[lang]+" 음성을 추가하면 발음을 들을 수 있습니다.");fail?.();return;}
 const who=roles(lines),talk=[...who.keys()].filter(Boolean).length>1;
 const q=lines.flatMap(l=>{const s=typeof l==="string"?"":String(l.s||""),c=chunks(typeof l==="string"?l:l.t);return c.map((t,i)=>({t,who:talk||s?who.get(s):"",gap:i===c.length-1?(talk?450:350):60}));});
 const speed=rate?Math.max(SPEED_MIN,rate*speechRate()):speechRate();
 const go=i=>{if(run!==speechRun)return;if(i>=q.length){end?.();return;}const x=q[i],u=new SpeechSynthesisUtterance(x.t),v=pick(lang,x.who);u.lang=TAG[lang];if(v)u.voice=v;u.rate=speed;
  /* Only one voice on the device: two speakers still sound different. */
  if(talk&&x.who&&(!v||sex(v)!==x.who))u.pitch=x.who==="m"?.75:1.2;
  u.onend=()=>setTimeout(()=>go(i+1),x.gap);u.onerror=e=>{if(!["interrupted","canceled"].includes(e.error)&&run===speechRun)toast(FAIL[lang]+" 음성을 재생하지 못했습니다. 기기의 음성 설정을 확인해 주세요.");if(run===speechRun&&!["interrupted","canceled"].includes(e.error))fail?.();};speechSynthesis.speak(u);};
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
globalThis.PolyglotVoice={play,pick,list,picker,roles};
})();
