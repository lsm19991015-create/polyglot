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
