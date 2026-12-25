"use strict";
/* node files.cjs - files.json: a fingerprint of every program and data file, {name: first 10 letters of its SHA-1}.
   After a publish the service worker (sw.js) keeps the copies whose fingerprint is unchanged and fetches only the others.
   It first writes i18n-en.js, i18n-ja.js and i18n-zh.js from i18n-dict.js (edit only that one): one file for each screen language.
   Run it as the last step before every commit that is published. */
const fs=require("fs"),path=require("path"),crypto=require("crypto"),out={};
{const box={};require("vm").runInNewContext("globalThis.window=globalThis;"+fs.readFileSync(path.join(__dirname,"i18n-dict.js"),"utf8"),box);const D=box.POLYGLOT_I18N;
 for(const l of ["en","ja","zh"])fs.writeFileSync(path.join(__dirname,"i18n-"+l+".js"),"/* Made by files.cjs from i18n-dict.js. */\nglobalThis.POLYGLOT_I18N="+JSON.stringify(Object.fromEntries(Object.entries(D).filter(([,v])=>v[l]).map(([k,v])=>[k,v[l]]))).replace(/","/g,'",\n"')+";\n");}
for(const d of ["","why","plus","drill","tap","place","views","pics","vendor"])for(const f of fs.readdirSync(path.join(__dirname,d)).sort())if(/\.(js|css|json|txt)$/.test(f)&&!["sw.js","files.json"].includes(f)){const p=d?d+"/"+f:f;out[p]=crypto.createHash("sha1").update(fs.readFileSync(path.join(__dirname,p))).digest("hex").slice(0,10);}
fs.writeFileSync(path.join(__dirname,"files.json"),JSON.stringify(out));console.log(Object.keys(out).length+" files");
