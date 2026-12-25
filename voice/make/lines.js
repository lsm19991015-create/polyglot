const fs=require('fs'),vm=require('vm');globalThis.window=globalThis;for(const f of ['ja-N5','ko-TOPIK1','en-A1','zh-HSK1'])for(const g of fs.readdirSync('.').filter(x=>x.startsWith('book-'+f)&&x.endsWith('.js')))try{vm.runInThisContext(fs.readFileSync(g,'utf8'))}catch(e){}
const MEN=new Set(`森 石井 グエン ダニエル チェン パク ラフル 木村 ラジ ジョン 林 健太 オリバー ワン ハン ルーカス 店員 川口 吉田 アミール 田中 ケン マルコ 鈴木 カルロス アフメド アフマド パウロ 山下 大川 小川
도윤 지훈 라시드 준호 사장님 민재 리웨이 라훌 마르코 하준 아지즈 서준 카림 아마르 라울 의사 카를로스 아버지 안드레이 하산 서진 기사님 루이스 비크람 아메드 박민호 최정우 다니엘 마테오 투안 오마르 올리버 정호 마크 톰 레오 남 박 과장 정우 요나스 정 팀장 타오
Daniel Lucas David Ryan Liam Gustavo Nikhil Theo Tomás Owen Luis Kenji Ben Marcus Arjun Samuel Peter Jack Carlos Ethan Oliver Victor Robert Rahul Kwame Hiro Jin Woo Felix Abdul Tyler Samir Kofi Rafael Noah Hassan Patrick Mateo Joseph Martin Tunde Kai Gabriel Tariq Jae-min Diego Paul Arash
大卫 小刚 小明 李明 王明 小李 小王 小周 小陈 张文 王先生 陈先生 马克 民俊 王经理 医生 路人 张明 小高 乘客`.split(/\s+/));for(const x of ['박 과장','정 팀장','Jin Woo','Mr. Gupta','Mr. Tanaka'])MEN.add(x);
const h=s=>{let x=7;for(const c of s)x=Math.imul(x,31)+c.codePointAt(0)|0;return x>>>0;};
/* Written for learners, said as usual: words half in kana are misread. */
const SAY=[[/([月火水木金土日])よう日/g,'$1曜日'],[/([月火水木金土])よう(?=[とにもはの、。])/g,'$1曜'],['1かいです','一階です'],['三かいか 四かいの かいぎしつ','三階か四階の会議室'],['一日じゅう','一日中'],['555-0142','five five five, oh one four two'],['，读 yīyuàn','，读医院']];
const V={st:{f:[0,1,2,3,4],m:[5,6,7,8,9]},zh:{f:[3,8,18,23,28,33],m:[60,66,72,78,84,90]}};const out=[];
for(const [k,b] of Object.entries(PolyglotBooks)){const lang=k.slice(0,2),P=lang==='zh'?V.zh:V.st;
 for(const u of b.units){const used=new Map,t=new Set;for(const l of u.dialogue.lines){if(!used.has(l.s)){const g=MEN.has(l.s)?'m':'f',p=P[g];let i=h(l.s)%p.length,n=0;while(t.has(p[i])&&n++<p.length)i=(i+1)%p.length;t.add(p[i]);used.set(l.s,p[i]);}
  out.push({k,u:u.no,lang,sid:used.get(l.s),alt:P[MEN.has(l.s)?'m':'f'],t:l.t,...(z=>z!==l.t?{say:z}:{})(SAY.reduce((t,[a,b])=>t.replace(a,b),l.t))});}}}
fs.writeFileSync(process.argv[2],out.map(x=>JSON.stringify(x)).join('\n'));console.log(out.length);
