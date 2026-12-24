"use strict";
/* Putting together the records of two devices used at the same time.
   PolyglotSync.merge(base, mine, theirs): base is the record both started from (null when it is not known), mine what this
   device has now, theirs what the server has. A record is a set of fields ({book, cards, done …}), each a set of entries, and
   entries are compared one by one: what this device changed since base goes on top of theirs, everything else is theirs.
   Counts by day (activity, time) are added up. Without base nothing is taken away: theirs, and on top all of mine. */
(()=>{
const COUNT=new Set(["activity","time"]),plain=x=>x!=null&&typeof x==="object"&&!Array.isArray(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function merge(base,mine,theirs){
 const out=structuredClone(theirs||{});
 for(const f of new Set([...Object.keys(mine||{}),...Object.keys(base||{})])){const m=mine[f],b=base?.[f],t=out[f];
  if(!plain(m)||t!=null&&!plain(t)){if(!base?t==null&&m!=null:!same(m,b)){if(m===undefined)delete out[f];else out[f]=structuredClone(m);}continue;}
  const o=t||{};let any=!!t;
  for(const k of new Set([...Object.keys(m),...Object.keys(b||{})])){const x=m[k],y=b?.[k];if(base&&same(x,y))continue;
   if(COUNT.has(f)&&(typeof x==="number"||typeof o[k]==="number")){o[k]=base?Math.max(0,(o[k]||0)+(x||0)-(y||0)):Math.max(o[k]||0,x||0);any=true;continue;}
   if(x===undefined)delete o[k];else o[k]=structuredClone(x);any=true;}
  if(any||f in mine)out[f]=o;}
 return out;
}
globalThis.PolyglotSync={merge,same};
})();
