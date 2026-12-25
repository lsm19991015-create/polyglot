/* node voice/make/lines.js <out.jsonl> [ja/N5 …]: every line of the dialogues of these books (all books when none is named), with
   its voice. id is made from what is said and by whom, so a line that has not changed keeps its sound. */
const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto'),{voiceOf}=require('./voices.js'),root=path.join(__dirname,'../..');
globalThis.window=globalThis;const want=process.argv.slice(3);
for(const g of fs.readdirSync(root).filter(x=>/^book-(ja|ko|en|zh)-/.test(x)&&x.endsWith('.js')))try{vm.runInThisContext(fs.readFileSync(path.join(root,g),'utf8'));}catch{}
/* Written for learners, said as usual: words half in kana are misread. */
const SAY={ja:[[/ |　/g,''],[/([月火水木金土日])よう日/g,'$1曜日'],[/([月火水木金土])よう(?=[とにもはの、。])/g,'$1曜'],['1かいです','一階です'],['三かいか四かいのかいぎしつ','三階か四階の会議室'],['一日じゅう','一日中'],[/（.*?）|\(.*?\)/g,'']],
 zh:[[/\s/g,''],[/，读[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/i,'，读医院'],[/（.*?）|\(.*?\)/g,'']],ko:[[/\(.*?\)/g,'']],en:[['555-0142','five five five, oh one four two']]};
const ORDER={ja:['N5','N4','N3','N2','N1'],ko:['TOPIK1','TOPIK2','TOPIK3','TOPIK4','TOPIK5','TOPIK6'],en:['A1','A2','B1','B2','C1','C2'],zh:['HSK1','HSK2','HSK3','HSK4','HSK5','HSK6']};
const books=[];for(let i=0;i<6;i++)for(const l of ['ko','ja','en','zh'])if(ORDER[l][i]&&PolyglotBooks[l+'/'+ORDER[l][i]])books.push(l+'/'+ORDER[l][i]);
const out=[];for(const k of want.length?want:books){const lang=k.slice(0,2);for(const u of PolyglotBooks[k].units){const L=u.dialogue?.lines||[],v=voiceOf(lang,L.map(l=>l.s));
 for(const l of L){const say=SAY[lang].reduce((t,[a,b])=>t.replace(a,b),l.t).trim();out.push({k,u:u.no,lang,v:v.get(l.s),t:l.t,say,id:crypto.createHash('sha1').update(lang+'|'+v.get(l.s)+'|'+say).digest('hex').slice(0,12)});}}}
fs.writeFileSync(process.argv[2],out.map(x=>JSON.stringify(x)).join('\n'));console.log(out.length,'lines',new Set(out.map(x=>x.id)).size,'different');
