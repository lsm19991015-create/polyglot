/* Service worker for the installed app (PWA) and for fast visits.
   Every publish gives index.html a new date. While that date is the one seen last, everything already on the device is used
   at once, without asking the server. After a publish files.json (files.cjs) tells which files really changed: only those are
   fetched, and the others are used at once and checked quietly a little later, so a forgotten files.json can not keep an
   old file for longer than one visit. Offline, what is on the device is used.
   Only this site's own files are handled: sign-in and saving (Firebase) always go to the network.
   A kept copy carries x-s (the publish it was checked against) and x-h (its fingerprint). */
const CACHE="polyglot-v2",META="./__meta",INDEX="./index.html",WAIT=1200;
const CORE=["./manifest.webmanifest","./assets/mark.svg","./assets/app/icon-192.png"];
/* On a developer's computer the server gives no publish date, so files are always asked for (?fast turns this off for tests). */
const DEV=/^(localhost|127\.0\.0\.1)$/.test(self.location.hostname)&&!self.location.search.includes("fast");
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const box=()=>caches.open(CACHE),nameOf=url=>{const p=new URL(url).pathname,b=new URL(self.registration.scope).pathname;return decodeURIComponent(p.startsWith(b)?p.slice(b.length):p);};
/* What is known of the last publish: {s: its date, h: {file: fingerprint}}. The worker is often stopped, so it is stored. */
let known=box().then(c=>c.match(META)).then(r=>r?r.json():{s:"",h:{}}).catch(()=>({s:"",h:{}}));
const dateOf=res=>res.headers.get("last-modified")||res.headers.get("etag")||"";
/* GitHub's servers give the same publish dates a few seconds apart. */
const same=(a,b)=>a===b||Math.abs(Date.parse(a)-Date.parse(b))<20000;
function publish(s){
 known=known.then(async m=>{if(DEV||!s||same(m.s,s))return m;
  const h=await fetch("./files.json",{cache:"no-cache"}).then(r=>r.ok?r.json():{}).catch(()=>({})),n={s,h};
  (await box()).put(META,new Response(JSON.stringify(n))).catch(()=>{});return n;});
 return known;
}
async function keep(r,res){
 const m=await known,buf=await res.arrayBuffer(),x=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1",buf)),b=>b.toString(16).padStart(2,"0")).join("").slice(0,10),want=m.h[nameOf(r.url)],h=new Headers(res.headers);
 h.delete("content-encoding");h.delete("content-length");h.set("x-h",x);h.set("cache-control","no-cache");/* else a reload in the same tab would use the copy in memory, past this worker */
 /* Right after a publish a server may still give out the old file: it is used, but asked for again next time. */
 h.set("x-s",want&&want!==x?"":m.s);await (await box()).put(r,new Response(buf,{status:200,headers:h}));
}
async function get(e,r,mode="no-cache"){const res=await fetch(r,{cache:mode});if(res.ok&&res.type==="basic")e.waitUntil(keep(r,res.clone()).catch(()=>{}));return res;}
/* Copies used without asking are checked one after another, once the page has had time to finish. */
let queue=[],going=null;
function later(e,r){
 queue.push(r);going??=(async()=>{await new Promise(f=>setTimeout(f,9000));if(!self.navigator.connection?.saveData)for(let q;q=queue.shift();)try{const res=await fetch(q,{cache:"no-cache"});if(res.ok&&res.type==="basic")await keep(q,res);}catch{}queue=[];going=null;})();
 e.waitUntil(going);
}
async function file(e,r){
 const m=await known,c=await box(),hit=await c.match(r),name=nameOf(r.url);
 if(hit&&!DEV&&m.s){
  if(hit.headers.get("x-s")===m.s||name.startsWith("assets/fonts/"))return hit;
  const h=hit.headers.get("x-h");if(h&&(m.h[name]===h||name.startsWith("assets/"))){later(e,r);return hit;}
 }
 return get(e,r).catch(async()=>hit||await c.match(r,{ignoreSearch:true})||Response.error());
}
/* The page itself comes from the server, so a new version shows at once; when the connection is very slow or gone, from the device. */
async function page(e,r){
 const c=await box(),old=await c.match(INDEX);let late=false;
 const net=fetch(new Request(r.url,{cache:"no-cache",credentials:"same-origin"})).then(res=>{if(res.ok){const copy=res.clone(),take=()=>{publish(dateOf(res));return copy.arrayBuffer().then(b=>c.put(INDEX,new Response(b,{headers:copy.headers}))).catch(()=>{});};
  /* The page is already open with the kept version: the new one is taken in once that has loaded. */
  if(late)e.waitUntil(new Promise(f=>setTimeout(f,15000)).then(take));else e.waitUntil(take());}return res;});
 if(!old)return net;e.waitUntil(net.catch(()=>{}));
 return Promise.race([net.catch(()=>old),new Promise(f=>setTimeout(()=>{late=true;f(old);},WAIT))]);
}
/* The voices of the textbooks are published next to this site (voice.js). A sound has its fingerprint in its address, so a kept one is
   always right; the lists are asked for again each time. Until December 2026 both were in voice/ here: what is kept from then is used. */
const VOICE=new URL("../polyglot-voice/",self.registration.scope).href;
async function voice(e,r,sound){
 const c=await box(),old=new Request(new URL("voice/"+r.url.slice(VOICE.length),self.registration.scope));
 const kept=async()=>{const hit=await c.match(r);if(hit)return hit;const was=await c.match(old);if(was&&sound)e.waitUntil(c.put(r,was.clone()).then(()=>c.delete(old)).catch(()=>{}));return was;};
 const hit=sound&&await kept();if(hit)return hit;
 return fetch(r,{cache:sound?"default":"no-cache"}).then(res=>{if(res.ok)e.waitUntil(c.put(r,res.clone()).catch(()=>{}));return res;},async()=>await kept()||Response.error());
}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);if(u.href.startsWith(VOICE)&&!r.headers.has("range")&&/\.(json|mp3|webm)$/.test(u.pathname)){e.respondWith(voice(e,r,u.searchParams.has("v")));return;}
 if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 /* Lecture videos stream in pieces (range requests): leave them to the browser, uncached. */
 if(r.headers.has("range")||u.pathname.endsWith(".mp4"))return;
 e.respondWith(r.mode==="navigate"&&/(\/|index\.html)$/.test(u.pathname)?page(e,r):file(e,r));
});
/* The first visit is not handled here, so the page hands over the addresses it used: the next visit is already fast. */
self.addEventListener("message",e=>{const l=e.data&&e.data.keep;if(!Array.isArray(l)||DEV)return;e.waitUntil((async()=>{
 const c=await box(),i=await fetch("./",{cache:"no-cache"});if(!i.ok)return;await publish(dateOf(i));await c.put(INDEX,i);
 for(const u of l)try{const r=new Request(u);if(new URL(u).origin!==self.location.origin||await c.match(r))continue;const res=await fetch(r);if(res.ok&&res.type==="basic")await keep(r,res);}catch{}
})().catch(()=>{}));});
/* A reminder while the app is closed (installed app on Android and computers). remind.js leaves what to say in remind.json;
   the browser wakes this now and then, so a reminder may come up to four hours early rather than not at all. */
self.addEventListener("periodicsync",e=>{if(e.tag==="study")e.waitUntil(remind());});
async function remind(){
 const c=await caches.open(CACHE),r=await c.match("./remind.json").then(x=>x&&x.json()).catch(()=>null);if(!r||!r.on)return;
 const d=new Date(),two=n=>String(n).padStart(2,"0"),day=d.getFullYear()+"-"+two(d.getMonth()+1)+"-"+two(d.getDate());
 if(r.last===day||r.shown===day||r.days==="work"&&(d.getDay()===0||d.getDay()===6)||d.getHours()<Number(r.time.slice(0,2))-4)return;
 await self.registration.showNotification(r.title,{body:r.body,icon:"assets/app/icon-192.png",tag:"study",data:{url:"./#home"}});
 await c.put("./remind.json",new Response(JSON.stringify({...r,shown:day}),{headers:{"content-type":"application/json"}}));
}
self.addEventListener("notificationclick",e=>{e.notification.close();const u=new URL(e.notification.data&&e.notification.data.url||"./#home",self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>l.length?l[0].focus():self.clients.openWindow(u)));});
