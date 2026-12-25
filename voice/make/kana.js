/* node voice/make/kana.js <words.json>: the Japanese words of the books with their readings, for kana.py */
const fs=require('fs'),vm=require('vm'),path=require('path'),root=path.join(__dirname,'../..');globalThis.window=globalThis;globalThis.document={addEventListener(){}};globalThis.localStorage={getItem:()=>null};
for(const g of fs.readdirSync(root).filter(x=>/^book-ja-/.test(x)||x==='voice.js'))vm.runInThisContext(fs.readFileSync(path.join(root,g),'utf8'));
const o=[];for(const k in PolyglotBooks)for(const u of PolyglotBooks[k].units)for(const v of u.vocab||[]){const w=PolyglotVoice.plain(v.w);if(v.r)o.push([w,PolyglotVoice.plain(v.r),w+'|'+v.r]);}
fs.writeFileSync(process.argv[2],JSON.stringify(o));
