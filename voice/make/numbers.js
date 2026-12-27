/* Figures written out as they are said: the voices read them wrongly or in Chinese ("the rent is $1,200").
   numbers(lang,text) → the text without figures; figures(lang,text) → the figures that must be heard, see gen.py. */
const ONE='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),TEN=' ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const en=n=>n<20?ONE[n]:n<100?TEN[n/10|0]+(n%10?'-'+ONE[n%10]:''):n<1000?ONE[n/100|0]+' hundred'+(n%100?' '+en(n%100):''):[[1e9,'billion'],[1e6,'million'],[1e3,'thousand']].reduce((o,[u,w])=>o||(n>=u?en(Math.floor(n/u))+' '+w+(n%u?' '+en(n%u):''):''),'');
const ORD={one:'first',two:'second',three:'third',five:'fifth',eight:'eighth',nine:'ninth',twelve:'twelfth'};
const nth=n=>en(n).replace(/[a-z]+$/,w=>ORD[w]||(w.endsWith('y')?w.slice(0,-1)+'ieth':w+'th'));
const each=s=>[...s].map(d=>d==='0'?'oh':ONE[d]).join(' ');
/* 1995, room 508, flight 215 */
const pair=s=>{const n=+s;if(s.length===4)return s[0]==='0'?each(s):n%1000<10?en(n):n%100===0?en(n/100)+' hundred':en(n/100|0)+' '+(n%100<10?'oh ':'')+en(n%100);
 return s.length===3&&s[0]!=='0'?(n%100?ONE[n/100|0]+' '+(n%100<10?'oh ':'')+en(n%100):en(n)):s.length<3&&s[0]!=='0'?en(+s):each(s);};
const num=s=>{const [a,b]=s.replace(/,/g,'').split('.');return (a.length>1&&a[0]==='0'?each(a):en(+a))+(b?' point '+[...b].map(d=>ONE[d]).join(' '):'');};
const plural=s=>s.replace(/(\w+)$/,w=>w.endsWith('y')?w.slice(0,-1)+'ies':w.endsWith('x')?w+'es':w+'s');
const MONTH='(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan\\.?|Feb\\.?|Mar\\.?|Apr\\.?|Jun\\.?|Jul\\.?|Aug\\.?|Sept?\\.?|Oct\\.?|Nov\\.?|Dec\\.?)';
const CUR={'$':['dollar','cent'],'€':['euro','cent'],'£':['pound','pence']};
/* Before the dashes are taken for "from … to". */
const PHONE=[[/\b1-(\d{3})-(\d{3})-(\d{4})\b/g,(_,a,b,c)=>'one, '+(a==='800'?'eight hundred':each(a))+', '+each(b)+', '+each(c)],[/\b(\d{3})-(\d{3})-(\d{4})\b/g,(_,a,b,c)=>each(a)+', '+each(b)+', '+each(c)],[/\b(\d{3})-(\d{4})\b/g,(_,a,b)=>each(a)+', '+each(b)]];
const EN=[
 [/^\s*[–-]\s*(?=\d{1,2}(?::\d\d)?\s*[ap]\.m)/,'to '],[/(^|[\s(])[–−-](?=[$€£]?\d)/g,'$1minus '],[/\s+[–—-]\s+(?=[\w$€£])/g,', '],
 [/\b(an?|the|this|that|your|each|our|her|his|A|The|Our|Your) ([$€£])([\d,]+)(?:\.00)? (?!million|billion|thousand|we\b|you\b|they\b|he\b|she\b|I\b|it\b|out\b|to\b|for\b|from\b|in\b|on\b|at\b|per\b|and\b|or\b|is\b|was\b|that\b)(?=[a-z])/g,(_,d,c,n)=>d+' '+num(n)+' '+CUR[c][0]+' '],
 [/([$€£])([\d,]*\d(?:\.\d+)?) (million|billion|thousand)(?=\s+(\w+))?/g,(_,c,n,u)=>num(n)+' '+u+' '+CUR[c][0]+'s'],
 [/([$€£])([\d,]*\d)(?:\.(\d\d))?(?!\d)/g,(_,c,n,b)=>{const a=num(n),[x,y]=CUR[c],p=b&&+b?en(+b)+' '+(y==='pence'?y:+b===1?y:y+'s'):'';return +n.replace(/,/g,'')||!p?a+' '+x+(a==='one'?'':'s')+(p?' and '+p:''):p;}],
 [/\b12:00 (?=noon|midnight)/g,'twelve '],[/\b(\d{1,2}):(\d\d)(\s*[ap]\.?m\b)?/gi,(_,h,m,p='')=>en(+h)+(+m?' '+(+m<10?'oh ':'')+en(+m):p?'':" o'clock")+(p?' '+p.trim():'')],[/ o'clock(?=,? (?:to|and|or) (?:\d|[a-z]+(?:[ -][a-z]+)? [ap]\.?m|[a-z]+ o'clock))/g,''],
 [new RegExp('\\b(\\d{1,2}) ('+MONTH+')\\b','g'),(_,d,m)=>'the '+nth(+d)+' of '+m],
 [new RegExp('\\b('+MONTH+') (\\d{1,2})\\s*(?:[–-]|to|and)\\s*(\\d{1,2})\\b(?![:,.]\\d| ?[ap]\\.m)','g'),(m,a,b,c)=>a+' '+nth(+b)+(/and/.test(m)?' and ':' to ')+nth(+c)],
 [new RegExp('\\b('+MONTH+') (\\d{1,2})(?:st|nd|rd|th)?\\b(?!:)','g'),(_,m,d)=>m+' '+nth(+d)],[/\b(\d+)(?:st|nd|rd|th)\b/g,(_,n)=>nth(+n)],
 [/\b((?:1[5-9]|20)\d\d|\d0)(?:'?s)\b/g,(_,n)=>plural(pair(n))],[/(\d)\s*°\s*F/g,'$1 degrees Fahrenheit'],[/(\d)\s*°\s*C/g,'$1 degrees Celsius'],[/(\d)\s*%/g,'$1 percent'],
 [/(?<![\d.,])(\d[\d,]*(?:\.\d+)?) (kg|km|cm|mm|ml|GB|g)\b/g,(_,n,u)=>n+' '+{kg:'kilogram',km:'kilometer',cm:'centimeter',mm:'millimeter',ml:'milliliter',GB:'gigabyte',g:'gram'}[u]+(n==='1'?'':'s')],
 [/\b([A-Z]{2,3})(?:-| |(?=\d))(\d+)(?:-([A-Z])\b)?/g,(m,a,n,b)=>/^(OR|AND|THE|FOR|TO|OF|IN)$/.test(a)?m:[...a].join(' ')+' '+pair(n)+(b?' '+b:'')],[/\b([A-Z])-?(\d+)(?=\D|$)/g,(_,a,n)=>a+' '+pair(n)],[/\b(\d+)-?([A-Z])\b/g,(_,n,a)=>pair(n)+' '+a],
 [/\b((?:[Rr]ooms?|Suite|[Ee]xtension|[Ff]light|[Tt]rain|[Oo]rder|ORDER|[Ii]nvoice|No\.|[Nn]umbers?|[Tt]icket|Batch|Lots?|ISO|[Pp]olicy|[Cc]ode|call) )(\d{3,})(?:( to | through )(\d{3,}))?\b(?![,.]\d)/g,(_,w,a,t,b)=>w+pair(a)+(t?t+pair(b):'')],
 [/(?<![\d,.])((?:1[5-9]|20)\d\d)(?![\d,]*\d|\.\d)/g,(_,n)=>pair(n)],[/(?<![\d,.])(\d{4,})(?![,.]?\d)/g,(_,n)=>n.length===4?pair(n):each(n)],
 [/\d[\d,]*(?:\.\d+)?(?<!,)/g,num]];
/* Korean */
const SINO=n=>{if(!n)return '영';let o='';for(const [u,w] of [[1e8,'억 '],[1e4,'만 '],[1,'']]){const q=Math.floor(n/u);n%=u;if(q)o+=(q===1&&w==='만 '?'':[...String(q)].map((d,i,a)=>d==='0'?'':(d==='1'&&i<a.length-1?'':'영일이삼사오육칠팔구'[d])+['','십','백','천'][a.length-1-i]).join(''))+w;}return o.trim();};
const OWN=n=>['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'][n/10|0]+['','한','두','세','네','다섯','여섯','일곱','여덟','아홉'][n%10];
const own=n=>n===20?'스무':OWN(n),call=s=>[...s].map(d=>'공일이삼사오육칠팔구'[d]).join('');
const KO=[[/\b(\d{2,3})-(\d{3,4})-(\d{4})/g,(_,a,b,c)=>[a,b,c].map(call).join(', ')],[/(\d),(?=\d{3})/g,'$1'],[/(\d{1,2}):(\d\d)/g,(_,h,m)=>own(+h)+' 시'+(+m?' '+SINO(+m)+' 분':'')],
 [/(\d+)\.(\d+)/g,(_,a,b)=>SINO(+a)+' 점 '+call(b).replace(/공/g,'영')+' '],[/(\d+)\s*[~～–]\s*(?=\d)/g,'$1에서 '],
 [/(\s|\d|^)\s*(kg|km|cm|mm|ml|mg|g)(?![A-Za-z])/g,(m,a,u)=>/\d/.test(a)||a===' '?a+{kg:'킬로그램',km:'킬로미터',cm:'센티미터',mm:'밀리미터',ml:'밀리리터',mg:'밀리그램',g:'그램'}[u]:m],[/%/g,'퍼센트'],[/(?<![\d,.])11[29](?!\d|[가-힣]*원)/g,call],[/((?:전화|번호|상담)[^\d\n]{0,6}|)(?<!\d)(\d{3,4})(?= 콜센터|로(?:\s|$))/g,(m,a,n)=>a+call(n)],
 [/(?<![\d제])1(?=[천백만] ?)/g,''],[/(?<!\d)(\d{1,2})(?=\s?(개(?!월|국|년)|명|살|시(?!리|간)|시간|마리|잔|권|곳|가지|송이|그릇|포기|팀|건))/g,(_,n,u)=>!+n?n:(+n<=20||/^[개살시]$/.test(u)?own(+n):SINO(+n))+' '],
 [/(?<!\d)6월/g,'유월'],[/(?<!\d)10월/g,'시월'],[/(\d+)(?=[가-힣])/g,(_,n)=>SINO(+n)],[/\d+/g,n=>SINO(+n)],[/ {2,}/g,' ']];
/* Japanese, Chinese */
const HAN=(n,zh)=>{if(!n)return '〇';let o='';for(const [u,w] of [[1e8,zh?'亿':'億'],[1e4,'万'],[1,'']]){const q=Math.floor(n/u);n%=u;if(q)o+=[...String(q)].map((d,i,a)=>{const p=a.length-1-i;return d==='0'?'':(d==='1'&&p&&(!zh||p===1&&a.length===2)?'':'〇一二三四五六七八九'[d])+['','十','百','千'][p];}).join('')+w;}return o;};
const JA=[[/[０-９]/g,c=>String.fromCharCode(c.charCodeAt()-0xfee0)],[/\b(\d{2,4})-(\d{2,4})-(\d{4})/g,(_,...a)=>a.slice(0,3).map(s=>[...s].map(d=>'ゼロ 一 二 三 四 五 六 七 八 九'.split(' ')[d]).join('')).join('、')],[/(\d),(?=\d{3})/g,'$1'],
 [/([NQ])([1-9])/g,(_,a,d)=>(a==='N'?'エヌ':'キュー')+' いち に さん よん ご ろく なな はち きゅう'.split(' ')[d]],[/A(\d{4})/g,(_,n)=>'エー、'+[...n].map(d=>'ゼロ 一 二 三 四 五 六 七 八 九'.split(' ')[d]).join('、')],
 [/(\d+)\.(\d+)/g,(_,a,b)=>HAN(+a)+'点'+[...b].map(d=>'〇一二三四五六七八九'[d]).join('')],[/(\d+)%/g,(_,n)=>HAN(+n)+'パーセント'],[/(?<!\d)10分/g,'じゅっぷん'],[/月1日/g,'月ついたち'],[/\d+/g,n=>HAN(+n)]];
const ZH=[[/(\d{4})(?=年)/g,(_,n)=>[...n].map(d=>'〇一二三四五六七八九'[d]).join('')],[/\d+/g,n=>HAN(+n,true)]];
const R={en:EN,ko:KO,ja:JA,zh:ZH};
exports.numbers=(lang,t)=>/\d|[０-９]|%/.test(t)?R[lang].reduce((x,[a,b])=>x.replace(a,b),t):t;
exports.phones=(lang,t)=>lang==='en'?PHONE.reduce((x,[a,b])=>x.replace(a,b),t):t;
exports.figures=(lang,t)=>((lang==='ko'?t.replace(/(?<!\d)1(?=[천백만])/g,''):t).normalize('NFKC').replace(/(\d),(?=\d{3})/g,'$1').replace(/:00|\.00/g,'').match(/\d+/g)||[]);
