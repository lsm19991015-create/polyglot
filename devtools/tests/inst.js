const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://localhost:8794/polyglot-main/');await p.waitForTimeout(5000);
const c=await p.context().newCDPSession(p);
console.log(JSON.stringify(await c.send('Page.getInstallabilityErrors')));
const m=await c.send('Page.getAppManifest');console.log(m.url,JSON.stringify(m.errors));
console.log(await p.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())));
await b.close();})();
