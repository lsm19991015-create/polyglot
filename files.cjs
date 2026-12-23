"use strict";
/* node files.cjs - files.json: a fingerprint of every program and data file, {name: first 10 letters of its SHA-1}.
   After a publish the service worker (sw.js) keeps the copies whose fingerprint is unchanged and fetches only the others.
   Run it as the last step before every commit that is published. */
const fs=require("fs"),path=require("path"),crypto=require("crypto"),out={};
for(const d of ["","why","plus","drill","tap","place","views","vendor"])for(const f of fs.readdirSync(path.join(__dirname,d)).sort())if(/\.(js|css|json|txt)$/.test(f)&&!["sw.js","files.json"].includes(f)){const p=d?d+"/"+f:f;out[p]=crypto.createHash("sha1").update(fs.readFileSync(path.join(__dirname,p))).digest("hex").slice(0,10);}
fs.writeFileSync(path.join(__dirname,"files.json"),JSON.stringify(out));console.log(Object.keys(out).length+" files");
