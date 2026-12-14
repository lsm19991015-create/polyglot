/* Kotoba semantic illustrations. Original local SVG; raw content is never interpolated.
   A picture is returned only when it really shows the meaning of a word (exact headword or primary gloss),
   or a concrete thing named in a sentence/passage. There is no generic fallback: no match means no picture. */
(() => {
'use strict';
const I='#354a5d',W='#fffdfa',C='#fff4dd',Y='#f9d47c',M='#8bcfbe',B='#b2d5f1',R='#f3aeb7',L='#c8b9e8',V='#de818d',G='#7fae91',D='#75768e',S='#f3c9ad',O='#c99e80';
const r=(x,y,w,h,f=W,rr=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rr+'" fill="'+f+'"/>';
const c=(x,y,rad,f=W)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+f+'"/>';
const p=(d,f='none')=>'<path d="'+d+'" fill="'+f+'"/>';
const e=(x,y,rx,ry,f=W)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
const t=(x,y,s,a)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+a+'</g>';
const spark=(x,y,s=1)=>t(x,y,s,'<g stroke="none">'+p('M0-10q1 8 10 10-8 1-10 10-1-8-10-10 8-1 10-10Z',Y)+'</g>');
const paper=(x=-23,y=-31,w=46,h=62,f=W)=>r(x,y,w,h,f)+p('M'+(x+9)+' '+(y+17)+'h'+(w-18)+'m-'+(w-18)+' 9h'+(w-18)+'m-'+(w-18)+' 9h'+(w-23));
const check=(x=0,y=0,s=1)=>t(x,y,s,c(0,0,19,M)+p('m-8 0 6 6 12-13'));
const cloud=(x=0,y=0,s=1)=>t(x,y,s,p('M-29 7q-12 0-12-10 0-11 13-11 5-13 18-13 12 0 17 11 10-3 16 5 13 17-6 18Z',W));
const sun=(x=0,y=0,s=1)=>t(x,y,s,c(0,0,16,Y)+p('M0-29v7m0 44v7m-29-29h7m44 0h7M-22-22l5 5m34 34 5 5m0-44-5 5m-34 34-5 5'));
const clock=(f=W)=>c(0,0,30,f)+p('M0-20v20l12 7M0-28v4m0 48v4m-28-28h4m48 0h4');
const wheel=(x,y,rad=8)=>c(x,y,rad,D)+c(x,y,rad*.35,W);
const bus=(f=Y)=>r(-37,-23,74,42,f,10)+r(-31,-16,61,16,W,3)+p('M-13-16V0M10-16V0M-33 9h6m55 0h6')+wheel(-26,20)+wheel(26,20);
const build=(f=C)=>r(-30,-24,60,54,f,4)+r(-8,12,16,18,B,2)+r(-22,-13,12,11,W,2)+r(10,-13,12,11,W,2);
const bed=(f=B)=>r(-36,-24,22,46,C,4)+r(-28,-3,64,25,f,3)+r(-26,-13,19,12,W,5)+p('M-36 21v9m72-9v9');
const tree=(f=G)=>p('M-4 35V5H5v30Z',O)+c(-13,0,14,f)+c(12,1,14,f)+c(0,-15,18,f);
const book=(f=L)=>p('M-36-22q17-9 36 2 19-11 36-2v45q-17-7-36 2-17-9-36-2Z',f)+p('M0-20v44m-27-31q12-2 19 3m-19 6q12-2 19 3m34-12q-11-2-18 3m18 6q-11-2-18 3');
const pin=(f=R)=>p('M0 33Q-28-2-28-11a28 28 0 1 1 56 0Q28-2 0 33Z',f)+c(0,-10,9);
const person=(f=B)=>p('M-26 33V19Q-24-1 0-1t26 20v14Z',f)+c(0,-16,17,S)+p('M-17-15v-5q3-19 21-13 10 3 13 15-14-5-17-10-6 12-17 13Z',D)+p('M-5-14h.8m9 0h.8m-9 6q3 2 6 0');
const box=(f=Y)=>p('M-32-16-22-31h44l10 15v45h-64Z',f)+p('M-32-16h64m-40-15-3 15V1h21v-17l-3-15m-32 46h13');
const chat=(f=W)=>p('M-32-20h64q7 0 7 6v23q0 6-7 6h-22l-13 10v-10h-29q-7 0-7-6v-23q0-6 7-6Z',f)+p('M-22-7h44m-44 10h30');
const phone=(f=M)=>r(-21,-33,42,67,f,9)+r(-16,-25,32,46,W,3)+p('M-5-29H5m-8 57h6');
const laptop=(f=L)=>r(-35,-28,70,47,f,6)+r(-29,-22,58,34,W,3)+p('M-41 21h82q0 10-9 10h-64q-9 0-9-10Z',C)+p('M-5 24H5');
const envelope=(f=C)=>r(-35,-22,70,45,f,6)+p('m-32-17 32 23 32-23m-32 4-32 34m32-34 32 34');
const plate=(f=C)=>e(0,17,40,12,f)+e(0,17,30,7,W);
const cup=(f=R)=>p('M-20-19h40l-3 43h-34Z',f)+p('M21-10q20 0 18 11-2 8-20 8M-11-25q-7-7 0-13m12 13q-7-7 0-13m12 13q-7-7 0-13');
const leaf=()=>p('M-31 20q9-43 63-48 3 50-54 55Zm8-3 38-30m-24 19-2-14m13 5 16 1',G);
const scales=()=>p('M0-29v55m-24 2h48m-56-47h64m-56 0-12 28h24Zm48 0-12 28h24Z',C)+c(0,-20,4,Y);
const calendar=()=>r(-34,-26,68,56,C,6)+r(-34,-26,68,13,R,4)+p('M-21-33v12m42-12v12m-42 26h19m-19 10h14')+check(17,11,.56);
const car=(f=R)=>p('M-39 5-28-3-20-18h39L30-3l10 8v16h-79Z',f)+p('M-19-4l6-10H13l7 10Z',B)+wheel(-24,22)+wheel(24,22);
/* paper takeout bag with a lidded cup and straw beside it */
const takeout=()=>p('M-38-10h42l4 44h-50Z',O)+p('M-38-10l6-8h30l6 8')+p('M-26-12v-8q0-8 8-8t8 8v8')+r(-28,4,24,15,C,3)+p('M-22 11h12')+
 p('M12-12h26l-4 46H16Z',W)+r(9,-20,32,9,R,4)+p('M14 4h22')+p('M27-20l5-15h8');
/* inside a shop: shelves with goods on the left, a counter with a till on the right, lamp above */
const shopInside=()=>r(-42,-30,44,62,C,3)+p('M-42-10h44M-42 10h44')+r(-37,-24,9,14,R,2)+r(-25,-21,8,11,Y,2)+r(-14,-25,10,15,M,2)+
 r(-37,-3,12,13,B,2)+r(-22,-6,9,16,L,2)+r(-10,-2,9,12,Y,2)+c(-33,22,5,V)+c(-21,22,5,Y)+r(-12,17,10,10,M,2)+
 r(10,2,34,30,O,3)+r(16,-14,22,16,L,3)+r(20,-11,14,6,W,1)+p('M27-38v8')+p('M19-30h16l-3-6h-10Z',Y)+p('M-46 32h92');
const taxi=()=>car(Y)+r(-9,-27,18,9,W,2)+p('M-5-22.5h10');
const chair=()=>r(-22,-38,12,44,O,4)+r(-24,2,46,10,O,4)+p('M-19 12v24m36-24v24m-36-12h36');
const palette={travel:['#edf4fb','#e1ecf6','#d7e7fa'],food:['#fff3e4','#f5e7d8','#f9d9b4'],home:['#fff1ed','#f2e0de','#f6d9d7'],nature:['#edf6e9','#dfead8','#d6e9cd'],people:['#faf0fa','#ede1f0','#eddbea'],work:['#edf1fa','#dfe7f5','#d6e0f5'],health:['#eaf6f5','#dceeea','#d6ecea'],idea:['#f3eef9','#e9e2f3','#e4daf2'],time:['#fff5e0','#f4ead5','#f5e1b7']};
const items=[], jaExact=new Map(), koExact=new Map(), byId=new Map(), conflicts=[];
const isHan=/[\p{Script=Han}]/u;
const clean=(s)=>typeof s==='string'?s.slice(0,16000).normalize('NFKC').toLowerCase().replace(/\s+/gu,'').replace(/[。、？！!?.,，・「」『』"'’~〜～:：()（）\[\]【】]/gu,''):'';
/* Keyword markers (any combination at the end of a keyword):
   "!" = only as a whole headword, never searched for inside sentences.
   "*" = Japanese homograph (バス bus/bath): the Korean gloss must also name this picture.
   "~" = Korean homograph (공원 公園/工員, 회의 會議/懷疑, 산 山/酸): never trusted as a gloss on its own;
         it needs the English gloss (Korean pack) or the English/Chinese headword (en/zh lists) to agree. */
function keys(s){
 return s.split('|').map(raw=>{
   const flag=(raw.match(/[!*~]+$/)||[''])[0];
   const text=raw.slice(0,raw.length-flag.length);
   return {k:clean(text),raw:text,wordOnly:/[!*]/.test(flag),confirm:flag.includes('*'),homograph:flag.includes('~')};
 }).filter(x=>x.k);
}
const plainList=s=>new Set((s||'').split('|').map(x=>x.trim().toLowerCase()).filter(Boolean));
function add(id,label,color,ja,ko,draw,confirm={}){
 const a=keys(ja),b=keys(ko), entry={id,label,color,a,b,draw,en:plainList(confirm.en),zh:plainList(confirm.zh),han:new Set([...a.map(x=>x.k).join('')].filter(ch=>isHan.test(ch)))};
 items.push(entry);byId.set(id,entry);
 const put=(map,x)=>{const had=map.get(x.k);if(!had)map.set(x.k,{item:entry,key:x});else if(had.item!==entry)conflicts.push(x.k);};
 a.forEach(x=>put(jaExact,x));b.forEach(x=>put(koExact,x));
}
/* Every keyword names exactly the thing drawn. Homographs, verbs whose picture would only show an object,
   people, places that the drawing does not show, and broad abstract words are deliberately left out. */
add('rail','전철과 기차','travel','電車|列車|新幹線|地下鉄|特急|汽車|電鉄|終電|メトロ!|でんしゃ!','전철~|열차|지하철|신칸센|기차|특급열차|전동차',()=>bus(M)+p('M-35 31h70m-58 4h45'),{en:'train|subway|railway|metro|tram|commuter train',zh:'电车|地铁'});
add('platform','역','travel','駅|駅前|駅舎|終着駅|停車駅|ホーム*|プラットホーム|えき!','역!|기차역|전철역|지하철역|승강장|플랫폼',()=>bus(B)+r(-41,-40,32,15,C,3)+p('M-26-37v8m-10-4h21M-44 28h88'));
add('ticket','표와 티켓','travel','切符|乗車券|入場券|搭乗券|回数券|チケット|整理券|定期券|優待券|きっぷ!','승차권|입장권|탑승권|정기권|티켓|차표|기차표|버스표|입장표|승차표',()=>p('M-36-20h72v13a7 7 0 0 0 0 14v13h-72V7a7 7 0 0 0 0-14Z',C)+p('M18-15v5m0 6v6m0 5v7m-44-22h33m-33 10h24'));
add('bus','버스','travel','バス*|高速バス|路線バス|夜行バス|観光バス|市バス','버스|시외버스|고속버스|시내버스|관광버스|마을버스',()=>bus());
add('car','자동차','travel','車!|自動車|乗用車|マイカー|レンタカー|カー*|くるま!','자동차|승용차|렌터카',car);
add('taxi','택시','travel','タクシー','택시',taxi);
add('plane','비행기와 공항','travel','飛行機|航空機|旅客機|ジェット機|空港|エアポート|飛行場|フライト!|ひこうき!','비행기|항공기|여객기|공항|비행장',()=>p('M-40 2-20 7-6 2 11-18 9-2-7 18 28-8 9 4-7 8-29 9-13 22-9 1 6-17-19 4-17-13Z',B)+cloud(-16,29,.35));
add('boat','배와 항구','travel','船|船舶|客船|フェリー|汽船|旅客船|港!|ふね!','선박|여객선|페리|유람선|항구|여객 터미널!',()=>p('M-39 9h78L26 28h-54Z',B)+r(-21,-6,38,15,W,3)+r(-12,-17,14,10,R,1)+p('M-42 35q7-5 14 0t14 0t14 0t14 0t14 0t14 0'));
add('bike','자전거','travel','自転車|サイクリング|レンタサイクル|ママチャリ|じてんしゃ!','자전거|사이클링',()=>c(-24,12,17)+c(26,12,17)+p('M-24 12-9-11 8 12h-32m15-23h24l11 23m-11-23-5-13h12m-37 13-4-7h-8'));
add('map','지도','travel','地図|案内図|路線図|地図帳|ちず!','약도|노선도|지도책|지도 앱',()=>p('M-38-24-13-31l25 8 25-8v54l-25 8-25-8-25 8Z',C)+p('M-13-31v54m25-46v54m-45-16 15-15 15 8 25-13')+t(25,-16,.45,pin()));
add('door','문과 출입구','travel','ドア|扉|入口|入り口|出口|非常口|出入口|出入り口|玄関|いりぐち!|でぐち!','출입문|입구|출구|비상구|현관|현관문|출입구',()=>r(-29,-33,44,65,C,3)+p('M-22-29 5-35v67l-27-5Z',M)+c(-2,4,2,I)+t(25,15,.55,p('M-23 0h46m-12-12L23 0 11 12')));
add('hotel','호텔과 숙소','travel','ホテル|旅館|宿|宿泊|宿泊施設|客室|ビジネスホテル|民宿|宿屋','호텔|숙소|숙박|여관|객실~|모텔|민박|숙박 시설',()=>bed()+r(23,-29,18,13,W,2)+p('M-44 34h88'),{en:'guest room|room|guestroom',zh:'客房'});
add('calendar','달력','time','カレンダー|暦!|日付!|日にち!|予定表|こよみ!','달력|캘린더|날짜!|일정표',calendar);
add('key','열쇠','home','鍵|合鍵|合い鍵|スペアキー|カギ!|かぎ!','열쇠|보조 열쇠|여벌 열쇠|키 홀더',()=>c(-17,-1,17,Y)+c(-19,-2,6,W)+p('M-1-6h39v9h-7v9h-8V4H-1Z',Y)+r(12,-27,24,14,C,3));
add('padlock','자물쇠','home','南京錠|錠前','자물쇠',()=>p('M-17-7v-10q0-16 17-16t17 16v10')+r(-27,-8,54,40,L,6)+c(0,8,4,Y)+p('M0 12v8'));
add('bag','여행 가방과 짐','travel','荷物|手荷物|スーツケース|キャリーバッグ|キャリーケース|旅行かばん|旅行鞄|にもつ!','짐!|수하물|여행 가방|캐리어|여행용 가방',()=>p('M-11-20v-9h22v9')+r(-25,-20,50,49,L,7)+p('M-12-13v33m24-33v33')+c(-15,32,3,D)+c(15,32,3,D));
add('money','돈','work','お金|現金|紙幣|硬貨|小銭|お札|お釣り|釣り銭|コイン!|おかね!','돈|현금|동전|지폐|잔돈|거스름돈|화폐',()=>r(-39,-22,62,39,M,4)+c(-8,-3,13,W)+p('M-18-5h21m-16 4h11')+c(24,16,16,Y)+p('M20 10l4 5 5-5m-9 9h9m-5-3v10'));
add('shop','가게','food','店|店舗|商店|売店|小売店|お店|販売店|スーパー|スーパーマーケット|コンビニ|コンビニエンスストア|百貨店|デパート|みせ!','가게|상점|점포|슈퍼마켓|슈퍼|편의점|백화점|구멍가게|소매점',()=>build()+p('M-35-25-30-36h59l6 11v9q-7 6-14 0-7 6-14 0-7 6-14 0-7 6-14 0-7 6-14 0Z',R)+p('M-21-36v20m14-20v20m14-20v20m14-20v20'));
add('shop-inside','가게 안','food','店内|売り場|店の中|店内飲食|イートイン','매장 안|가게 안|점내|매장 내|가게 내부|매장 내 식사',shopInside);
add('takeout','포장 주문','food','持ち帰り|お持ち帰り|テイクアウト|テークアウト|持ち帰り用','테이크아웃|포장 주문|포장 판매|가지고 가기|포장해 가기',takeout);
add('shirt','옷','home','服!|洋服|衣服|衣類|シャツ|tシャツ|ティーシャツ|ワイシャツ|ブラウス|ふく!','옷|의류|의복|셔츠|티셔츠|와이셔츠|블라우스',()=>p('M-10-30q10 11 20 0l15 5 15 17-14 12-9-8v34h-34V-4l-9 8-14-12 15-17Z',B)+p('M-10-29q10 19 20 0'));
add('shoes','신발','home','靴|スニーカー|運動靴|革靴|上履き|くつ!','신발|운동화|스니커즈|실내화',()=>p('M-33 17V-9q11 1 16-11l15 9 12 12 26 5v18h-69Z',R)+p('M-33 17h69m-45-21-5 5m12 0-5 5m12-1-5 5'));
add('meal','식사','food','食事|料理|ご飯|定食|食べ物|ごはん!','식사|음식|요리|밥|정식~!|먹을거리|끼니',()=>plate()+p('M-30 4q1-10 8-12 2-11 12-10 7-10 15-1 10-3 15 5 8-1 11 10Z',W)+p('M-31 6h62q-6 22-31 22T-31 6Z',B)+p('M4-17 32-29m-23 16 29-11'));
add('coffee','차와 커피','food','コーヒー|珈琲|紅茶|お茶|抹茶|喫茶店|カフェ|緑茶|カップ!|ちゃ!|おちゃ!','커피|홍차|녹차|찻집|카페|커피숍|찻잔|커피잔',()=>e(1,25,33,7,C)+cup());
add('water','물','food','水!|飲料水|ミネラルウォーター|水筒|ペットボトル|ボトル!|みず!','물!|생수|식수|물병|마실 물|먹는 물|생수병',()=>r(-15,-34,30,11,B,3)+p('M-10-23v7q-8 3-10 11v29q0 6 6 6h28q6 0 6-6V-5q-2-8-10-11v-7Z',W)+p('M-20 5q10-7 20 0 10 7 20 0v19q0 6-6 6h-28q-6 0-6-6Z',B));
add('apple','사과','food','りんご|リンゴ|林檎|青りんご|アップル!','사과 열매|풋사과|사과나무 열매',()=>p('M0-13q-17-12-28 0-14 15 2 36 6 8 16 6 10-4 18 0 13 4 23-16 7-17-4-27-10-9-27 1Z',V)+p('M0-13q-3-11-9-16m10 8q11-17 25-12-4 13-25 12Z',G));
add('fruit','과일','food','果物|くだもの|果実|フルーツ','과일|과실~!|생과일',()=>plate()+c(-13,-4,15,R)+c(9,2,15,Y)+c(20,-8,12,L)+p('M-13-19q4-8 11-5m11 12q2-9 9-10'),{en:'fruit',zh:'果实'});
add('vegetable','채소','food','野菜|青果|やさい!','채소|야채|푸성귀',()=>t(-15,12,.7,p('M-31 20q9-33 37-31 18 7-1 24-12 10-36 7Z',Y))+t(8,-16,.44,leaf())+c(21,10,15,V)+p('M21-4l5-7m-5 7-6-5m-26 16-6-7'));
add('egg','달걀','food','卵!|鶏卵|玉子|目玉焼き|たまご!|タマゴ!','달걀|계란|달걀프라이|계란 프라이|계란프라이',()=>p('M-30 1q5-17 18-13 12-20 31-9 12 6 9 16 15 8 7 21-5 9-23 7-23 14-38-2-10-9-4-20Z',W)+c(4,2,12,Y));
add('fish','생선','food','魚|鮮魚|さかな!|サカナ!','생선|물고기',()=>p('M-37 0q25-33 51-8l21-14v44L14 8Q-12 33-37 0Z',B)+c(-23,-3,2,I)+p('M-13-14q11 12 0 27m19-13h7'));
add('bread','빵','food','パン!|食パン|ブレッド!','빵!|식빵',()=>p('M-25 29v-31q-14-8-11-19 4-15 36-15t36 15Q39-10 25-2v31Z',O)+p('M-18 22v-28q-14-7-9-15 3-8 27-8t27 8q5 8-9 15v28Z',C));
add('sweets','케이크와 디저트','food','ケーキ|カップケーキ|デザート|ショートケーキ','케이크|컵케이크|디저트|조각 케이크',()=>p('M-28-5h56l-8 33h-40Z',R)+p('M-29-4q-8-13 6-16 2-11 15-10 11-10 20 1 12-2 15 8 16 3 4 17Z',W)+c(1,-34,6,V)+p('M-17 7l4 14m13-14v14m17-14-4 14'));
add('pot','냄비','food','鍋|お鍋|土鍋|両手鍋|片手鍋|なべ!','냄비|양수 냄비|편수 냄비|뚝배기',()=>p('M-29-5h58v21q-1 12-12 12h-34q-11 0-12-12Z',R)+p('M-30 5h-9m68 0h10M-31-6h62m-43-1 4-7H8l4 7m-24-13q-5-6 0-12m12 12q-5-6 0-12m12 12q-5-6 0-12'));
add('home','집','home','家!|家屋|住宅|一戸建て|一軒家|自宅|実家|マイホーム|いえ!','집!|주택|단독주택|가옥|자택|우리 집',()=>build(C)+p('M-39-20 0-43l39 23Z',R)+t(37,16,.45,tree()));
add('sofa','소파와 가구','home','ソファ|ソファー|家具','소파|가구~!|쇼파',()=>r(-31,-26,62,40,L,8)+r(-39,-1,78,19,L,7)+r(-29,-15,24,14,R,3)+r(5,-15,24,14,C,3)+p('M-28 18v9m56-9v9'),{en:'furniture',zh:'家具'});
add('chair','의자','home','椅子|いす!|チェア','의자|걸상',chair);
add('sleep','잠과 침대','home','寝る|眠る|睡眠|ベッド|寝室|就寝|眠り|ねる!','자다|잠!|수면~!|침대|침실|잠자다|잠들다',()=>bed(L)+p('M21-31q-16 10 1 21-25 2-19-14 3-7 18-7Z',Y)+spark(34,-23,.5),{en:'sleep|slumber',zh:'睡眠'});
add('wash','세탁','home','洗濯|洗濯機|洗濯物|洗濯する','세탁|빨래|세탁기|빨래하다|세탁하다|빨랫감',()=>r(-30,-31,60,64,W,6)+p('M-30-15h60')+c(-20,-24,2,V)+c(-12,-24,2,Y)+c(0,8,16,B)+p('M-14 7q7-7 14 0t14 0'));
add('bath','목욕과 욕조','home','風呂|お風呂|浴槽|湯船|入浴|浴室|風呂場|バスタブ|おふろ!','목욕|욕조|욕실|목욕하다|목욕탕 욕조',()=>p('M-36 1h72l-4 17q-3 10-13 10h-39q-10 0-13-10Z',C)+p('M-24 27v7m48-7v7m-52-33v-15q0-8 9-8 6 0 8 7')+c(3,-10,6,B)+c(14,-20,8,W)+c(25,-9,5,B));
add('trash','쓰레기통','nature','ごみ箱|ゴミ箱|くず箱|くずかご|ごみ!|ゴミ!','쓰레기|쓰레기통|휴지통',()=>p('M-25-15h50l-5 46h-40Zm-8-2h66m-39-1 3-10h13l3 10m-18 17v17M0-1v17m9-17v17',M)+spark(35,-26,.7));
add('umbrella','우산','nature','傘|雨傘|日傘|折りたたみ傘|折り畳み傘|相合傘|相合い傘|大雨|雨!','우산|양산|접이식 우산|소나기|폭우|우천',()=>p('M-38-2q7-28 38-28T38-2q-11-13-23 0Q0-13-15-2-27-14-38-2Z',L)+p('M0-29v50q0 13 10 13 8 0 8-9M-21-30l-7 12m55-11-6 12m13 6-4 8'));
add('weather','날씨','nature','天気|天候|天気予報|気象|てんき!','날씨|일기예보|일기 예보|기상 예보|일기도',()=>sun(13,-8,.84)+cloud(-8,7,.75));
add('sun','해와 맑음','nature','太陽|晴れ|快晴|日差し|日光|お日様|晴天','태양|햇빛|햇살|맑음|쾌청|해님|일광',()=>sun(0,0,1.25));
add('cloud','구름','nature','雲|曇り|雨雲|くもり!','구름|흐림|먹구름|비구름',()=>cloud(10,-12,.62)+cloud(-6,8,1.05));
add('snow','눈과 눈사람','nature','雪|雪だるま|大雪|初雪|降雪|ゆき!','눈사람|첫눈|폭설|함박눈|눈송이|대설',()=>c(0,16,21,W)+c(0,-14,16,W)+p('M-17 4-32-5m51 9L32-5M-5-15h.8m8 0h.8m-3 4 8 3-8 3m-2 21h.8m-1 8h.8')+spark(-29,-25,.67)+spark(29,-25,.8));
add('mountain','산','nature','山!|山岳|山脈|山頂|登山|やま!','산~!|산맥|등산|산꼭대기|산봉우리|산악',()=>p('M-44 27-11-30 8 4l11-17 28 40Z',G)+p('M-22-11-11-30 2-8l-8-4-5 5-5-2Zm33 7 8-13 10 13-6-1-5 3Z',W)+sun(34,-25,.44),{en:'mountain|mount|hill',zh:'山'});
add('river','강과 다리','nature','川!|河川|川沿い|橋!|鉄橋|かわ!','강~!|하천|강물|강가|강변|교량',()=>p('M-25-31H13L4-5l28 32H-6L-41-2Z',B)+p('M-45-4h90v9h-90Z',O)+p('M-40-4v-10m13 10v-10m13 10v-10m14 10v-10m14 10v-10m13 10v-10m13 10v-10m-80 0h80'),{en:'river|stream',zh:'河|江|河流'});
add('ocean','바다','nature','海!|海辺|海洋|大海|波!|うみ!','바다|바닷가|파도|해양|대양|바닷물',()=>sun(24,-17,.64)+p('M-43 11q7-6 14 0t14 0t14 0t14 0t14 0t14 0V30h-84Z',B)+p('M-39 21q7-5 14 0t14 0t14 0t14 0t14 0'));
add('park','나무와 숲','nature','木!|木々|森|森林|林!|並木|街路樹|公園|樹木|き*','나무|숲|수풀|삼림|가로수|공원~|수목',()=>t(-16,-1,1,tree())+t(19,4,.72,tree())+p('M-43 34h86'),{en:'park',zh:'公园'});
add('leaf','잎','nature','葉|葉っぱ|木の葉|若葉|は*','잎!|나뭇잎|잎사귀|이파리|잎새',()=>t(0,2,1.15,leaf()));
add('flower','꽃','nature','花!|お花|草花|桜|桜の花|はな*','꽃|꽃송이|벚꽃|화초',()=>p('M0 26V-7m0 25q-18-16-23-7 4 10 23 7Zm0-4q16-14 22-5-4 10-22 5Z',G)+c(0,-20,11,R)+c(12,-10,11,R)+c(7,4,11,R)+c(-8,4,11,R)+c(-15,-10,11,R)+c(-1,-8,8,Y));
add('dog','개','nature','犬|子犬|小犬|愛犬|イヌ!|いぬ!|ドッグ!','강아지|반려견|애완견|강아지 인형!',()=>c(0,1,26,C)+p('M-20-16q-21-7-19 17 0 11 9 13 6-3 10-12Zm40 0q21-7 19 17 0 11-9 13-6-3-10-12Z',O)+c(-9,1,2,I)+c(9,1,2,I)+e(0,12,8,5,D)+p('M0 17q-5 7-10 4m10-4q5 7 10 4'));
add('cat','고양이','nature','猫|子猫|仔猫|飼い猫|ねこ!|ネコ!|キャット!','고양이|새끼 고양이|아기 고양이|길고양이',()=>p('M-26 2v-27l17 11q9-3 18 0l17-11V2q4 27-26 27T-26 2Z',Y)+c(-8,4,2,I)+c(8,4,2,I)+p('M-4 10h8l-4 5Zm4 5q-6 7-10 3m10-3q6 7 10 3m-25-5-17-3m17 8-16 3m46-8 17-3m-17 8 16 3'));
add('bird','새','nature','鳥!|小鳥|野鳥|鳥類','작은 새|들새|산새|새 한 마리',()=>p('M-28 14q10-34 34-34 16 0 21 16l11 4-12 6q-2 12-22 18-14 4-32-10Z',B)+p('M-26 13-41 5l13-2m19 7q11-17 23-13-2 10-13 15m-4 11v9m13-12v12')+c(18,-8,2,I));
add('handshake','악수','people','握手','악수!|악수하다',()=>p('M-43 5-26-15l17 8 9-5 15 6 14-10L43 5 28 22l-14-2L0 25l-14-6-14 3Z',S)+p('M-43 5-29-18l10 7-14 26Zm86 0L29-18l-10 7 14 26Z',B)+p('M-14 19-4 8m5 17 10-11m3 7 10-10M-9-7l-6 12 10 1L3-3'));
add('family','가족','people','家族|一家|親子|家族連れ|かぞく!','가족|식구|온 가족|가족들',()=>t(-24,-4,.66,person(B))+t(25,-4,.66,person(R))+t(1,11,.53,person(M)));
add('friend','친구','people','友達|友人|親友|ともだち!','친구|친한 친구|벗|단짝',()=>t(-22,5,.65,person(M))+t(23,5,.65,person(L))+spark(0,-25,.85));
add('person','사람','people','人!|人間!|ひと!|ヒト!','사람!|인간!',()=>person(B));
add('heart','사랑','people','愛!|愛情!|恋!|恋愛!|ハート!','사랑!|애정!|연애!|하트!',()=>p('M0 29q-36-26-36-43 0-14 15-15 13-1 21 11 8-12 21-11 15 1 15 15 0 17-36 43Z',R)+spark(-34,-28,.65)+spark(30,-29,.65));
add('clinic','병원','health','病院|診療所|クリニック|医院|総合病院|びょういん!','병원|종합병원|클리닉|대학 병원|동네 병원',()=>build(M)+r(-16,-36,32,26,W,3)+p('M-4-31h8v5h6v7H4v5h-8v-5h-6v-7h6Z',R));
add('medicine','약','health','薬|錠剤|飲み薬|風邪薬|市販薬|内服薬|薬を飲む|服薬|くすり!|クスリ!','알약|감기약|의약품|약품|내복약|약을 먹다|캡슐|물약',()=>r(-24,-29,29,11,B,3)+r(-27,-18,35,46,M,6)+r(-27,-5,35,20,W,2)+p('M-17 5h15m-7-6V11')+r(10,2,32,13,R,6)+p('M26 2v13'));
add('sports','스포츠','health','スポーツ|球技','스포츠|구기|구기 종목',()=>c(6,4,25,W)+p('M6-6 15 1 12 11H0L-3 1Zm-9 7-14-6m25-1v-15m7 22 14-6M12 11l9 13M0 11l-9 13M-36 1h9m-14 10h14'));
add('soccer','축구','health','サッカー|蹴球|サッカーボール','축구|축구공',()=>c(0,0,28,W)+p('M0-9 10-2 6 10H-6l-4-12Zm-10 7-17-5M0-9v-19m10 26 17-5M6 10l9 14M-6 10l-9 14',D));
add('music','음악','people','音楽|楽曲|メロディー|旋律|楽譜|ソング!|歌!|うた!|おんがく!','음악|노래!|악곡|악보|멜로디|선율',()=>e(-18,19,13,9,R)+e(19,11,13,9,M)+p('M-5 19v-42l37-8v42m-37-20 37-8')+spark(-30,-19,.6));
add('camera','카메라와 사진','people','カメラ|写真機|デジカメ|写真|撮影|しゃしん!','카메라|사진기|사진|촬영|디지털카메라|사진을 찍다',()=>r(-37,-19,74,47,C,7)+r(-13,-28,23,10,B,3)+c(4,4,16,L)+c(4,4,8,B)+r(-30,-12,11,7,W,2));
add('gift','선물','people','贈り物|プレゼント|ギフト|贈答品|ラッピング|お土産|土産|手土産|みやげ!','선물|선물하다|선물 상자|답례품',()=>r(-28,-6,56,35,L,3)+r(-32,-12,64,13,R,2)+p('M-6-12v41H6V-12Zm6 0q-34-1-21-18 8-8 21 18Zm0 0q34-1 21-18-8-8-21 18Z',Y));
add('clock','시계','time','時計|置き時計|掛け時計|壁掛け時計|柱時計|時刻|何時|とけい!','시계|벽시계|탁상시계|괘종시계|몇 시',()=>clock(C));
add('email','편지와 이메일','work','メール|電子メール|eメール|手紙|封筒|てがみ!','이메일|전자우편|편지|편지 봉투|메일',()=>envelope()+t(22,-17,.58,p('M-36 4 33-25 17 31l-13-14L-8 26-12 7Z',B)+p('M-12 7 33-25 4 17')));
add('phone','전화','people','電話|携帯電話|スマートフォン|スマホ|携帯|電話する|電話機|でんわ!','전화|휴대전화|휴대폰|핸드폰|스마트폰|전화기|전화하다|통화하다',()=>phone()+t(18,-13,.55,chat(C)));
add('office','회사 건물','work','会社|オフィス|事務所|本社|社屋|オフィスビル|ビル!|かいしゃ!','회사|사무소|본사|사옥|빌딩|오피스|사무실',()=>r(-34,-34,68,67,L,7)+r(-7,14,14,19,W,2)+[-23,-4,15].map(x=>[-24,-4].map(y=>r(x,y,11,10,B,2)).join('')).join(''));
add('meeting','회의','work','会議|ミーティング|打ち合わせ|打合せ|会議室|プレゼン|プレゼンテーション|会合|進捗会議','회의~|회의실|프레젠테이션|화상 회의|회의하다',()=>r(-36,-35,72,35,B,4)+p('M-26-10l14-9 16 3 20-13')+t(-24,19,.45,person(M))+t(0,17,.52,person(R))+t(25,19,.45,person(L)),{en:'meeting|conference',zh:'会议|开会'});
add('document','서류','work','書類|書類一式|文書|書面|資料|必要書類|提出書類|ドキュメント','서류|문서|서면|서류 뭉치|구비 서류|제출 서류',()=>r(-13,-37,49,61,L,4)+paper(-28,-26,49,61));
add('quote','견적서와 주문서','work','見積書|見積もり書|見積り書|見積|見積もり|見積り|注文書|発注書|価格表|見積依頼','견적|견적서|주문서|발주서|가격표|견적 요청',()=>paper(-35,-33,50,65)+r(6,-3,29,24,M,4)+p('M13 5h14m-13 8h6')+c(-13,16,8,Y)+p('M-16 16h6'));
add('delivery','택배와 배송','work','配送|配達|宅配|宅配便|宅急便|発送|出荷|納品|運送|物流|再配達|置き配|小包|運輸','배송|배달|택배|발송|출하|납품|운송|물류|재배송|소포|택배 상자',()=>t(-17,4,.73,box(Y))+t(19,10,.6,box(M))+p('M-25-22h51m-9-6 9 6-9 6'));
add('factory','공장','work','工場|製作所|プラント*|こうじょう!','공장|제조 공장|생산 공장',()=>p('M-39 26V-10l20-10V-7L2-20v13l20-13v46Z',M)+r(22,-31,12,57,B,2)+p('M-29 2h7m12 0h7m12 0h7m-45 11h7m12 0h7m12 0h7'));
add('valve','밸브','work','バルブ|制御弁|調節弁|開閉弁|電動弁|逆止弁|止め弁|止弁|バタフライ弁|バタフライバルブ|アクチュエータ|アクチュエーター','밸브|제어 밸브|조절 밸브|전동 밸브|역지 밸브|버터플라이 밸브|액추에이터',()=>r(-40,1,80,19,B,4)+p('M-25-4 0 5 25-4v30L0 16l-25 10Z',M)+p('M0 6v-22')+r(-24,-27,48,12,R,6)+p('M-14-26v11m14-11v11m14-11v11'));
add('inspect','검수와 점검표','work','検品|検収|点検|チェックリスト|点検表|試験成績書|成績書','검수|점검|체크리스트|점검표|성적서|시험 성적서',()=>paper(-36,-32,48,64)+t(15,4,.77,check())+p('M21 16l16 15'));
add('repair','공구와 수리','work','工具|スパナ|レンチ|修理|整備|メンテナンス|工具箱','공구|스패너|렌치|수리~|정비|유지보수|공구함|수리하다',()=>p('M-27 29-37 19-11-7q-3-14 7-23l8-2-5 13 9 9 13-5-2 8Q10 4-4 1Zm44-1-21-21 9-9 21 21Z',B)+p('M12-14l9-9 9 3-16 16Z',R),{en:'repair|fix|mend|repairs',zh:'修理|维修'});
add('computer','컴퓨터','work','パソコン|ノートパソコン|コンピューター|コンピュータ|プログラミング|コーディング|ソフトウェア|デバッグ|ウェブ開発|pc!','컴퓨터|노트북|노트북 컴퓨터|프로그래밍|코딩|소프트웨어|디버깅|피시',()=>laptop()+p('M-10-18-20-8l10 8m20-18L20-8l-10 8M4-20-4 1'));
add('network','인터넷','work','インターネット|ネットワーク|サーバー|サーバ|ウェブサイト|wifi|wi-fi|無線lan','인터넷|네트워크|서버|웹사이트|와이파이|무선 인터넷',()=>r(-36,-23,42,53,L,6)+p('M-32-9H3m-35 16H3m-30-23h7m-7 16h7m-7 16h7M5 20q11-18 31 0m-23-2q8-8 16 0')+c(21,27,2,I));
add('chart','그래프와 통계','work','グラフ|統計|データ!|データ分析|棒グラフ','그래프|통계|데이터!|도표|막대그래프|통계 자료',()=>p('M-35-27v55h70')+r(-27,10,11,17,R,2)+r(-7,0,11,27,B,2)+r(13,-16,11,43,M,2)+p('M-29-1-11-10l14 1 26-22m-10 1 10-1-3 10'));
add('support','상담 창구(헤드셋)','work','コールセンター|カスタマーサポート|サポートセンター|オペレーター!','콜센터|고객 센터|고객센터|상담원|고객 상담실',()=>t(-12,6,.86,person(M))+p('M-27-8q0-20 16-20T6-8m-33 0v9m33-9v9q0 9-13 9')+t(25,-18,.52,chat(C)));
add('contract','계약서와 도장','work','契約書|契約|押印|捺印|印鑑|判子|はんこ|ハンコ','계약서|계약|날인|인감|계약하다|계약을 맺다',()=>paper(-23,-32,48,64)+c(12,13,8,R)+p('M15 19l10 13m-12-13-5 14'));
add('school','학교와 교실','work','学校|教室|授業|黒板|がっこう!','학교|교실|수업|칠판|학교 수업',()=>r(-37,-28,74,41,G,5)+p('M-26-16h42m-42 10h26m-5 19v15m10-15v15')+t(27,22,.43,book(C)));
add('book','책','work','本!|書籍|図書|読書|小説|図書館|絵本|ほん!','책!|도서~|서적|독서|소설|도서관|그림책|소설책',()=>book()+spark(34,-29,.55),{en:'book|books',zh:'图书'});
add('write','글쓰기와 필기구','work','書く|鉛筆|筆記|ペン!|メモ!|作文|執筆|ノート!|記入|原稿|下書き|用紙|解答用紙|ボールペン','작문|필기|연필|펜|공책|노트!|메모|초안|원고~!|기입|볼펜|답안지|글쓰기',()=>paper(-32,-30,51,64)+p('M-1 12 24-30l12 8L11 19l-18 10Z',Y)+p('m-1 12 12 7m13-49 12 8'),{en:'manuscript|draft',zh:'稿子|原稿'});
add('magnifier','돋보기와 검색','idea','虫眼鏡|ルーペ|拡大鏡|検索!','돋보기~|확대경|검색!',()=>c(-8,-7,21,B)+c(-8,-7,14,W)+p('M8 8l25 22 8-9L17 1Z',R),{en:'magnifier|magnifying glass',zh:'放大镜'});
add('bulb','전구','idea','電球|電球型|led電球|豆電球','전구|백열전구|꼬마전구|엘이디 전구',()=>p('M-14 11q-7-7-8-17A22 22 0 0 1 23-6q-1 10-10 17v11h-27Z',Y)+p('M-11 25h22m-17 5h12m-9-10V6l-7-8m13 22V6l7-8')+spark(33,-18,.77));
add('scales','저울','idea','天秤|はかり!|秤','저울|천칭|양팔 저울',()=>scales()+c(-25,0,6,M)+c(25,-4,10,R));
add('megaphone','확성기','idea','拡声器|メガホン|ハンドマイク','확성기|메가폰',()=>p('M-14-10 27-29v54L-14 7Zm0 0h-19V7h19m-10 0 6 20h12l-5-19',B)+p('M34-11l9-5m-9 21 9 5'));
add('milk','우유','food','牛乳|ミルク!|低脂肪乳|ぎゅうにゅう!','우유|저지방 우유|흰 우유|우유팩',()=>p('M-22-34H13l11 16v47h-46Zm0 16h46M13-34v16',B)+r(-17,-7,35,23,W,2)+p('M0 10q-12-2-9-8l9-10q11 11 9 15-2 3-9 3Z',B));
add('meat','고기','food','肉!|牛肉|ステーキ|肉類|精肉|にく!','고기|육류|소고기|쇠고기|스테이크|고깃덩어리',()=>plate()+p('M-31 4q-3-16 9-24 13-10 29-4 20-2 25 14 2 14-16 20-19 11-31-3-15 6-16-3Z',V)+p('M-25-1q-2-12 9-15 15-9 23-2 15-1 17 8 1 10-12 13-13 6-24-4-8 4-13 0Z',R)+c(13,-9,5,C));
add('fridge','냉장고','home','冷蔵庫|冷凍庫|フリーザー!|れいぞうこ!','냉장고|냉동고|김치냉장고',()=>r(-23,-36,46,69,B,5)+p('M-23-8h46m-38-11v5m0 14v11m-5 22v4m40-4v4')+spark(33,-20,.8));
add('wallet','지갑','work','財布|小銭入れ|札入れ|長財布|さいふ!','지갑|동전 지갑|장지갑|반지갑',()=>r(-36,-19,67,48,O,7)+p('M-33-8h61')+r(4,0,35,19,C,4)+c(19,9,3,Y)+c(-17,-21,10,Y));
add('window','창문','home','窓|窓ガラス|窓辺|窓枠|カーテン|まど!','창문|창가~|창틀|창유리|커튼|유리창',()=>r(-30,-31,60,60,O,4)+r(-24,-25,48,48,B,2)+p('M0-25v48m-24-24h48')+p('M-29-31q22 7 10 48m48-48q-22 7-10 48m-45 6h52',R),{en:'window|windowsill',zh:'窗边|窗台'});
add('bank','은행','work','銀行|金融機関|ぎんこう!','은행!|금융기관|시중 은행|은행 지점',()=>p('M-39-15 0-34l39 19Zm3 43h72M-28-14v39m14-39v39m27-39v39m14-39v39',C)+c(0,-23,5,Y));
add('post','우체국과 우편','work','郵便!|郵便局|郵便受け|郵便物|郵便ポスト|郵便箱|ポスト*|ゆうびんきょく!','우체국|우편!|우편물|우체통|우편함',()=>r(-23,-28,46,62,V,6)+r(-15,-19,30,8,W,2)+p('M-15 15h30')+t(28,4,.43,envelope()));
add('passport','여권','travel','旅券|パスポート','여권',()=>r(-24,-32,48,64,B,5)+c(0,-4,14,L)+e(0,-4,6,14,B)+p('M-14-4h28m-23 21h20'));
add('queue','줄 서기','people','行列|並ぶ|列に並ぶ|順番待ち|ならぶ!','줄 서기|줄을 서다|대기 줄|줄서기',()=>t(-25,6,.52,person(B))+t(0,2,.56,person(R))+t(26,-2,.60,person(M))+p('M-43 31h86'));
add('alarm','자명종','time','目覚まし時計|目覚まし|アラーム|目覚し時計','알람|알람시계|알람 시계|자명종',()=>t(0,4,.88,clock(C))+p('M-18 28l-9 8m45-8 9 8M-18-22q-12-12-19 1m55-1q12-12 19 1'));
add('shelves','선반과 재고','work','在庫|棚!|商品棚|陳列棚|倉庫|陳列|たな!','재고~|진열대|상품 진열대|창고|진열장',()=>p('M-37-31v66m74-66v66m-74-13h74m-74-28h74m-74-28h74')+t(-19,-18,.36,box(Y))+t(7,-18,.36,box(R))+t(-20,10,.36,box(B))+t(17,10,.36,box(M)),{en:'stock|inventory',zh:'库存'});
add('helmet','안전모','work','ヘルメット|安全帽|安全ヘルメット','헬멧|안전모',()=>p('M-34 13q0-38 34-38 32 0 34 38Z',Y)+r(-42,11,84,10,C,3)+p('M-7-24v25m14-25v25'));
add('drawing','도면','work','図面|設計図|製作図|承認図|図面番号','도면|설계도|도면 번호|제작 도면',()=>paper(-34,-27,62,57,B)+c(-5,-4,13,W)+p('M-20-4h30M-5-19v30m12 10 19-27 10 8-19 27Z',C));
add('welding','용접','work','溶接|溶接作業','용접|용접 작업',()=>p('M-30 4-12-17l17 14-18 25Zm13-17 15-14 18 15-15 15Z',B)+spark(24,11,1.2)+spark(31,-18,.64)+spark(8,27,.7));
add('speaker','소리와 스피커','people','音!|音声!|音量!|おと!','소리!|음량!|스피커!',()=>p('M-31-10h15L3-27v54l-19-17h-15Z',L)+p('M11-13q15 13 0 26m9-36q24 23 0 46')+spark(-28,-28,.55));
add('fireworks','불꽃놀이','people','花火|花火大会|打ち上げ花火|はなび!','불꽃놀이|폭죽|불꽃놀이 축제',()=>spark(-22,-14,1.6)+spark(15,-19,1.1)+spark(24,14,1.1)+p('M-14 28q5-16 19-24m13 24q1-6 6-8'));
add('police','경찰서와 파출소','people','警察署|交番|警察|駐在所|派出所|けいさつ!','경찰서|파출소|경찰|지구대',()=>build(B)+p('M0-38l12 5v6q-2 9-12 15-10-6-12-15v-6Z',Y)+c(0,-27,3,W));
/* people and everyday things that learners meet early (drawn here instead of platform emoji) */
const uniformPerson=(body,extra)=>p('M-26 33V19Q-24-1 0-1t26 20v14Z',body)+extra+c(0,-14,15,S)+p('M-5-12h.8m9 0h.8m-9 6q3 2 6 0');
add('officer','경찰관','people','警察官|警官|お巡りさん|おまわりさん|巡査|婦人警官|婦警','경찰관|순경|여경|경찰관 아저씨',()=>uniformPerson(B,p('M-7 0l7 9 7-9')+c(13,15,4,Y))+p('M-17-22q1-17 17-17t17 17Z',D)+r(-21,-26,42,7,D,3)+c(0,-31,3.5,Y),{en:'police officer|policeman|policewoman|officer|cop',zh:'警察|警官|民警'});
add('doctor','의사','people','医者|医師|お医者さん|内科医|外科医|主治医|女医|いしゃ!','의사~!|의사 선생님|내과 의사|외과 의사|주치의|여의사',()=>uniformPerson(W,p('M-7 0l7 11 7-11Z',M)+p('M0 11v22M-13 2q-3 17 7 18 9 0 9-10')+c(3,8,3.2,D))+p('M-15-16q0-17 15-17t15 17q-5-8-15-8t-15 8Z',D),{en:'doctor|physician|surgeon|medical doctor',zh:'医生|大夫|医师'});
add('tomato','토마토','food','トマト|ミニトマト|プチトマト','토마토|방울토마토',()=>c(0,7,28,V)+p('M-17 0q3-9 11-12')+p('M0-21l5 6 9-3-5 7 7 5-10-1-6 6-6-6-10 1 7-5-5-7 9 3Z',G)+p('M0-21v-9'),{en:'tomato|tomatoes|cherry tomato',zh:'西红柿|番茄'});
add('banana','바나나','food','バナナ','바나나',()=>t(0,4,1,p('M-32-22q-8 48 32 50 27 0 36-22-12 9-32 5-30-6-36-33Z',Y)+p('M-25-7q5 19 26 22')+p('M-33-21l-2-9h7l-1 8Z',O)+p('M36 6l4 1')),{en:'banana|bananas',zh:'香蕉'});
add('scissors','가위','home','はさみ!|ハサミ|鋏','가위~!',()=>p('M-11 15 12-35q2-4 5-2L3 7Z',W)+p('M11 15-12-35q-2-4-5-2L-3 7Z',W)+c(-13,24,10,R)+c(-13,24,4.5,W)+c(13,24,10,R)+c(13,24,4.5,W)+c(0,5,2.6,D),{en:'scissors|shears',zh:'剪刀|剪子'});
add('tv','텔레비전','home','テレビ|テレビ受像機|液晶テレビ|テレビ画面|てれび!','텔레비전|티브이|티비|tv|텔레비전 수상기',()=>p('M-10-25-20-38m30 13 10-13')+r(-38,-25,76,50,D,6)+r(-32,-19,64,38,B,3)+p('M-24-10l7-6m-7 14 15-13',W)+p('M-14 25l-5 9m33-9 5 9m-38 0h48'),{en:'television|tv|television set',zh:'电视|电视机'});
add('newspaper','신문','work','新聞|新聞紙|朝刊|夕刊|日刊紙|しんぶん!','신문~|신문지|조간신문|석간신문|일간지|일간 신문',()=>r(26,-24,12,56,C,2)+r(-36,-30,66,62,W,3)+r(-29,-24,52,8,D,2)+r(-29,-10,22,20,B,2)+p('M0-8h23M0 0h23M0 8h17m-46 10h52m-52 7h38'),{en:'newspaper|newspapers|paper|daily paper',zh:'报纸|报|日报'});
add('receipt','영수증','work','レシート|領収書|領収証|りょうしゅうしょ!','영수증|카드 영수증|간이 영수증|구매 영수증',()=>p('M-22-36h44v66l-5.5-5-5.5 5-5.5-5-5.5 5-5.5-5-5.5 5-5.5-5-5.5 5Z',W)+p('M-13-24h26m-26 9h18m-18 9h22')+r(-14,5,28,9,C,2)+p('M-9 9.5h18'),{en:'receipt|receipts',zh:'收据|小票|发票'});
add('ambulance','구급차','health','救急車|きゅうきゅうしゃ!','구급차|앰뷸런스|응급차',()=>t(0,1,.9,r(-21,-31,12,7,V,2)+r(-40,-24,52,44,W,5)+p('M12-12h14l14 16v16H12Z',W)+p('M17-7h8l9 11H17Z',B)+r(-40,9,80,5,V,0)+p('M-19-14h7v7h7v7h-7v7h-7V0h-7v-7h7Z',V)+wheel(-24,22)+wheel(24,22)),{en:'ambulance',zh:'救护车'});
add('medal','금메달','time','メダル|金メダル','메달|금메달',()=>p('M-17-39h12l9 25H-8Z',B)+p('M17-39H5l-9 25H8Z',R)+c(0,13,22,Y)+c(0,13,14,'#fbe6ae')+p('M0 4l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1Z',Y),{en:'gold medal|medal|medals',zh:'金牌|奖牌'});

const asText=x=>typeof x==='string'?x.slice(0,16000):Array.isArray(x)?x.filter(a=>typeof a==='string').slice(0,10).join(' ').slice(0,16000):'';
/* only these single kanji are safe to search for inside a Japanese sentence (their compounds stay on topic) */
const sentenceSingles=new Set(['駅','傘','猫','犬']);
/* Chinese/English headwords whose first Korean gloss is archaic, figurative or a data error */
const glossDeny={zh:new Set(['店','伙','朵','图','谱','把手','户','住户','舱','水域','入门','礼','洋','风云','人身','汹涌','故乡','家园','券','出路','幕','卫生间','日']),en:new Set(['load','laundering']),ja:new Set(['洗浄'])};
/* Korean gloss → meaning atoms. Parenthesised notes are dropped first; "A·B" is split only when it is a plain list,
   not inside a phrase like "기차·기회 등을 놓치다". */
function glossAtoms(ko){
 const out=[];
 for(let seg of String(ko||'').replace(/[（(][^()（）]*[)）]/gu,' ').replace(/『[^』]*』|〈[^〉]*〉|\[[^\]]*\]/gu,' ').split(/[,;，/／、]+/u)){
   seg=seg.trim();if(!seg)continue;
   if(seg.includes('·')&&!/\s/u.test(seg))out.push(...seg.split('·'));else out.push(seg);
 }
 return out.map(clean).filter(Boolean);
}
const isKana=s=>/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(s);
const enHas=(item,text)=>{const g=String(text||'').toLowerCase();return [...item.en].some(w=>new RegExp('(^|[^a-z])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z])').test(g));};
/* ---- words: exact headword, or the primary (first) Korean gloss ---- */
function matchWord(q){
 const rawJa=asText(q.ja),rawKo=asText(q.ko),lang=q.lang||(rawJa?'ja':'ko');
 const head=String(q.text||'').normalize('NFKC').trim().toLowerCase();
 const atoms=glossAtoms(rawKo), first=atoms[0]?koExact.get(atoms[0]):null;
 if(lang==='ja'){
   const ja=clean(rawJa), hit=jaExact.get(ja);
   if(hit){
     if(hit.key.confirm&&atoms.length&&!atoms.some(a=>hit.item.b.some(x=>x.k===a)))return null;
     if(first&&first.item!==hit.item)return null; // the gloss points elsewhere: do not guess
     return {item:hit.item,term:hit.key.raw};
   }
   // gloss only: kana and loanwords carry many dictionary errors, and a Sino-Korean gloss may be a mere homophone
   // (工員→공원, 懐疑→회의), so the headword must share a kanji with this picture's own Japanese words.
   if(!first||first.key.homograph||glossDeny.ja.has(ja)||isKana(ja)||![...ja].some(ch=>first.item.han.has(ch)))return null;
   return {item:first.item,term:first.key.raw};
 }
 if(lang==='ko'){
   if(q.homonym)return null;  // the same Korean headword has several dictionary senses
   const hit=koExact.get(clean(rawKo));
   if(!hit)return null;
   if(hit.key.homograph&&!enHas(hit.item,q.meaning))return null;
   return {item:hit.item,term:hit.key.raw};
 }
 if(!first||glossDeny[lang]?.has(head))return null;
 if(first.key.homograph&&!(lang==='en'?first.item.en.has(head):lang==='zh'?first.item.zh.has(head):false))return null;
 return {item:first.item,term:first.key.raw};
}
/* ---- sentences and passages: concrete things named in the text ---- */
const koTail=/^(?:들)?(?:이|가|은|는|을|를|에|에서|에게|께서|께|의|도|로|으로|와|과|만|까지|부터|이나|나|이랑|랑|하고|처럼|보다|마다|요|이에요|예요|이야|야|입니다|이다|이었|였|이라|라|인|이고|고|이지|지|에는|에도|에서는|에서도|으로는|로는|와는|과는|만큼|이며|며|뿐|씩|이네요|네요|이죠|죠|이요)*$/u;
const koNegated=new Set(['없이','없는','없어요','없다','없고','없어','없습니다','말고','대신','아닌','아니라','아니고','빼고','제외하고']);
const koTokens=s=>s.normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
function findKo(tokens,item){
 let best=null,count=0;
 for(const x of item.b){
   if(x.wordOnly)continue;
   const parts=koTokens(x.raw);
   if(!parts.length||parts.join('').length<2)continue;
   for(let i=0;i+parts.length<=tokens.length;i++){
     let ok=true;
     for(let j=0;j<parts.length-1;j++)if(tokens[i+j]!==parts[j]){ok=false;break;}
     if(!ok)continue;
     const last=tokens[i+parts.length-1],tail=parts[parts.length-1];
     if(!last.startsWith(tail)||!koTail.test(last.slice(tail.length)))continue;
     if(koNegated.has(tokens[i+parts.length]||''))continue;   // "식사 없이" is not about a meal
     count++;if(!best||i<best.pos)best={pos:i,term:x.raw};
   }
 }
 return best?{...best,count}:null;
}
const jaNegated=/^(?:なし|無し|抜き|以外|じゃなく|ではなく|なしで)/u;
function findJa(text,item){
 const spans=[];
 for(const x of item.a){
   if(x.wordOnly)continue;
   const strong=x.k.length>=3||(isHan.test(x.k)&&x.k.length>=2)||sentenceSingles.has(x.k);
   if(!strong)continue;
   for(let i=text.indexOf(x.k);i>=0;i=text.indexOf(x.k,i+1)){
     if(jaNegated.test(text.slice(i+x.k.length)))continue;
     spans.push({pos:i,end:i+x.k.length,term:x.raw,item});
   }
 }
 return spans;
}
/* A sentence gets a picture only when it names exactly one drawable thing; a passage only when one thing clearly
   dominates. Japanese lessons are matched on the Japanese text only (translations paraphrase). */
function matchText(q,kind){
 const ja=clean(asText(q.ja)),ko=asText(q.ko);
 const found=new Map();
 const note=(item,pos,term,n=1)=>{const f=found.get(item);if(f){f.count+=n;if(pos<f.pos){f.pos=pos;f.term=term;}}else found.set(item,{item,count:n,pos,term});};
 if(ja){
   const spans=items.flatMap(it=>findJa(ja,it));
   // a hit inside a longer hit of another picture is not a separate thing (時計 in 目覚まし時計)
   for(const s of spans)if(!spans.some(o=>o.item!==s.item&&o.pos<=s.pos&&o.end>=s.end&&(o.end-o.pos)>(s.end-s.pos)))note(s.item,s.pos,s.term);
 }else if(ko){
   const tokens=koTokens(ko);
   for(const it of items){const h=findKo(tokens,it);if(h)note(it,h.pos,h.term,h.count);}
 }
 const list=[...found.values()].sort((a,b)=>(b.count-a.count)||(a.pos-b.pos));
 if(!list.length)return [];
 if(kind==='sentence'&&list.length>1)return [];
 if(kind==='passage'&&list.length>1&&list[0].count===list[1].count)return [];
 return [{item:list[0].item,term:list[0].term}];
}
function candidates(query){
 const q=query&&typeof query==='object'?query:{};
 const kind=q.kind==='sentence'||q.kind==='passage'?q.kind:'word';
 if(kind==='word'){const m=matchWord(q);return m?[m]:[];}
 return matchText(q,kind);
}
function render(kind,item){
 const theme=palette[item.color];
 const scale=kind==='word'?1.46:1.24;
 const y=kind==='word'?88:101,w=kind==='word'?360:560,h=kind==='word'?170:195;
 const cx=w/2;
 const dotPattern=(x,y)=>'<g stroke="none" opacity=".45">'+[0,1,2,3].map(i=>[0,1].map(j=>c(x+i*10,y+j*10,1.65,'#a29db6')).join('')).join('')+'</g>';
 const picture='<g><g stroke="none" opacity=".9">'+c(cx,y-1,55*scale,theme[2])+'</g><g stroke="none" opacity=".09">'+e(cx,y+39*scale,36*scale,5*scale,I)+'</g>'+t(cx,y,scale,item.draw())+'</g>';
 const ornaments=spark(cx-(kind==='word'?85:195),41,.9)+spark(cx+(kind==='word'?83:198),h-41,.67)+dotPattern(18,17)+dotPattern(w-48,h-26);
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="'+w+'" height="'+h+'" fill="'+theme[0]+'"/><path d="M0 '+(h-34)+'Q'+w*.3+' '+(h-52)+' '+w*.6+' '+(h-29)+'T'+w+' '+(h-37)+'V'+h+'H0Z" fill="'+theme[1]+'"/><g stroke="'+I+'" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">'+ornaments+picture+'</g></svg>';
}
/* compact square version (word cards and key-word rows): the same drawing on its coloured disc, no ornaments */
function square(item){
 const theme=palette[item.color];
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false"><rect width="120" height="120" fill="'+theme[0]+'"/>'+
  '<g stroke="none">'+c(60,60,51,theme[2])+'</g><g stroke="'+I+'" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">'+t(60,59,1.02,item.draw())+'</g></svg>';
}
const result=(kind,m,shape)=>({key:m.item.id,label:m.item.label,term:m.term,quality:'matched',topics:[m.item.id],svg:shape==='square'?square(m.item):render(kind,m.item)});
/* pick(query, free): the first picture whose key free(key) accepts (pages use it to avoid repeats). */
function pick(query,free=()=>true){
 const q=query&&typeof query==='object'?query:{};
 const kind=q.kind==='sentence'||q.kind==='passage'?q.kind:'word';
 const list=candidates(q);
 const shape=q.shape==='square'?'square':'';
 for(const m of list){if(free(m.item.id))return result(kind,m,shape);}
 return null;
}
globalThis.KotobaSemanticArt=function(q){return pick(q);};
globalThis.KotobaSemanticArt.pick=pick;
globalThis.KotobaSemanticArt.assess=function(q){const v=pick(q);return v?{label:v.label,quality:v.quality,topics:v.topics,key:v.key,term:v.term}:null;};
globalThis.KotobaSemanticArt.topicCount=items.length;
globalThis.KotobaSemanticArt.conflicts=conflicts;
})();
