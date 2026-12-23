"use strict";
/* Builds the character study data (kanji.js) from the textbooks, the Korean names in kanji/hun.txt and open data.
     npm i @k1low/hanzi-writer-data-jp hanzi-writer-data kanji-data opencc-js pinyin-pro   (in any folder)
     node kanji/build.cjs <that folder>/node_modules
   kanji/<lang>-<level>.json   [[character, Korean form or "", name in Korean, readings, strokes, words]…]
     readings: ja [on…],[kun…] joined in one list of two; zh [pinyin…]; words: [[word, reading, meaning, "level/unit"]…]
   kanji/<lang>-<level>-<n>.json   stroke order of the n-th twenty: {character: [[outline…],[centre line…]]} */
const fs=require("fs"),path=require("path"),R=path.resolve(process.argv[2])+"/",O=require(R+"opencc-js"),K=require(R+"kanji-data"),{pinyin}=require(R+"pinyin-pro");
const J=f=>JSON.parse(fs.readFileSync(f,"utf8")),HAN=/[\u4e00-\u9fff]/,LV={ja:["N5","N4","N3","N2","N1"],zh:["HSK1","HSK2","HSK3","HSK4","HSK5","HSK6"]};
const hun=new Map(fs.readFileSync(__dirname+"/hun.txt","utf8").split("\n").filter(Boolean).map(l=>l.split("|")));
const hira=t=>t.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const toT={ja:O.Converter({from:"jp",to:"t"}),zh:O.Converter({from:"cn",to:"t"})},ink={ja:R+"@k1low/hanzi-writer-data-jp/",zh:R+"hanzi-writer-data/"};
/* The form printed in Korean dictionaries, where the converter gives another variant. */
const KO=Object.fromEntries("溼濕 羣群 牀床 鍾鐘 豔艶 鬥鬪 鬭鬪 慚慙 絕絶 產産 值値 真眞 鎮鎭 慎愼 研硏 鄉鄕 尚尙 即卽 獎奬 飲飮 青靑 戸戶 内內 税稅 並竝 卻却 插揷 瓶甁 清淸 皁皂 查査 説說 錄錄 冰氷 強强 啟啓 户戶 黴霉 擡擡 污汚 着着 冊冊 窗窓 夠够 鄰隣 牆墻 週週 裡裏".split(" ").map(x=>[...x]));
/* Kana that follows a kanji spelling only for beginners (学生しょう) is not shown as a word. */
for(const f of fs.readdirSync(__dirname))if(/^(ja|zh)-.*\.json$/.test(f))fs.unlinkSync(__dirname+"/"+f);
for(const lang of ["ja","zh"]){
 const all=new Map();
 for(const lv of LV[lang])for(let i=1;i<=50;i++)for(const v of J(__dirname+"/../books/"+lang+"/"+lv+"/u"+String(i).padStart(2,"0")+".json").vocab)for(const c of new Set(v.w))if(HAN.test(c)){
  const x=all.get(c)||{c,l:lv,w:[]};all.set(c,x);if(!x.w.some(w=>w[0]===v.w))x.w.push([v.w,v.r||"",v.k,lv+"/"+i]);}
 let n=0,none=0;const levels=Object.fromEntries(LV[lang].map(l=>[l,[]]));
 /* The rest of the 2,136 characters for general use (常用漢字), which the textbooks do not have: kanji/more.txt, character|name|word,reading,meaning;… */
 const more=new Map();if(lang==="ja")for(const l of fs.readFileSync(__dirname+"/more.txt","utf8").split("\n").filter(Boolean)){const [c,name,w]=l.split("|");if(all.has(c))continue;more.set(c,name);all.set(c,{c,l:"N"+(K.get(c)?.jlpt||1),w:w.split(";").map(x=>[...x.split(","),""])});}
 for(const x of all.values()){
  let t=toT[lang](x.c);if([...t].length!==1)t=x.c;const name=more.get(x.c)||hun.get(t);if(!name)throw Error("no Korean name: "+t+" ("+x.c+")");
  let read,strokes=null;const ink1=ink[lang]+x.c+".json";if(fs.existsSync(ink1))strokes=J(ink1);else none++;
  if(lang==="ja"){const k=K.get(x.c);if(k?.jlpt)x.l="N"+k.jlpt;/* Readings the textbook words use come first. */
   const use=r=>-x.w.filter(w=>w[1].includes(hira(r).split(".")[0])).length,sort=a=>[...new Set((a||[]).map(r=>r.replace(/-/g,"")))].map((r,i)=>[use(r)+i/100,r]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);read=[sort(k?.on_readings).slice(0,4),sort(k?.kun_readings).slice(0,5)];}
  else{const p=pinyin(x.c,{multiple:true,type:"array"}),flat=s=>s.toLowerCase().replace(/[\s'’]/g,"");read=p.filter((r,i)=>!i&&p.length===1||x.w.some(w=>flat(w[1]).includes(r)));if(!read.length)read=[p[0]];}
  /* Words of its own level first; then short ones. */
  const order=LV[lang],rank=w=>{const d=order.indexOf(w[3].split("/")[0])-order.indexOf(x.l);return (d<=0?-d:d+.5)*4+(/[〜~～]/.test(w[0])?30:0)+Math.max(0,[...w[0]].length-2)*2;};
  const words=x.w.filter(w=>!(lang==="ja"&&/[\u4e00-\u9fff][ぁ-ん]*(しょう|こう|ちょう|じょう|せい|かん)$/.test(w[0])&&w[1].endsWith(w[0].match(/[ぁ-ん]+$/)[0])&&/しょう$|こう$/.test(w[0]))).map((w,i)=>[rank(w)+i/1000,w]).sort((a,b)=>a[0]-b[0]).slice(0,6).map(w=>w[1]);
  levels[x.l].push([x.c,(KO[t]||t)===x.c?"":KO[t]||t,name,read,strokes?.strokes.length||0,words.length?words:x.w.slice(0,3),strokes]);
 }
 for(const [l,list] of Object.entries(levels)){n+=list.length;fs.writeFileSync(__dirname+"/"+lang+"-"+l+".json",JSON.stringify(list.map(x=>x.slice(0,6))));
  for(let i=0;i*20<list.length;i++)fs.writeFileSync(__dirname+"/"+lang+"-"+l+"-"+(i+1)+".json",JSON.stringify(Object.fromEntries(list.slice(i*20,i*20+20).filter(x=>x[6]).map(x=>[x[0],[x[6].strokes,x[6].medians]]))));}
 console.log(lang,n,"characters,",Object.entries(levels).map(([l,a])=>l+" "+a.length).join(", "),"· without stroke order:",none);
}
