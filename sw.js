/* Service worker for the installed app (PWA).
   Network first (revalidated every time), so a new version of the site is used as soon as it is published;
   files already opened are kept in a cache so the app still opens and shows them offline.
   Only this site's own files are handled: sign-in and saving (Firebase) always go to the network. */
const CACHE="polyglot-v2";
const CORE=["./","./index.html","./manifest.webmanifest","./assets/mark.svg","./assets/app/icon-192.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 /* Lecture videos stream in pieces (range requests): leave them to the browser, uncached. */
 if(r.headers.has("range")||u.pathname.endsWith(".mp4"))return;
 /* no-cache: always ask the server whether the file changed (a cheap 304 when it did not),
    so a new version shows right after publishing instead of after the 10-minute browser cache. */
 const fresh=r.mode==="navigate"?fetch(new Request(r.url,{cache:"no-cache",credentials:"same-origin"})):fetch(r,{cache:"no-cache"});
 e.respondWith(fresh.then(res=>{
  if(res.ok&&res.type==="basic"){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{});}
  return res;
 }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("./index.html",{ignoreSearch:true}):Response.error()))));
});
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
