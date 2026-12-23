"use strict";
/* How long a learner really studies: the page is in front and something was pressed, typed or scrolled in the last minute
   and a half, or something is being read aloud or played. Seconds wait on the device and go into state.time ({day: minutes})
   with the next save (persist in core.js), so measuring never causes a save of its own - an old open page can not
   overwrite what was done on another device. */
(()=>{
const EVERY=10,IDLE=9e4,KEEP=400;let last=0;
const key=()=>"polyglot-time:"+viewer.id,on=()=>typeof viewer!=="undefined"&&viewer;
const read=()=>{try{return JSON.parse(localStorage.getItem(key()))||{};}catch{return {};}},write=o=>{try{Object.keys(o).length?localStorage.setItem(key(),JSON.stringify(o)):localStorage.removeItem(key());}catch{}};
for(const e of ["pointerdown","keydown","scroll","touchmove"])addEventListener(e,()=>{last=Date.now();},{passive:true,capture:true});
const busy=()=>globalThis.speechSynthesis?.speaking||[...document.querySelectorAll("video,audio")].some(v=>!v.paused);
/* The pages for looking after others, settings and help are not study. */
const REST=/^#?\/?(admin|classes|fixes|reports|monthly|download|display|help|cert|homework$)/;
function tick(s=EVERY){if(!on()||document.hidden||REST.test(location.hash)||Date.now()-last>IDLE&&!busy())return;const o=read(),d=todayKey();o[d]=(o[d]||0)+s;write(o);}
setInterval(tick,EVERY*1000);
/* Whole minutes move into the learner's record. */
function fold(){
 if(!on())return;const o=read(),t=state.time||(state.time={});let any=false;
 for(const [d,s] of Object.entries(o)){const m=Math.floor(s/60);if(m){t[d]=(t[d]||0)+m;any=true;}const left=s%60;if(left&&d===todayKey())o[d]=left;else delete o[d];}
 write(o);if(any){const old=todayKey(dayShift(-KEEP));for(const d of Object.keys(t))if(d<old)delete t[d];}
}
/* Minutes on the days that pass a test; mine: with what still waits on this device. */
function sum(time,ok,mine){let n=0;for(const [d,m] of Object.entries(time||{}))if(ok(d))n+=m;if(mine)for(const [d,s] of Object.entries(read()))if(ok(d))n+=Math.floor(s/60);return n;}
const text=m=>m<60?m+"분":Math.floor(m/60)+"시간"+(m%60?" "+m%60+"분":"");
const week=(time,mine)=>{const w=getWeek().map(d=>todayKey(d));return sum(time,d=>w.includes(d),mine);};
globalThis.PolyglotTime={fold,tick,sum,text,week};
})();
