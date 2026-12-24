"use strict";
/* Putting together the records of two devices used at the same time.
   PolyglotSync.merge(base, mine, theirs): base is the record both started from (null when it is not known), mine what this
   device has now, theirs what the server has. A record is a set of fields ({book, cards, done …}), each a set of entries, and
   entries are compared one by one: what this device changed since base goes on top of theirs, everything else is theirs.
   Results of level tests (lt) are lists: both devices' results stay, and one test handed in on both counts once.
   Counts by day (activity, time) are added up. Without base nothing is taken away: theirs, and on top all of mine. */
(()=>{
const COUNT=new Set(["activity","time"]),plain=x=>x!=null&&typeof x==="object"&&!Array.isArray(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const answered=r=>Object.keys(r.a||{}).length;
function results(theirs,mine){
 const l=[...theirs];
 for(const r of mine){const i=l.findIndex(x=>x.n===r.n&&(x.t===r.t||r.from!=null&&x.from===r.from));if(i<0)l.push(r);else if(answered(r)>answered(l[i]))l[i]=r;}
 return l.sort((a,b)=>(a.t||0)-(b.t||0));
}
function merge(base,mine,theirs){
 const out=structuredClone(theirs||{});
 for(const f of new Set([...Object.keys(mine||{}),...Object.keys(base||{})])){const m=mine[f],b=base?.[f],t=out[f];
  if(!plain(m)||t!=null&&!plain(t)){if(!base?t==null&&m!=null:!same(m,b)){if(m===undefined)delete out[f];else out[f]=structuredClone(m);}continue;}
  const o=t||{};let any=!!t;
  for(const k of new Set([...Object.keys(m),...Object.keys(b||{})])){const x=m[k],y=b?.[k];if(base&&same(x,y))continue;
   if(COUNT.has(f)&&(typeof x==="number"||typeof o[k]==="number")){o[k]=base?Math.max(0,(o[k]||0)+(x||0)-(y||0)):Math.max(o[k]||0,x||0);any=true;continue;}
   if(f==="lt"&&Array.isArray(x)&&Array.isArray(o[k])){o[k]=structuredClone(results(o[k],x));any=true;continue;}
   if(x===undefined)delete o[k];else o[k]=structuredClone(x);any=true;}
  if(any||f in mine)out[f]=o;}
 /* A test already handed in on one device is no longer under way on the other. */
 for(const k of Object.keys(out.ltRun||{})){const i=k.lastIndexOf("/");if((out.lt?.[k.slice(0,i)]||[]).some(r=>r.from!=null&&r.from===out.ltRun[k]?.start))delete out.ltRun[k];}
 return out;
}
globalThis.PolyglotSync={merge,results,same};
})();
