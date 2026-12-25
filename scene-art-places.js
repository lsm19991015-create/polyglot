/* More places for the picture composer: home, village and town, shops, work, nature, water, travel, and three
   backdrops without a place (see scene-compose.js) */
"use strict";
PolyglotCompose.extend(k=>{
const {ink,mint,rose,blue,butter,ivory,lilac,white,red,tan,wood,slate,glass,leaf,grey,navy,peach,orange,brown,cream,dgrey,pink,sand,dark,sea,
  n,mix,rect,circ,ell,path,W,layer,rot,mirror,ground,shade,glint,glow,fade,rep,star,tone,gIn,gOut,moon,win,
  place,ST,SF,SE,SS,tableArt,pendant,shelf,goodsRow,bookcase,bookRow,bld,lampPost,treeArt,pine,benchArt,PROPS}=k;
/* people by the place of their feet, or of the seat they sit on */
const P=(x,feet,s,f,o)=>ST(x,n(feet-93*s),s,f,o),F=(x,feet,s,f,o)=>SF(x,n(feet-93*s),s,f,o),Q=(x,seat,s,f,o)=>SE(x,n(seat-64*s),s,f,o);
/* the usual group in the middle of the picture: two who face each other and one more on the left */
const trio=(feet,s=.8,g)=>[P(236,feet,s,1,g?{g:'a'}:0),P(326,feet,s,-1,g?{g:'b'}:0),P(152,feet,s,1)];
const chairs=(feet,s=.78,o)=>[SE(236,n(feet-93*s),s,1,Object.assign({c:'chair',g:'a'},o)),SE(326,n(feet-93*s),s,-1,Object.assign({c:'chair',g:'b'},o))];
const FL=y=>`M0 ${y}H560V230H0Z`;
/* sky ornaments, land */
const sunny=(t,x,y)=>t===0?glow(x,y,60,60,'sun')+circ(x,y,14,'#fbe7b4','none'):t===1?glow(x,y+18,90,70,'sun')+circ(x,y+18,17,'#fbd3a0','none'):moon(x,y,12);
const night=(t,...p)=>t===2?p.map(([x,y,s])=>star(x,y,s||.4,'#fbe7a6')).join(''):'';
const cloud=(x,y,s,t)=>layer(x,y,s,`<path d="M0 0q0-12 13-11 4-11 17-8 9-6 16 4 11 0 10 15Z" fill="${t===2?'#ffffff1f':'#ffffffc8'}"/>`);
const land=(d,c,t)=>path(d,tone(c,t),'none');
const tuft=(x,y,s,c,t)=>layer(x,y,s,path('M-7 0q0-8-4-12 6 3 7 9 0-10 3-15 3 6 3 15 2-6 7-9-3 5-3 12Z',tone(c,t),'none'));
const tufts=(l,c,t)=>l.map(([x,y,s])=>tuft(x,y,s||1,c,t)).join('');
const pickets=(x0,x1,y,h,c,t,gap=16)=>path(`M${x0} ${y-h*.72}H${x1}M${x0} ${y-h*.3}H${x1}`,'none',tone(c,t))+rep(Math.floor((x1-x0)/gap)+1,i=>rect(x0+i*gap-3,y-h,6,h,tone(c,t),2));
const bricks=(x,y,w,h,c)=>{let d='';for(let r=1;r*10<h;r++)d+=`M${x} ${y+r*10}h${w}`;for(let r=0;r*10<h-4;r++)for(let q=(r%2?10:24);q<w;q+=28)d+=`M${x+q} ${y+r*10}v${Math.min(10,h-r*10)}`;return path(d,'none',c);};
/* a tiled roof with lifted eaves: x,y = top left of the ridge box, w = width at the eaves */
const eaves=(x,y,w,h,c,lift=7)=>path(`M${x-6} ${y+h-lift}Q${n(x+w*.13)} ${y+h-3} ${n(x+w*.2)} ${y+7}H${n(x+w*.8)}Q${n(x+w*.87)} ${y+h-3} ${x+w+6} ${y+h-lift}l-3 7Q${n(x+w/2)} ${y+h+4} ${x-3} ${y+h}Z`,c)+
  path(rep(Math.floor(w*.56/13),i=>`M${n(x+w*.22+i*13)} ${y+9}l${n((i-w*.56/26)*1.6)} ${h-9}`),'none',mix(c,'#ffffff',.26))+rect(n(x+w*.18),y,n(w*.64),8,mix(c,'#1e2534',.18),3);
const jar=(x,y,s,t)=>layer(x,y,s,path('M-11 0q-9-12-7-22 2-7 8-8h20q6 1 8 8 2 10-7 22Z',tone('#8a5f4e',t))+rect(-12,-35,24,6,tone('#75503f',t),3)+glint('M-12-20q-1 6 2 11',.35));
const car=(x,y,s,c,t=0,open)=>layer(x,y,s,ground(0,-1,98,7)+path('M-100-14v-20q0-10 12-12l26-5 26-26q5-5 13-5h38q8 0 13 6l22 25 26 3q14 2 14 15v19Z',tone(c,t))+
  path('M-52-51-32-71q3-4 9-4h12v24Z',tone(glass,t))+path('M-3-75h16q5 0 9 5l17 19h-42Z',tone(glass,t))+path('M-7-75v58m-10-27h-9m43 0h-9')+rect(-101,-41,7,10,red,2)+rect(83,-41,8,9,'#fff3c4',3)+rect(-104,-22,198,8,tone(slate,t),3)+
  (open?path('M50-51 74-88l8 4-22 36Z',tone(c,t))+rect(56,-52,26,6,slate,2):'')+[-62,56].map(q=>circ(q,-13,14,dark)+circ(q,-13,6.5,grey)).join(''));
const boat=(x,y,s,c,t)=>layer(x,y,s,path('M-44-14H44q-4 14-14 16h-60q-10-2-14-16Z',tone(c,t))+path('M-40-8h80','none',white)+rect(-18,-17,12,4,tone(tan,t),1)+rect(10,-17,12,4,tone(tan,t),1));
const ripples=(l,t,c=white)=>path(l.map(([x,y,w=20])=>`M${x} ${y}q${w/2}-4 ${w} 0`).join(''),'none',t===2?'#ffffff55':c);
const cone=(x,y,s)=>layer(x,y,s,path('M-5-30h10l8 26h-26Z',orange)+path('M-8-20h16l2 7h-20Z',white,'none')+rect(-16,-5,32,5,orange,2));
const heads=(xs,y,s,cs,hs)=>xs.map((x,i)=>layer(x,y,s,path('M-33 71V50c0-21 12-30 34-30s34 9 34 30v21Z',cs[i%cs.length])+path('M-8 18v8q8 8 16 0v-8',['#f4c9ab','#c98f69','#e4b08c'][i%3])+circ(0,0,22,hs[i%hs.length]))).join('');
const HAIR=['#725b66','#3f3a46','#a0654a','#5c4549'];
const blossom=(x,y,c,r=5)=>circ(x-r*.6,y,r*.7,c)+circ(x+r*.6,y,r*.7,c)+circ(x,y-r*.6,r*.7,c)+circ(x,y+r*.5,r*.7,c)+circ(x,y,r*.4,butter,'none');
const bucket=(x,y,cs,c=slate)=>path(`M${x} ${y-24}l-9-18m9 18l0-24m0 24l10-18`,'none',leaf)+ell(x-12,y-30,6,3,leaf)+ell(x+12,y-30,6,3,leaf)+blossom(x-10,y-44,cs[0])+blossom(x+1,y-51,cs[1%cs.length])+blossom(x+11,y-43,cs[2%cs.length])+path(`M${x-13} ${y-26}h26l-3 26h-20Z`,c);
const planks=(y,c)=>path(rep(3,i=>`M0 ${y+12+i*15}H560`)+rep(9,i=>`M${30+i*66} ${y}v12m24 0v15m-40 0v15`),'none',c);
const skirting=(y,c=white)=>rect(0,y-7,560,7,c,0,'none')+path(`M0 ${y-7}H560`,'none','#1b22311f');
/* shop with a counter: goods on the wall, staff behind the counter, customers on its left */
function shop(id,o){
  place(id,Object.assign({sky:o.sky,floor:o.floor,bg:t=>ground(300,197,205)+o.back(t),
    tb:t=>rect(284,135,192,60,o.ctr,8)+rect(276,128,208,10,o.top||ivory,4)+(o.front?o.front(t):''),rest:128,
    zones:[{x0:284,x1:334,y:128,h:40},{x0:392,x1:476,y:128,h:42}],
    spots:[F(362,162,.74,-1),P(222,198,.8,1),P(142,198,.8,1),F(436,162,.72,-1)],
    wall:[{x:182,y:88,w:84,h:62},{x:80,y:88,w:84,h:62}],wall1:{x:180,y:90,w:120,h:70},
    floorS:[{x:80,y:204,w:52,h:84},{x:516,y:204,w:44,h:70}]},o.extra||{}));
}

/* ================= AT HOME ================= */
place('bathroom',{sky:'#e4f2f5',floor:'#cfe0e6',fl:FL(174),cf:mint,
  bg:t=>rect(0,84,560,90,'#cfe8ea',0,'none')+path(rep(3,i=>`M0 ${106+i*23}H560`)+rep(18,i=>`M${10+i*32} 84v90`),'none','#ffffffb0')+rect(0,80,560,6,white,0,'none')+
    win(222,20,66,48,t)+rect(76,18,86,72,white,12)+rect(82,24,74,60,'#dcebf5',8)+shade('M96 24h16L88 66V46Z',.5,'#fff')+
    rect(14,108,22,42,white,5)+path('M30 142h40q2 22-16 28v16H32v-16Q24 162 24 142Z',white)+rect(28,136,44,7,ivory,3)+
    ground(452,192,96,6)+path('M524 142V46q0-12-12-12h-16','none',dgrey)+W('M524 142V46q0-12-12-12h-16',3.4,dgrey)+path('M482 40q2-10 14-10t14 10Z',grey)+path('M488 46v9m8-9v13m8-13v9','none',sea)+
    [[404,136,9],[420,131,11],[438,135,9],[454,130,10],[470,136,8],[484,133,7]].map(([x,y,r])=>circ(x,y,r,white)).join('')+
    path('M372 138h164q2 38-22 50H394q-24-12-22-50Z',white)+rect(364,134,180,9,ivory,4)+path('M400 188v5m108-5v5')+shade('M376 160h156q-4 20-18 28H394q-14-8-18-28Z',.07),
  tb:()=>rect(86,132,70,54,'#a9d6d2',5)+path('M121 134v50m-8-30v8m16-8v8')+path('M74 118h94q-2 16-18 16H92q-16 0-18-16Z',white)+W('M121 118v-12q0-6 8-6h6',3.4,dgrey),
  zones:[{x0:78,x1:114,y:118,h:34}],
  spots:[P(232,198,.8,1),P(318,198,.8,-1),P(404,212,.8,-1)],
  wall:[{x:340,y:86,w:60,h:52},{x:420,y:86,w:60,h:52}],
  floorS:[{x:176,y:210,w:44,h:60},{x:476,y:214,w:40,h:46}]});
const washer=(x,y,c=blue)=>rect(x,y-70,58,70,white,6)+path(`M${x} ${y-54}h58`)+circ(x+29,y-26,20,grey)+circ(x+29,y-26,15,c)+shade(`M${x+16} ${y-24}q13 8 26 0q-2 13-13 13t-13-13Z`,.4,'#fff')+circ(x+9,y-62,3,rose)+rect(x+28,y-65,22,7,dark,2);
place('laundry-room',{sky:'#eaf1fb',floor:'#dbe3ef',cf:blue,
  bg:t=>ground(420,192,110)+win(30,28,84,66,t)+path('M150 34Q280 48 330 32','none',dgrey)+layer(182,40,.62,path('M-18 0-34 12l7 11 9-5v36h36V18l9 5 7-11L18 0q-18 12-36 0Z',rose))+
    path('M212 40h26v44h-26Z',mint)+path('M212 74h26','none',white)+layer(272,39,.62,path('M-16 0h32l4 52H6L0 20l-6 32h-14Z',blue))+[176,192,216,234,264,282].map(x=>rect(x,35,3,8,butter,1)).join('')+
    rect(356,66,176,7,wood,2)+[372,392].map((x,i)=>rect(x,42,15,24,[mint,rose][i],3)+rect(x+4,36,7,7,white,2)).join('')+rect(420,48,34,18,butter,3)+rect(466,52,44,14,white,3)+rect(470,42,36,10,lilac,3),
  tb:()=>washer(352,192)+washer(414,192,mint)+washer(476,192),zones:[{x0:354,x1:468,y:122,h:44}],
  spots:[P(232,200,.8,1,{g:'a'}),P(310,200,.8,1,{g:'b'}),P(150,200,.8,1),...chairs(200)],
  wall:[{x:140,y:96,w:50,h:48}],
  floorS:[{x:78,y:206,w:60,h:70},{x:384,y:214,w:46,h:40}]});
place('dining-room',{sky:'#fdf1e4',floor:'#f0dfcc',cf:'#d9b58d',
  bg:t=>ground(280,197,170)+win(396,28,110,78,t)+path('M386 24h130','none')+path('M388 24q-2 50 12 84M514 24q2 50-12 84','none',peach)+
    rect(34,60,98,132,'#d9b58d',6)+rect(42,68,82,56,glass,3)+path('M42 96h82M83 68v56M34 132h98M83 132v60')+[54,72,96,112].map((x,i)=>circ(x,86,8,[white,rose,white,blue][i])).join('')+[52,68,98,112].map((x,i)=>rect(x-6,108,12,14,[mint,white,butter,white][i],3)).join('')+circ(78,158,2.4,ink)+circ(88,158,2.4,ink)+
    pendant(280,14,t,peach),
  tb:()=>rect(150,156,260,11,'#c99d74',5)+path('M168 167l-6 34m230-34 6 34')+path('M190 156h180l-8 13H198Z',ivory),rest:156,
  zones:[{x0:166,x1:394,y:156,h:42}],
  spots:[SE(206,111,.74,1,{z:0,c:'chair',g:'a'}),SE(354,111,.74,-1,{z:0,c:'chair',g:'b'}),SE(280,111,.74,1,{z:0,c:'chair',g:'c'}),P(206,194,.78,1,{z:0,g:'a'}),P(354,194,.78,-1,{z:0,g:'b'}),P(462,200,.78,-1),P(98,200,.78,1)],
  wall:[{x:184,y:68,w:70,h:48},{x:340,y:66,w:64,h:46}],
  floorS:[{x:510,y:206,w:44,h:80},{x:36,y:210,w:40,h:50}]});
place('balcony',{out:1,sky:'#e4f0fb',floor:'#e6dccb',fl:FL(178),cf:tan,
  bg:(t)=>sunny(t,420,34)+cloud(200,46,1,t)+night(t,[140,30],[330,24,.3],[250,60,.3])+
    [[86,92,54,'#dfe6f1'],[144,70,46,'#f0e3d6'],[196,104,60,'#e3ecdf'],[262,82,50,'#e6e0f0'],[318,98,62,'#f0e3d6'],[386,74,48,'#dfe6f1'],[440,96,60,'#e3ecdf']].map(([x,y,w,c])=>bld(x,y,w,178-y,c,t,2,3)).join('')+
    rect(0,0,560,12,tone('#d8cfc2',t),0)+rect(0,12,66,166,tone('#eee4d6',t),0)+rect(8,34,50,144,gOut(t),3)+path('M33 34v144')+rect(506,12,54,166,tone('#eee4d6',t),0)+
    path(rep(28,i=>`M${74+i*16} 126v50`),'none',tone(slate,t))+rect(66,118,440,8,tone(slate,t),3)+rect(66,172,440,7,tone(slate,t),2)+
    [[90,rose],[122,butter]].map(([x,c],i)=>ell(x-7,186,8,5,tone(leaf,t))+ell(x+8,184,8,5,tone(leaf,t))+blossom(x-6,176,c)+blossom(x+6,173,c)+path(`M${x-11} 188h22l-3 18h-16Z`,tone(orange,t))).join('')+
    path('M430 100l66 0m-58 0-6 90m58-90 6 90m-62-60h58','none',tone(dgrey,t))+path('M438 100h20v34h-20Z',tone(mint,t))+path('M464 100h24v44h-24Z',tone(rose,t)),
  tb:t=>ell(270,166,30,7,tone(ivory,t))+path('M270 173v28m-12 4 12-8 12 8'),rest:166,
  zones:[{x0:246,x1:294,y:165,h:42}],
  spots:[P(214,204,.82,1,{g:'a'}),P(326,204,.82,-1,{g:'b'}),P(136,206,.82,1),...chairs(204,.8).map((s,i)=>Object.assign(s,{x:[214,326][i]}))],
  wall:[{x:280,y:86,w:90,h:60}],
  floorS:[{x:470,y:212,w:44,h:70},{x:36,y:212,w:40,h:66}]});
place('rooftop-night',{out:1,time:2,sky:'#e4ebf8',floor:'#d2cfca',fl:FL(170),
  bg:t=>sunny(t,452,36)+night(t,[60,22],[140,42,.3],[230,18,.45],[330,34,.3],[390,16,.4],[528,60,.3])+
    [[0,84,62,'#d9dfec'],[66,60,50,'#ecdfd4'],[120,96,60,'#dfe8dc'],[184,76,44,'#e2dbee'],[232,100,66,'#ecdfd4'],[302,70,48,'#d9dfec'],[354,92,58,'#dfe8dc'],[416,78,46,'#e2dbee'],[466,98,94,'#ecdfd4']].map(([x,y,w,c])=>bld(x,y,w,150-y,c,t,Math.max(2,Math.round(w/24)),3)).join('')+
    rect(0,146,560,26,tone('#cfc6ba',t),0)+rect(0,140,560,8,tone('#e2dace',t),2)+
    path('M20 168V58M540 168V58','none',tone(wood,t))+path('M20 60Q150 96 280 72T540 60','none')+rep(12,i=>{const x=44+i*43,y=n(66+Math.sin(i*.9+.4)*8+8);return (t?glow(x,y+4,15,15):'')+circ(x,y+4,4,t?'#ffe7a8':butter,t?'none':ink);})+
    layer(494,146,1,rect(-24,-44,48,40,tone(blue,t),8)+path('M-24-30h48m-48 12h48')+path('M-18-4v8m36-8v8'))+plantPot(66,168,1,t),
  tb:t=>ground(280,203,130,6)+rect(166,170,228,10,tone('#c99a6e',t),2)+rect(172,180,216,7,tone('#a97c56',t),1)+path('M186 187v14m188-14v14')+path(rep(6,i=>`M${198+i*33} 170v10`),'none',tone('#8a6244',t)),
  zones:[{x0:252,x1:308,y:170,h:36}],
  spots:[P(236,210,.82,1,{g:'a'}),P(326,210,.82,-1,{g:'b'}),P(128,206,.82,1),Q(220,176,.8,1,{g:'a'}),Q(340,176,.8,-1,{g:'b'}),P(440,206,.82,-1)],
  wall:[{x:280,y:130,w:90,h:50}],
  floorS:[{x:440,y:212,w:48,h:70},{x:76,y:212,w:44,h:70}]});
function plantPot(x,y,s,t=0){return layer(x,y,s,ell(-9,-30,8,14,tone(leaf,t))+ell(9,-32,8,14,tone(leaf,t))+ell(0,-38,7,16,tone('#8bcf9f',t))+path('M-13-20h26l-4 20h-18Z',tone(orange,t)));}
place('empty-room',{sky:'#f4efe8',floor:'#e3d3bd',fl:FL(172),cf:wood,
  bg:t=>planks(172,'#b1956f55')+skirting(172)+win(342,30,120,92,t)+rect(74,48,70,117,'#e8dcc8',3)+rect(82,56,54,44,'none',2,'#b7a588')+rect(82,108,54,50,'none',2,'#b7a588')+circ(134,106,3,butter)+ground(280,204,150,6),
  spots:[...trio(204,.84,1),...chairs(204,.8)],
  wall:[{x:246,y:92,w:96,h:66}],
  floorS:[{x:410,y:208,w:56,h:90},{x:60,y:210,w:50,h:80}]});

/* ================= VILLAGE, TOWN ================= */
place('apartment-front',{out:1,sky:'#e5f0fb',floor:'#dfe2da',fl:FL(172),
  bg:t=>sunny(t,508,34)+cloud(20,44,.9,t)+rect(96,10,368,162,tone('#f1e7da',t),3)+
    [0,1,2,3,4,5].map(c=>rep(3,r=>{const x=108+c*59,y=20+r*38;return rect(x,y,48,20,(c*2+r)%3?gOut(t):tone(glass,t),2)+path(`M${x+24} ${y}v20`)+rect(x-2,y+18,52,9,tone([mint,ivory,rose][r],t),2);})).join('')+
    rect(222,132,116,40,tone('#d9cdbc',t),0)+rect(238,138,84,34,gOut(t),2)+path('M280 138v34')+rect(210,124,140,9,tone(slate,t),3)+
    rect(120,140,82,24,tone(ivory,t),3)+path(rep(4,i=>`M${136+i*17} 140v24`)+'M120 152h82')+
    treeArt(52,112,1,t)+treeArt(512,114,.95,t)+path('M356 172q14-18 34 0m0 0q14-20 36 0',tone(leaf,t))+path('M214 172h132l26 58H188Z',tone('#efe9dd',t),'none'),
  spots:trio(206,.82),
  wall:[{x:280,y:118,w:90,h:50}],
  floorS:[{x:402,y:208,w:80,h:78},{x:84,y:210,w:56,h:70}]});
const cottage=(x,y,w,h,roof,t)=>rect(x,y,w,h,tone('#ecdcc0',t),2)+path(`M${x} ${y+h*.62}h${w}`,'none',tone(wood,t))+rect(x+w*.4,y+h*.24,w*.2,h*.76,tone('#c79c6f',t),1)+path(`M${n(x+w*.5)} ${n(y+h*.24)}v${n(h*.76)}`)+rect(x+w*.1,y+h*.22,w*.2,h*.3,gOut(t),1)+path(`M${n(x+w*.2)} ${n(y+h*.22)}v${n(h*.3)}`)+rect(x+w*.7,y+h*.22,w*.2,h*.3,gOut(t),1)+path(`M${n(x+w*.8)} ${n(y+h*.22)}v${n(h*.3)}`)+
  (roof==='tile'?eaves(x-14,y-34,w+28,36,tone(slate,t)):path(`M${x-14} ${y+7}q4-34 ${n(w*.3)} -44h${n(w*.4+28-w*.02)}q${n(w*.26)} 10 ${n(w*.32)} 44q-${n(w*.6)} 9-${w+28} 0Z`,tone('#d9b878',t))+path(rep(6,i=>`M${n(x+w*.1+i*w*.16)} ${y+3}l${n(5-i*2)}-20`),'none',tone('#a88850',t)));
place('country-village',{out:1,sky:'#e8f2f4',floor:'#dfd6b8',fl:'M0 168Q140 160 280 167T560 164V230H0Z',
  bg:t=>sunny(t,300,34)+cloud(150,38,.9,t)+land('M0 130Q90 58 190 104 280 40 390 96 480 62 560 112V172H0Z','#b9d1b4',t)+land('M0 146Q140 112 280 138T560 128V172H0Z','#a5c69c',t)+
    cottage(36,116,130,54,'thatch',t)+cottage(396,112,132,58,'tile',t)+
    path('M182 170q2-14 14-13 6-10 18-4 12-8 20 2 12-7 20 2 12-6 20 2 12-7 20 1 14-6 20 3 12-4 18 7Z',tone('#cfc6b2',t))+path('M200 160q6 4 0 10m26-14q4 6 0 14m28-12q-4 6 2 12m30-12q4 6-2 12m28-12q4 4 0 12','none',tone('#9a927f',t))+
    layer(368,120,.86,path('M-4 60Q2 30-2 6L-16-10M-2 20 16-6M-1 34l22-10','none',tone(brown,t)))+[[352,108],[366,100],[384,112],[388,128],[360,120],[376,104]].map(([x,y])=>circ(x,y,5.5,tone(orange,t))).join('')+
    path('M210 230q36-40 60-62h22q-6 30 10 62Z',tone('#efe6cc',t),'none')+tufts([[186,186],[352,182,1.1],[30,196,1.2],[528,192,1.2]],leaf,t),
  spots:trio(206,.82),
  wall:[{x:280,y:92,w:80,h:44}],
  floorS:[{x:400,y:208,w:56,h:74},{x:84,y:210,w:50,h:60}]});
place('hanok-yard',{out:1,sky:'#e9f1f2',floor:'#e6d8bd',fl:FL(178),
  bg:t=>sunny(t,38,30)+land('M0 120Q60 70 140 96V178H0Z','#b4cfb2',t)+rect(0,132,120,46,tone('#ddcdb0',t),0)+path('M0 144h120M0 162h120M20 132v12m40-12v12m40-12v12M8 144v18m36-18v18m40-18v18','none',tone('#b09d7c',t))+path('M0 124h122v10H0Z',tone(slate,t))+
    rect(150,62,366,92,tone('#f3ead6',t),0)+[150,240,330,420,508].map(x=>rect(x-1,60,9,98,tone('#a87650',t),1)).join('')+
    [[162,2],[252,2],[432,2]].map(([x])=>rect(x,74,70,72,tone('#fbf4e2',t),1,tone('#8a6244',t))+(t?fade(.5,rect(x,74,70,72,'#ffe7a8',1,'none')):'')+path(`M${x+35} 74v72M${x+9} 74v72m13-72v72m26-72v72m13-72v72M${x} 92h70m-70 18h70m-70 18h70`,'none',tone('#a87650',t))).join('')+
    rect(340,72,80,82,tone('#c79c6f',t),0)+rect(352,82,56,50,gOut(t),1)+path('M380 82v50M352 107h56','none',tone('#8a6244',t))+
    eaves(128,8,412,54,tone('#5f6f80',t),13)+rep(22,i=>circ(148+i*17.8,63,3.4,tone('#7b8b9b',t)))+
    rect(144,154,378,9,tone('#c08d60',t),1)+path(rep(12,i=>`M${166+i*30} 154v9`),'none',tone('#8a6244',t))+rect(150,163,366,15,tone('#8c7a68',t),0)+[176,258,344,430,500].map(x=>rect(x-8,163,16,17,tone('#b9b2a6',t),2)).join('')+rect(218,176,124,11,tone('#c9c4ba',t),4)+
    jar(28,196,1,t)+jar(62,200,1.15,t)+jar(98,196,.85,t)+ground(280,206,190,6),
  spots:[P(236,210,.84,1,{g:'a'}),P(326,210,.84,-1,{g:'b'}),P(152,210,.84,1),Q(232,158,.8,1,{g:'a'}),Q(326,158,.8,-1,{g:'b'}),Q(410,158,.8,-1)],
  wall:[{x:380,y:146,w:70,h:60}],
  floorS:[{x:414,y:210,w:56,h:74},{x:486,y:212,w:50,h:60}]});
place('old-alley-china',{out:1,sky:'#e8eef0',floor:'#d5d2c8',fl:FL(180),
  bg:t=>sunny(t,64,30)+treeArt(470,58,1.2,t,'#9cc79a')+layer(150,40,.7,eaves(-60,-20,120,26,tone('#7b8794',t))+rect(-40,6,80,24,tone('#d8a08a',t),0))+
    rect(0,64,560,116,tone('#bfc3c4',t),0)+fade(.55,bricks(0,64,196,116,tone('#8f979c',t))+bricks(364,64,196,116,tone('#8f979c',t)))+
    path('M0 54h560v7H0Z',tone('#66727e',t))+rep(38,i=>path(`M${i*15} 61q7.500 9 15 0Z`,tone('#7d8994',t)))+
    rect(196,60,168,120,tone('#d6d2c8',t),0)+eaves(178,14,204,46,tone('#5b6874',t),15)+rect(206,58,148,14,tone('#5f8f84',t),1)+rep(6,i=>circ(220+i*24,65,4,tone(butter,t)))+
    rect(218,76,124,104,tone('#c9584f',t),1)+path('M280 76v104')+rep(3,r=>rep(6,c=>circ(230+c*20,90+r*17,2.6,tone(butter,t),'none')))+circ(270,142,5,tone(butter,t))+circ(290,142,5,tone(butter,t))+rect(204,80,11,84,tone('#e27c6c',t),1)+rect(345,80,11,84,tone('#e27c6c',t),1)+rect(208,174,144,9,tone('#aeb0ac',t),2)+
    [176,384].map(x=>(t?glow(x,88,34,30):'')+path(`M${x} 61v12`)+ell(x,88,16,14,t?'#ee8d6f':red)+path(`M${x-9} 77q-5 11 0 22m18-22q5 11 0 22M${x} 74v28`,'none','#a8443f')+rect(x-7,72,14,4,butter,1)+rect(x-7,101,14,4,butter,1)+path(`M${x} 105v11m-3-10v8m6-8v8`,'none',butter)).join('')+
    [72,474].map(x=>rect(x-26,92,52,44,tone('#8fa3a0',t),2)+rect(x-20,98,40,32,gOut(t),1)+path(`M${x-20} 108h40m-40 11h40M${x-7} 98v32m14-32v32`,'none',tone('#6a7c79',t))).join('')+
    path(rep(5,i=>`M${-20+i*140} 180l-20 50`)+'M0 196H560M0 214H560','none','#1b223118'),
  spots:trio(206,.82),
  wall:[{x:120,y:150,w:50,h:50},{x:430,y:150,w:50,h:50}],
  floorS:[{x:418,y:208,w:80,h:74},{x:82,y:208,w:60,h:66}]});
const front=(x,w,f,shopc,t,o={})=>rect(x,o.y||34,w,176-(o.y||34),tone(f,t),0)+(o.brick?fade(.4,bricks(x,o.y||34,w,68,tone('#a8604e',t))):'')+
  [x+w*.14,x+w*.58].map(q=>rect(q,(o.y||34)+14,w*.28,34,white,1)+rect(q+3,(o.y||34)+17,w*.28-6,28,gOut(t),1)+path(`M${n(q+w*.14)} ${(o.y||34)+17}v28M${n(q+3)} ${(o.y||34)+31}h${n(w*.28-6)}`,'none',white)).join('')+
  rect(x+4,106,w-8,70,tone(shopc,t),1)+rect(x+4,104,w-8,11,tone(mix(shopc,'#1e2534',.22),t),1)+rect(x+12,122,w*.52,38,gOut(t),2)+rect(x+w-12-w*.24,122,w*.24,54,tone(mix(shopc,'#1e2534',.3),t),2)+rect(x+w-8-w*.24,127,w*.24-8,24,gOut(t),1);
place('english-high-street',{out:1,sky:'#e6eef6',floor:'#d9dad8',fl:FL(176),
  bg:t=>sunny(t,524,26)+cloud(60,22,.8,t)+
    [[6,100,'#d8957f','#5d8f8a',{y:36,brick:1}],[106,96,'#f1e6d2','#c9665f',{y:48}],[202,108,'#d8957f','#54688c',{y:30,brick:1}],[310,96,'#e8ddea','#d9a64e',{y:46}],[406,108,'#d8957f','#6f9468',{y:34,brick:1}]].map(([x,w,f,c,o],i)=>
      path(`M${x-2} ${o.y}l14-20h${w-24}l14 20Z`,tone('#76828f',t))+rect(x+w-30,o.y-28,15,22,tone('#c5806b',t),1)+rect(x+w-28,o.y-34,4,7,tone(tan,t),1)+rect(x+w-21,o.y-34,4,7,tone(tan,t),1)+front(x,w,f,c,t,o)).join('')+
    [[110,88,rose],[314,88,butter]].map(([x,w,c])=>rep(6,i=>path(`M${n(x+i*w/6)} 116h${n(w/6)}l0 9q-${n(w/12)} 7-${n(w/6)} 0Z`,tone(i%2?white:c,t)))).join('')+
    path('M8 78Q140 96 280 78T556 80','none')+rep(17,i=>{const x=18+i*32,y=n(80+Math.abs(Math.sin(i*.72))*8);return path(`M${x-6} ${y}h12l-6 11Z`,tone([red,white,blue,butter,mint][i%5],t));})+
    rect(520,92,36,84,tone('#d2554d',t),4)+rect(525,102,26,58,gOut(t),1)+path('M538 102v58M525 116h26m-26 14h26m-26 14h26','none',tone('#d2554d',t))+path('M518 94q20-14 40 0Z',tone('#d2554d',t))+
    path('M0 192H560','none')+land('M0 192H560V230H0Z','#c4c8cd',t),
  spots:trio(206,.82),
  wall:[{x:280,y:100,w:70,h:40}],
  floorS:[{x:404,y:208,w:80,h:74},{x:84,y:208,w:52,h:78}]});
place('police-box',{out:1,sky:'#e5eef8',floor:'#dcdfdf',fl:FL(178),cf:blue,
  bg:t=>sunny(t,506,34)+bld(0,48,76,130,'#ebe1d5',t,2,4)+bld(472,70,88,108,'#dfe6ef',t,2,3)+treeArt(98,116,.95,t)+
    rect(138,58,292,120,tone('#eef0ee',t),3)+rect(130,48,308,14,tone(navy,t),3)+rect(138,150,292,28,tone('#8ea3c4',t),0)+
    (t?glow(284,34,44,34):'')+rect(262,44,44,6,slate,2)+path('M268 44q0-22 16-22t16 22Z',t?'#ee8d6f':red)+
    rect(154,78,82,62,gOut(t),3)+path('M195 78v62M154 109h82')+rect(244,74,76,104,tone('#c7d3e2',t),2)+rect(250,80,31,98,gOut(t),1)+rect(283,80,31,98,gOut(t),1)+circ(277,130,2.4,ink)+circ(287,130,2.4,ink)+
    rect(334,78,82,70,tone(ivory,t),4)+path('M375 86l24 7q1 30-24 46-25-16-24-46Z',tone(blue,t))+star(375,112,1.5,butter)+path('M138 178h292'),
  spots:[F(284,198,.8,1,{z:1}),P(206,206,.82,1),P(362,206,.82,-1),P(128,206,.82,1)],
  wall:[{x:196,y:140,w:70,h:56}],
  floorS:[{x:434,y:208,w:80,h:76},{x:66,y:208,w:50,h:70}]});
place('plaza-fountain',{out:1,sky:'#e5f1fa',floor:'#e6dfd0',fl:FL(166),
  bg:t=>sunny(t,496,36)+cloud(330,34,.9,t)+[[0,56,84,'#ebdfd2'],[86,40,66,'#dfe6f1'],[398,46,74,'#efe3d5'],[474,64,86,'#e2e9df']].map(([x,y,w,c])=>bld(x,y,w,166-y,c,t,2,4)).join('')+treeArt(170,104,.95,t)+treeArt(382,106,.9,t)+
    ground(280,184,112,8)+path('M280 60q-26 6-34 62M280 60q26 6 34 62M280 60q-12 10-13 58M280 60q12 10 13 58','none',t===2?'#ffffff99':white)+W('M280 60q-26 6-34 62M280 60q26 6 34 62M280 60q-12 10-13 58M280 60q12 10 13 58',2.6,t===2?'#bcd2e888':'#b5d8ee')+
    rect(274,118,12,42,tone('#cdc6ba',t),1)+path('M236 118h88q-6 14-36 14h-16q-30 0-36-14Z',tone('#ddd6ca',t))+ell(280,118,44,6,tone(sea,t))+
    ell(280,160,104,12,tone(sea,t))+path('M176 160q0 26 104 26t104-26q0 13-104 13t-104-13Z',tone('#ddd6ca',t))+ripples([[214,164],[330,162],[262,167,30]],t)+
    path('M0 200H560M60 166l-40 64m140-44-24 44m284-64 40 64m-140-44 24 44','none','#1b223114'),
  spots:[P(226,210,.82,1,{g:'a'}),P(334,210,.82,-1,{g:'b'}),P(140,208,.82,1),Q(226,184,.78,1,{g:'a'}),Q(334,184,.78,-1,{g:'b'})],
  wall:[{x:280,y:52,w:80,h:40}],
  floorS:[{x:430,y:210,w:54,h:74},{x:70,y:210,w:54,h:74}]});
place('cafe-terrace',{out:1,sky:'#e8f1f8',floor:'#e5dccb',fl:FL(174),cf:tan,
  bg:t=>sunny(t,516,34)+rect(60,10,400,164,tone('#f4e8d8',t),2)+rect(78,64,128,90,gOut(t),3)+path('M142 64v90')+rect(330,64,112,90,gOut(t),3)+path('M386 64v90')+rect(228,64,78,110,tone('#7fae9f',t),2)+rect(238,74,58,70,gOut(t),2)+circ(294,154,2.6,butter)+
    rep(10,i=>path(`M${64+i*39.2} 38h39.200v18q-19.600 12-39.200 0Z`,tone(i%2?ivory:'#8fc3b2',t)))+rect(60,30,392,9,tone(wood,t),2)+
    treeArt(510,112,1,t)+rect(12,142,44,32,tone('#b98d67',t),3)+[20,34,48].map((x,i)=>ell(x,140,9,7,tone(leaf,t))+blossom(x,133,tone([rose,white,butter][i],t))).join('')+path('M0 196H560','none','#1b22311c')+ground(280,204,120,6),
  tb:t=>ell(280,162,52,9,tone(ivory,t))+path('M280 171v30m-16 5 16-10 16 10'),rest:160,
  zones:[{x0:236,x1:324,y:161,h:44}],
  spots:[SE(208,n(200-93*.78),.78,1,{c:'chair',g:'a'}),SE(352,n(200-93*.78),.78,-1,{c:'chair',g:'b'}),P(432,204,.8,-1,{r:'staff'}),P(208,204,.82,1,{g:'a'}),P(352,204,.82,-1,{g:'b'}),P(120,204,.82,1)],
  wall:[{x:142,y:140,w:80,h:60},{x:386,y:140,w:74,h:60}],
  floorS:[{x:500,y:208,w:46,h:84},{x:60,y:210,w:50,h:70}]});

/* ================= SCHOOL ================= */
place('school-yard',{out:1,sky:'#e6f1fa',floor:'#e8d8b8',fl:FL(164),
  bg:t=>sunny(t,500,32)+cloud(40,36,1,t)+rect(110,46,340,112,tone('#f3e6d3',t),2)+rect(244,24,72,134,tone('#ead7bd',t),2)+path('M236 26l44-20 44 20Z',tone('#c9786a',t))+rect(104,42,140,7,tone('#c9786a',t),1)+rect(316,42,140,7,tone('#c9786a',t),1)+
    circ(280,46,14,white)+path('M280 37v9l6 4')+rep(3,r=>rep(4,c=>rect(118+c*31,58+r*32,22,19,gOut(t),1)+rect(324+c*31,58+r*32,22,19,gOut(t),1)))+rect(260,112,40,46,gOut(t),2)+path('M280 112v46M250 158h60')+rect(258,72,44,24,gOut(t),1)+path('M280 72v24')+
    rect(0,154,560,10,tone(leaf,t),4)+treeArt(66,106,.95,t)+treeArt(492,108,.9,t)+path('M530 168V96h-34v6m8-6v12h-16v-12','none')+rect(478,78,42,26,tone(white,t),2)+rect(491,86,15,12,'none',1,red)+
    path('M60 230q10-40 90-44h260q80 4 90 44','none',white)+W('M60 230q10-40 90-44h260q80 4 90 44',3,'#ffffffb0'),
  spots:trio(206,.82),
  wall:[{x:280,y:106,w:80,h:54}],
  floorS:[{x:402,y:208,w:56,h:70},{x:84,y:208,w:54,h:70}]});
place('school-corridor',{sky:'#f0f3e8',floor:'#dcd3bf',fl:FL(180),
  bg:t=>rect(0,120,560,60,'#cfdccb',0,'none')+path('M0 120H560','none','#a9bba8')+skirting(180,'#b9c8b6')+
    rect(28,36,70,144,'#d9b58d',2)+rect(38,48,50,54,gIn(t),2)+circ(88,116,3,butter)+rect(40,20,46,12,white,2)+rect(462,36,70,144,'#d9b58d',2)+rect(472,48,50,54,gIn(t),2)+circ(472,116,3,butter)+rect(474,20,46,12,white,2)+
    rect(114,40,86,60,gIn(t),2)+path('M157 40v60M114 70h86')+rect(360,40,86,60,gIn(t),2)+path('M403 40v60M360 70h86')+
    rep(4,i=>rect(362+i*21,112,20,66,[blue,'#9dbfe3'][i%2],2)+path(`M${367+i*21} 122h10m-10 4h10m-2 18v7`))+
    fade(.35,path('M60 180l-16 50h60l-4-50Zm320 0 14 50h70l-34-50Z',white,'none'))+path('M0 206H560','none','#1b223114')+ground(280,206,150,6),
  spots:trio(206,.82),
  wall:[{x:280,y:98,w:124,h:66}],
  idle:()=>rect(220,36,120,66,'#e0b98a',3)+rect(226,42,108,54,'#f1d9b2',2,'none')+[[234,48,26,20,white],[266,46,22,30,butter],[296,50,30,18,mint],[236,74,22,16,rose],[266,80,26,12,white],[300,74,22,18,blue]].map(([x,y,w,h,c])=>rect(x,y,w,h,c,1)+circ(x+w/2,y+2.500,1.6,red,'none')).join(''),
  floorS:[{x:404,y:210,w:50,h:60},{x:80,y:210,w:50,h:80}]});
place('playground',{out:1,sky:'#e6f3fb',floor:'#d3e4bf',fl:'M0 160Q140 154 280 158T560 154V230H0Z',
  bg:t=>sunny(t,300,34)+cloud(330,40,1,t)+land('M0 158Q60 132 130 142T280 140 420 138 560 144V166H0Z','#a9cfa0',t)+treeArt(528,96,1,t)+treeArt(24,100,.95,t)+
    path('M112 214q170-44 340-6l30 22H90Z',tone('#f0dfb8',t),'none')+
    W('M150 196 172 60H330L352 196M172 60 188 190M330 60 314 190',5,tone('#7a9cc6',t))+path('M166 60H336','none',tone('#4f6c93',t))+
    path('M205 62v104m34-104v104M265 62v104m34-104v104','none',tone(slate,t))+rect(200,164,44,6,tone(red,t),2)+rect(260,164,44,6,tone(red,t),2)+
    path('M400 196V92m44 104V92','none',tone(slate,t))+rect(394,92,56,8,tone(butter,t),2)+path('M396 92 422 66l26 26Z',tone(red,t))+path('M400 116h44m-44 18h44m-44 18h44m-44 18h44','none',tone(slate,t))+path('M446 100q22 4 34 46 10 38 44 42v9q-44 2-58-40-10-38-20-44Z',tone(mint,t)),
  spots:[P(222,212,.82,1,{g:'a'}),P(300,212,.82,-1,{g:'b'}),P(376,212,.82,-1),Q(222,166,.76,1,{g:'a'}),Q(282,166,.76,-1,{g:'b'})],
  wall:[{x:252,y:50,w:80,h:40}],
  floorS:[{x:126,y:212,w:52,h:66},{x:70,y:216,w:46,h:60}]});

/* ================= SHOPS ================= */
const loaf=(x,y,i)=>[()=>path(`M${x-13} ${y}q-3-13 13-13t13 13Z`,'#dba767')+path(`M${x-5} ${y-11}l2 6m5-7l2 6`,'none',cream),()=>rect(x-13,y-9,26,9,'#c98d55',5)+path(`M${x-6} ${y-8}l3 5m4-5l3 5`,'none',cream),()=>path(`M${x-12} ${y-2}q12-16 24 0-12-6-24 0Z`,'#e6b877'),()=>circ(x,y-7,7,'#e2b07c')+circ(x,y-7,2.4,cream),()=>rect(x-10,y-14,20,14,'#e9c48e',4)+path(`M${x-10} ${y-10}h20`,'none','#b9824f')][i%5]();
shop('bakery',{sky:'#fdf0dd',floor:'#efdcc0',ctr:'#c99467',
  back:t=>pendant(330,8,t,peach)+pendant(434,8,t,peach)+rect(286,48,190,70,'#e2bd8f',5)+path('M286 82h190','none',wood)+rep(6,i=>loaf(304+i*31,80,i))+rep(6,i=>loaf(304+i*31,117,i+2))+
    rect(24,54,208,8,wood,2)+rep(7,i=>loaf(44+i*28,54,i+1))+rect(24,100,100,96,'#d9b58d',5)+path('M24 132h100M24 164h100')+rep(3,i=>path(`M${32+i*30} 131l3-15h20l3 15Z`,'#c99467')+loaf(45+i*30,118,i*2))+rep(3,i=>loaf(45+i*30,163,i+1))+rep(3,i=>loaf(45+i*30,195,i+3)),
  front:()=>rect(292,142,176,40,glass,4)+path('M292 162h176','none',dgrey)+rep(6,i=>loaf(308+i*29,161,i+1))+rep(6,i=>i%2?path(`M${298+i*29} 181v-8q10-7 20 0v8Z`,[pink,white,butter][i%3])+circ(308+i*29,169,2.4,red):loaf(308+i*29,181,i))+glint('M300 146l-4 20',.6),
  extra:{wall:[{x:182,y:40,w:70,h:34},{x:80,y:40,w:70,h:34}],wall1:{x:180,y:44,w:110,h:36},spots:[F(362,162,.74,-1),P(222,198,.8,1),P(150,200,.8,1),F(436,162,.72,-1)],floorS:[{x:516,y:204,w:44,h:70},{x:306,y:212,w:40,h:46}]}});
shop('flower-shop',{sky:'#f6f3ea',floor:'#dfe3d0',ctr:'#9cc7ae',
  back:t=>win(304,24,150,78,t)+rect(24,112,166,8,wood,2)+path('M30 120v74m154-74v74')+rect(18,154,178,8,wood,2)+
    [[42,[rose,rose,white]],[80,[butter,butter,orange]],[118,[lilac,white,lilac]],[156,[red,pink,red]]].map(([x,c],i)=>bucket(x,112,c,[slate,blue,grey,mint][i])).join('')+
    [[36,[white,butter,white]],[74,[pink,red,pink]]].map(([x,c],i)=>bucket(x,154,c,[mint,ivory][i])).join('')+[[56,[red,butter,rose]],[96,[lilac,lilac,blue]]].map(([x,c],i)=>bucket(x,200,c,[ivory,slate][i])).join('')+
    path('M20 22h220','none',wood)+[52,112,172,226].map((x,i)=>path(`M${x} 22v12`)+path(`M${x-14} 34h28q-2 14-14 14t-14-14Z`,wood)+ell(x-9,33,9,6,leaf)+ell(x+9,33,9,6,leaf)+ell(x,29,8,6,'#8bcf9f')+path(`M${x-12} 38q-6 8-2 15m26-15q6 8 2 15`,'none',leaf)).join('')+plantPot(516,196,1.500),
  front:()=>rect(398,118,38,10,'#e9c48e',4)+circ(398,123,5,cream)+[rose,butter,mint].map((c,i)=>circ(452+i*9,123-(i%2)*4,5,c)).join('')+blossom(380,166,pink,12)+ell(362,176,9,5,leaf)+ell(398,176,9,5,leaf),
  extra:{zones:[{x0:284,x1:388,y:128,h:42}],spots:[F(362,162,.74,-1),P(238,198,.8,1),P(166,200,.8,1),F(436,162,.72,-1)],wall:[{x:262,y:100,w:44,h:44}],floorS:[{x:310,y:213,w:44,h:50},{x:462,y:214,w:40,h:50}]}});
place('bookstore',{sky:'#f7f0e4',floor:'#e6d8c3',cf:rose,
  bg:t=>ground(280,198,215)+bookcase(16,20,118,152,4,0)+bookcase(140,20,118,152,4,2)+bookcase(264,20,118,152,4,1)+[36,160,284].map((x,i)=>rect(x+16,12,48,14,[mint,rose,blue][i],4)).join('')+pendant(456,10,t)+rect(410,60,120,7,wood,2)+rep(4,i=>rect(420+i*27,34,20,26,[rose,blue,butter,leaf][i],2)+path(`M${425+i*27} 42h10`,'none',white)),
  tb:()=>rect(404,142,132,52,'#b98d67',7)+rect(396,134,148,10,ivory,4)+rect(496,112,34,22,slate,4)+rect(501,116,24,11,mint,2)+
    rect(72,170,86,9,wood,3)+path('M80 179v22m70-22v22')+[0,1,2,3].map(i=>rect(78,164-i*7,34,7,[blue,rose,butter,mint][i],1)).join('')+[0,1].map(i=>rect(120,164-i*7,32,7,[lilac,ivory][i],1)).join(''),
  zones:[{x0:404,x1:434,y:134,h:36},{x0:456,x1:492,y:134,h:36}],
  spots:[P(222,202,.82,1),P(312,202,.82,-1),F(454,166,.74,-1),P(142,206,.82,1)],
  wall:[{x:466,y:58,w:80,h:40}],
  floorS:[{x:374,y:210,w:50,h:56},{x:34,y:210,w:44,h:66}]});
const crate=(x,y,c,sh,t)=>[[-14,-20],[2,-22],[16,-19],[-20,-12],[-7,-13],[8,-13],[21,-12]].map(([a,b])=>sh==='b'?path(`M${x+a-9} ${y+b-2}q9 12 19-1-1 14-11 13-8-2-8-12Z`,tone(c,t)):sh==='g'?circ(x+a-3,y+b,4,tone(c,t))+circ(x+a+3,y+b,4,tone(c,t))+circ(x+a,y+b+4,4,tone(c,t)):circ(x+a,y+b,8,tone(c,t))+path(`M${x+a} ${y+b-7}l2-4`,'none',tone(brown,t))).join('')+rect(x-32,y-10,64,16,tone(tan,t),2)+path(`M${x-32} ${y-2}h64`,'none',tone(wood,t));
place('fruit-shop',{out:1,sky:'#e7f2f8',floor:'#e6dcc6',fl:FL(176),
  bg:t=>sunny(t,536,24)+rect(40,8,480,168,tone('#f3e9d6',t),2)+rect(62,56,436,120,tone('#dccbb0',t),0)+rep(12,i=>path(`M${40+i*40} 26h40v24q-20 14-40 0Z`,tone(i%2?ivory:leaf,t)))+rect(40,18,480,9,tone(wood,t),2)+
    (t?glow(200,76,50,36)+glow(380,76,50,36):'')+[200,380].map(x=>path(`M${x} 56v10`)+circ(x,72,6,t?'#ffe7a8':butter)).join('')+
    rect(78,96,120,6,tone(wood,t),1)+[92,112,132,152,172,188].map((x,i)=>i%2?rect(x-7,78,14,18,tone([rose,butter,mint][i%3],t),3):circ(x,87,9,tone(orange,t))).join('')+ground(280,200,215,6),
  tb:t=>path('M330 150h186l8 48H322Z',tone('#b98d67',t))+path('M54 150h104l8 48H46Z',tone('#b98d67',t))+crate(362,146,red,'a',t)+crate(424,146,orange,'a',t)+crate(484,146,'#a98fd0','g',t)+crate(362,178,butter,'b',t)+crate(424,178,'#9cc96a','a',t)+crate(484,178,rose,'a',t)+
    crate(84,146,orange,'a',t)+crate(132,146,leaf,'a',t)+[[84,176],[126,178]].map(([x,y])=>circ(x,y,17,tone('#7fb56a',t))+path(`M${x-6} ${y-15}q-7 15 0 31M${x+6} ${y-15}q7 15 0 31`,'none',tone('#3f7a48',t))).join(''),
  spots:[F(396,166,.76,-1),P(282,204,.82,1),P(204,204,.82,1),P(122,206,.82,1)],
  wall:[{x:280,y:110,w:60,h:44}],
  floorS:[{x:352,y:213,w:44,h:46},{x:30,y:208,w:40,h:60}]});
const shoe=(x,y,c,i=0)=>i%3===1?path(`M${x-12} ${y}v-7q8 0 14 3 8 0 11 4Z`,c)+path(`M${x-12} ${y-7}v7`):i%3===2?path(`M${x-9} ${y}v-20h10v11q10 1 11 9Z`,c):path(`M${x-12} ${y-2}v-8q5 3 9-1 5 5 13 5 4 1 4 6h-26Z`,c)+rect(x-12,y-3,27,3,white,1);
place('shoe-shop',{sky:'#f8eff1',floor:'#eadde0',cf:rose,
  bg:t=>ground(280,198,215)+[52,82,112].map((y,r)=>rect(26,y,224,6,wood,2)+rep(7,i=>shoe(44+i*31,y,[red,blue,butter,navy,mint,lilac,brown][(i+r*3)%7],i+r))).join('')+
    rect(330,24,84,150,wood,5)+rect(337,31,70,136,'#e8f4fb',3)+shade('M350 31h16L340 110V74Z',.5,'#fff')+
    rep(3,r=>rep(3,c=>rect(446+c*31,142-r*18+36,30,17,[[ivory,rose,blue],[butter,ivory,mint],[lilac,ivory,rose]][r][c],1)+rect(446+c*31,142-r*18+36,30,5,white,1)))+pendant(180,2,t,rose)+
    rect(168,176,200,14,'#c98f96',6)+path('M184 190v14m168-14v14'),
  spots:[Q(226,178,.8,1,{g:'a'}),Q(312,178,.8,-1,{g:'b'}),P(226,208,.82,1,{g:'a'}),P(318,208,.82,-1,{g:'b'}),P(146,206,.82,1),P(408,206,.82,-1,{r:'staff'})],
  wall:[{x:492,y:104,w:90,h:60}],
  floorS:[{x:404,y:212,w:44,h:46},{x:74,y:208,w:50,h:70}]});
const toolwall=(x,y,w,h)=>rect(x,y,w,h,'#d8c3a0',4)+path(rep(Math.floor(w/16)-1,i=>rep(Math.floor(h/16)-1,j=>`M${x+16+i*16} ${y+16+j*16}h.1`)),'none','#a48a63');
const tools=(x,y)=>path(`M${x} ${y}v36`)+W(`M${x} ${y+8}v28`,5,wood)+rect(x-11,y,22,10,slate,2)+W(`M${x+34} ${y+8}v28`,5,dgrey)+path(`M${x+26} ${y-2}q-2 12 8 12t8-12l-5 5h-6Z`,dgrey)+rect(x+62,y,7,18,red,3)+W(`M${x+65.5} ${y+18}v18`,2.6,dgrey)+
  path(`M${x+92} ${y+2}h40l6 12h-46Z`,grey)+path(`M${x+92} ${y+14}l3 4 4-4 3 4 4-4 3 4 4-4 3 4 4-4 3 4 4-4`,'none')+rect(x+80,y,13,16,wood,4);
place('repair-shop',{sky:'#f2ede2',floor:'#ddd3c1',cf:tan,
  bg:t=>ground(280,198,215)+win(30,30,84,70,t)+toolwall(140,24,184,66)+tools(162,36)+rect(352,30,176,84,'#d9b58d',4)+path('M352 58h176M352 86h176')+rep(3,r=>rep(4,c=>rect(358+c*43,36+r*28,36,17,[mint,ivory,blue,rose,butter][(r*2+c)%5],2)+path(`M${370+c*43} ${46+r*28}h12`)))+pendant(236,2,t),
  tb:()=>rect(152,152,264,12,'#b98d67',3)+rect(164,164,18,38,'#a07753',2)+rect(386,164,18,38,'#a07753',2)+rect(300,164,86,24,'#c9a07a',2)+path('M336 176h14')+rect(382,140,26,12,slate,2)+path('M386 140v-8h18v8Z',dgrey),rest:152,
  zones:[{x0:168,x1:374,y:152,h:46}],
  spots:[F(280,194,.8,1),SS(280,n(200-93*.78),.78,1,{c:'stool',z:0}),P(456,204,.82,-1),P(112,204,.82,1),P(196,194,.8,1,{z:0}),SE(204,n(200-93*.78),.78,1,{c:'stool',z:0}),SE(354,n(200-93*.78),.78,-1,{c:'stool',z:0})].map((s,i)=>i===0||i===1?Object.assign(s,{g:'m',r:i?'seat':'stand'}):i===4||i===5?Object.assign(s,{g:'l'}):s),
  wall:[{x:74,y:98,w:70,h:60}],
  floorS:[{x:506,y:206,w:56,h:80},{x:46,y:208,w:54,h:70}]});
place('garage',{sky:'#e9eef0',floor:'#cfd5d8',fl:FL(180),
  bg:t=>rect(0,0,560,14,slate,0,'none')+rect(300,14,232,166,skyG(t),0)+rep(5,i=>rect(300,14+i*9,232,9,grey,0))+toolwall(28,30,176,64)+tools(48,42)+
    path('M224 180V52m0 128h-8m16 0h-8','none')+rect(216,60,12,120,'#d9a64e',2)+rect(504,60,12,120,'#d9a64e',2)+rect(204,128,324,8,'#d9a64e',2)+car(368,130,.94,'#8fb4dc',0,1)+path('M0 180H560')+
    [0,1,2].map(i=>rect(24,162-i*15,54,15,dark,7)+path(`M${34} ${170-i*15}h34`,'none',dgrey)).join('')+rect(96,126,74,54,red,4)+path('M96 142h74m-74 14h74m-42-22h10m-10 15h10m-10 15h10')+[106,160].map(x=>circ(x,183,4,dark)).join('')+ground(300,204,170,6),
  spots:[P(262,212,.82,1),P(352,212,.82,-1),P(184,210,.82,1)],
  wall:[{x:264,y:54,w:56,h:36}],
  floorS:[{x:430,y:212,w:56,h:50},{x:504,y:212,w:50,h:60}]});
function skyG(t){return ['#dcebf5','#fbd6bd','#46557c'][t];}

/* ================= WORK ================= */
place('construction-site',{out:1,sky:'#eaf0f5',floor:'#e0cfa9',fl:'M0 172Q160 166 300 172T560 168V230H0Z',
  bg:t=>sunny(t,56,32)+cloud(110,30,.9,t)+rect(214,50,176,122,tone('#d5d3cc',t),0)+rep(3,r=>rep(3,c=>rect(228+c*56,62+r*40,36,24,tone('#8793a1',t),0)))+rect(208,46,188,8,tone('#b8b6ae',t),0)+path('M236 46V28m24 18V22m26 24V28m30 18V24m30 22V30','none',tone('#b9654f',t))+
    path('M200 172V40m64 132V40m68 132V40m70 132V40M196 88h212M196 130h212M200 130l64-42m0 42 68-42m0 42 70-42','none',tone('#c78a3c',t))+rect(194,86,216,5,tone(tan,t),1)+rect(194,128,216,5,tone(tan,t),1)+
    W('M470 172V20',5,tone('#dba53f',t))+W('M412 28H548',5,tone('#dba53f',t))+path('M470 8 420 26M470 8l70 18M470 20V8','none')+path('M426 30v40','none')+rect(412,70,28,12,tone('#b8846a',t),1)+rect(518,30,24,18,tone(slate,t),1)+rect(474,34,18,18,tone(butter,t),2)+rect(456,164,30,9,tone(slate,t),1)+
    rep(4,r=>rep(4-(r>2?1:0),c=>rect(62+c*24+(r%2)*6,166-r*11+16,23,11,tone('#cf7e63',t),1)))+
    path('M430 188q18-30 42-24t34 24Z',tone('#cdb27c',t)),
  spots:trio(208,.82),
  wall:[{x:60,y:140,w:70,h:60}],
  floorS:[{x:398,y:210,w:50,h:60},{x:86,y:212,w:60,h:60}],
  fg:()=>cone(514,214,.95)+cone(30,216,.95)});
place('gas-station',{out:1,sky:'#e8f0f6',floor:'#d6d9dc',fl:FL(180),
  bg:t=>sunny(t,40,28)+bld(476,72,84,108,'#eee3d6',t,2,3)+rect(330,96,136,84,tone('#f1ede4',t),2)+rect(340,108,76,44,gOut(t),2)+path('M378 108v44')+rect(424,108,32,72,gOut(t),2)+
    [120,400].map(x=>rect(x,54,14,126,tone('#dfe3e8',t),1)).join('')+(t?glow(270,64,170,40):'')+rect(76,28,390,30,tone(red,t),4)+rect(76,46,390,8,white,0,'none')+rect(100,58,340,4,t?'#ffe7a8':'#f6efd9',0,'none')+
    rect(150,174,220,10,tone('#c3c8cc',t),3)+rect(198,104,44,72,tone('#ef9c55',t),5)+rect(204,112,32,20,tone(dark,t),2)+path('M208 118h16m-16 6h22','none','#9fe3c4')+rect(206,140,28,12,white,2)+W('M242 122q16 2 12 26t-8 20',2.6,dark)+rect(240,116,9,13,slate,2)+
    car(420,204,.92,'#9ec7b8',t)+ground(280,208,150,6),
  spots:[P(286,212,.82,1),P(188,212,.82,1),P(118,212,.82,1)],
  wall:[{x:300,y:100,w:60,h:36}],
  floorS:[{x:62,y:212,w:50,h:80},{x:150,y:214,w:40,h:40}]});
place('office-open',{sky:'#eef2f8',floor:'#dbe1ea',cf:slate,
  bg:t=>ground(280,198,215)+win(24,24,150,62,t)+win(384,24,150,62,t)+
    rect(20,112,96,56,'#c3d0e2',4)+rect(444,112,96,56,'#c3d0e2',4)+[44,468].map(x=>rect(x,100,40,28,dark,3)+rect(x+4,104,32,19,[mint,butter][x>99?1:0],1)+path(`M${x+20} 128v8`)).join('')+rect(12,136,112,8,ivory,3)+rect(436,136,112,8,ivory,3)+
    rect(234,104,92,66,'#b8c8de',5),
  tb:()=>tableArt(134,154,132,ivory,40)+tableArt(294,154,132,ivory,40)+rect(234,161,24,34,grey,3)+rect(302,161,24,34,grey,3)+path('M242 170h8m-8 10h8m60-10h8m-8 10h8')+
    [[226,1],[296,-1]].map(([x])=>rect(x,122,38,27,dark,3)+rect(x+3,125,32,20,'#6b7b8c',1)+path(`M${x+19} 149v5m-8 0h16`)).join(''),rest:154,
  zones:[{x0:138,x1:224,y:154,h:38},{x0:336,x1:422,y:154,h:38}],
  spots:[SE(190,110,.76,1,{z:0,c:'chair',g:'a'}),SE(370,110,.76,-1,{z:0,c:'chair',g:'b'}),P(280,196,.8,1,{z:0}),P(460,206,.82,-1),P(100,206,.82,1)],
  idle:t=>win(204,24,150,54,t),wall:[{x:232,y:88,w:80,h:62},{x:330,y:88,w:80,h:62}],wall1:{x:280,y:86,w:130,h:66},
  floorS:[{x:516,y:208,w:44,h:70},{x:40,y:208,w:44,h:70}]});
place('copy-room',{sky:'#eef0f4',floor:'#dcdfe6',
  bg:t=>ground(290,198,205)+win(34,26,96,66,t)+rect(438,34,98,150,'#d5dbe4',5)+path('M438 72h98m-98 37h98m-98 37h98m-56-93h14m-14 37h14m-14 37h14m-14 37h14')+rect(152,38,96,7,wood,2)+[0,1,2,3,4].map(i=>rect(158+i*17,14,14,24,[blue,mint,rose,butter,lilac][i],2)+circ(165+i*17,31,2.2,white)).join(''),
  tb:()=>rect(344,134,84,58,'#e9ebef',5)+path('M344 154h84m-84 19h84m-50-9h16m-16 19h16')+rect(338,116,96,20,white,5)+rect(340,104,82,13,slate,4)+rect(406,108,22,8,mint,2)+path('M338 126l-26-6v6l26 8Z',grey)+rect(306,115,24,4,white,1)+circ(420,144,2.400,leaf)+[350,416].map(x=>circ(x,195,4,dark)).join('')+rect(34,150,96,9,wood,3)+path('M42 159v40m80-40v40')+[0,1,2].map(i=>rect(46,144-i*6,38,6,[white,ivory,white][i],1)).join(''),
  zones:[{x0:90,x1:128,y:150,h:42}],
  spots:[P(274,202,.82,1),P(190,202,.82,1),P(356,214,.82,-1)],
  wall:[{x:320,y:92,w:96,h:66}],
  floorS:[{x:472,y:210,w:50,h:50},{x:150,y:212,w:40,h:46}]});
const flask=(x,y,c,i=0)=>i%3===0?path(`M${x-4} ${y-26}h8v10l9 14q1 2-2 2h-22q-3 0-2-2l9-14Z`,'#eef6fa')+path(`M${x-8} ${y-9}h16l4 7q1 2-2 2h-20q-3 0-2-2Z`,c,'none'):i%3===1?rect(x-8,y-22,16,22,'#eef6fa',2)+rect(x-6.500,y-12,13,11,c,1,'none'):circ(x,y-10,10,'#eef6fa')+path(`M${x-9} ${y-9}q9 4 18 0-2 9-9 9t-9-9Z`,c,'none')+rect(x-3,y-27,6,9,'#eef6fa',1);
place('laboratory',{sky:'#eaf3f5',floor:'#d9e3e6',cf:blue,
  bg:t=>ground(280,198,215)+win(30,28,92,70,t)+rect(150,34,236,8,dgrey,2)+rect(150,74,236,8,dgrey,2)+rep(7,i=>flask(170+i*33,34,[mint,rose,blue,butter,lilac][i%5],i))+rep(7,i=>flask(170+i*33,74,[butter,blue,rose,lilac,mint][i%5],i+1))+
    rect(424,30,106,160,white,6)+rect(432,38,90,70,'#d5e8ee',4)+path('M432 74h90')+rep(4,i=>flask(444+i*22,73,[rose,mint,lilac,butter][i],1))+rep(4,i=>flask(444+i*22,107,[blue,butter,mint,rose][i],0))+path('M424 116h106M477 116v74m-8-44v12m16-12v12'),
  tb:()=>rect(160,156,250,42,'#b9d0da',5)+rect(150,146,270,11,white,3)+path('M242 157v41m84-41v41m-52-28h20m-104 0h20m148 0h20')+
    layer(388,146,1,path('M-16 0h30v-5h-30Z',slate)+W('M8-5q12-14 0-28',4.5,slate)+rect(-9,-15,18,4,dgrey,1)+rot(-24,0,-28,rect(-5,-44,10,26,ivory,3)+rect(-4,-20,8,7,slate,1)))+rect(158,134,40,5,wood,1)+path('M160 139v7m36-7v7','none')+[165,175,185].map((x,i)=>rect(x-3,124,7,20,[rose,mint,butter][i],3)).join(''),rest:146,
  zones:[{x0:206,x1:362,y:146,h:42}],
  spots:[P(238,180,.8,1,{z:0,g:'a'}),P(328,180,.8,-1,{z:0,g:'b'}),P(110,206,.82,1),SE(238,n(184-93*.78),.78,1,{z:0,c:'stool',g:'a'}),SE(328,n(184-93*.78),.78,-1,{z:0,c:'stool',g:'b'}),P(464,206,.82,-1)],
  wall:[{x:74,y:144,w:60,h:40}],
  floorS:[{x:520,y:208,w:44,h:60},{x:44,y:208,w:48,h:70}]});
place('hospital-ward',{sky:'#ebf4f6',floor:'#dbe6ea',cf:mint,
  bg:t=>ground(330,199,180)+win(196,28,92,70,t)+path('M20 22h150','none',dgrey)+path('M24 22c8 60 2 112 10 154q12 6 24 0t24 0 24 0 22 0c-6-40 0-94-10-154Z','#cfe8ea')+path('M46 28q-4 70 4 146M72 28q-2 70 0 146M98 28q2 70-2 146','none','#a3cbd0')+
    path('M526 196V44q0-6-8-6h-14','none')+W('M526 196V44q0-6-8-6h-14',3,dgrey)+rect(497,42,14,24,'#dcedf6',4)+path('M504 66q2 40-22 70','none','#8fb7cc')+path('M516 196h20')+rect(434,44,48,34,dark,4)+path('M440 62h8l4-10 6 18 4-8h14','none','#9fe3c4')+path('M458 78v18')+
    rect(302,96,10,96,dgrey,3)+rect(496,130,8,62,dgrey,3)+rect(306,150,196,24,white,8)+rect(306,170,196,11,grey,4)+ell(338,144,26,9,white)+path('M412 144q46-6 88 0v30h-88Z','#a9d6d2')+path('M316 181v12m172-12v12')+[316,488].map(x=>circ(x,196,4,slate)).join(''),
  tb:()=>rect(258,146,38,46,ivory,4)+path('M258 162h38m-23 8h8')+rect(254,140,46,7,'#a9d6d2',2),zones:[{x0:256,x1:298,y:140,h:36}],
  spots:[P(226,206,.8,1,{g:'v'}),SE(338,132,.72,1,{c:'bed',cf:'#a9d6d2',bl:158}),P(150,206,.8,1),SE(394,n(152-64*.76),.76,-1,{c:'none'}),SE(226,n(206-93*.78),.78,1,{c:'chair',g:'v'}),P(330,208,.8,-1)],
  wall:[{x:366,y:84,w:80,h:52}],
  floorS:[{x:70,y:210,w:60,h:74},{x:536,y:212,w:36,h:50}]});
place('hotel-lobby',{sky:'#f6efe4',floor:'#e8dac6',cf:'#c98f96',
  bg:t=>ground(280,200,215)+[24,392].map(x=>rect(x,8,26,178,'#efe4d0',2)+rect(x-6,4,38,10,'#dfcfb4',2)+rect(x-6,178,38,10,'#dfcfb4',2)+path(`M${x+8} 16v160m9-160v160`,'none','#d5c3a4')).join('')+
    win(70,26,110,92,t)+path('M70 26h110','none')+rect(214,34,126,72,'#e9cfa8',3)+[[222,42,'#d9b58d'],[262,42,'#e2c39b'],[302,42,'#d9b58d']].map(([x,y,c])=>rect(x,y,30,56,c,2)).join('')+
    (t?glow(280,40,90,50):'')+path('M280 0v14')+path('M244 14h72l-10 14h-52Z',butter)+[250,265,280,295,310].map(x=>circ(x,31,4,'#ffe7a8','#b99445')).join('')+
    ell(280,204,128,12,'#c98f96')+ell(280,204,112,8,'none','#efd6cf')+plantPot(48,196,1.4),
  tb:()=>rect(446,140,106,54,'#a87650',6)+rect(438,132,120,10,ivory,4)+path('M464 132q0-9 9-9t9 9Z',butter)+
    [[164,1],[318,-1]].map(([x,d])=>rect(d>0?x:x+36,116,42,66,'#8fa3c4',13)+rect(x,154,78,30,'#9db0ce',9)+rect(d>0?x-6:x+66,142,18,44,'#8fa3c4',8)+path(`M${x+8} 186v10m62-10v10`)).join('')+
    ell(280,172,32,6,wood)+path('M280 178v20m-14 4 14-6 14 6'),
  zones:[{x0:254,x1:306,y:171,h:36}],
  spots:[P(236,214,.82,1,{g:'a'}),P(322,214,.82,-1,{g:'b'}),F(496,170,.76,-1),Q(212,162,.78,1,{g:'a'}),Q(348,162,.78,-1,{g:'b'}),P(146,214,.82,1)],
  wall:[{x:496,y:98,w:90,h:60}],
  floorS:[{x:396,y:214,w:50,h:70},{x:92,y:218,w:44,h:64}]});
place('elevator-hall',{sky:'#f0eee9',floor:'#dcd6cc',fl:FL(182),
  bg:t=>rect(0,150,560,32,'#ddd4c5',0,'none')+path('M0 150H560','none','#c0b5a2')+[[148,0],[316,1]].map(([x,o])=>rect(x-8,34,112,148,'#c9bda8',3)+rect(x,42,96,140,o?'#8f98a5':'#cdd4dc',0)+
      (o?rect(x,42,96,140,'#f5ead4',0)+rect(x+14,54,68,70,'#e6d9bf',2,'none')+path(`M${x+10} 128h76`,'none',dgrey)+rect(x,42,16,140,'#cdd4dc',0)+rect(x+80,42,16,140,'#cdd4dc',0):path(`M${x+48} 42v140`)+glint(`M${x+12} 60l0 100`,.6,4)+glint(`M${x+60} 60l0 100`,.6,4))+
      rect(x+26,16,44,14,dark,3)+path(o?`M${x+42} 26l6-7 6 7Z`:`M${x+42} 20l6 7 6-7Z`,o?'#9fe3c4':orange,'none')).join('')+
    rect(270,92,20,36,dgrey,4)+circ(280,103,5,butter)+circ(280,117,5,white)+path('M277.500 104.500l2.500-3 2.500 3m-5 11 2.500 3 2.500-3')+plantPot(88,190,1.5)+plantPot(474,190,1.5)+fade(.3,path('M330 182h70l24 48h-110Z',white,'none'))+ground(280,208,140,6),
  spots:trio(210,.82),
  wall:[{x:60,y:104,w:76,h:60},{x:506,y:104,w:76,h:60}],
  floorS:[{x:404,y:212,w:52,h:76},{x:520,y:212,w:44,h:70}]});
const SX=i=>132+i*42,SYY=i=>200-i*15;
place('stairway',{sky:'#f1efe9',floor:'#ddd6c9',fl:FL(188),
  bg:t=>win(60,28,96,76,t)+skirting(188,'#d5cbb9')+
    path('M'+SX(0)+' 204'+rep(8,i=>`V${SYY(i+1)}H${SX(i+1)}`)+'H560V204Z','#d9cdb8')+rep(8,i=>rect(SX(i)-3,SYY(i+1)-3,45+(i===7?98:0),5,'#efe6d4',1))+path(rep(8,i=>`M${SX(i)} ${SYY(i+1)}V204`),'none','#1b223114')+
    path(rep(8,i=>`M${SX(i)+20} ${SYY(i+1)}v-46`)+`M${SX(8)+20} 80v-46m44 46v-46`,'none',dgrey)+W(`M${SX(0)+2} ${SYY(1)-39}L${SX(8)+10} 34H556`,5,wood)+ground(120,206,80,5),
  spots:[P(SX(3)+20,SYY(4),.8,1),P(SX(1)+16,SYY(2),.8,1),P(SX(5)+20,SYY(6)+0,.8,-1),P(86,206,.82,1)],
  wall:[{x:220,y:78,w:80,h:56}],
  floorS:[{x:40,y:210,w:44,h:60}]});
place('radio-studio',{sky:'#e9e6f0',floor:'#cfcbdc',cf:slate,
  bg:t=>ground(280,198,190)+rep(12,i=>rep(3,j=>i>=4&&i<=8&&j<3?'':rect(4+i*46.5,16+j*36,44,34,(i+j)%2?'#b9b2cb':'#cbc5d9',4,'#a199b7')))+rect(192,20,220,78,slate,5)+rect(199,27,206,64,'#d9e6ee',2)+rect(212,54,60,37,'#8d99ab',2,'none')+circ(300,58,9,'#f4c9ab','none')+path('M284 91q0-22 16-22t16 22Z',mint,'none')+W('M290 56q10-14 20 0',2.6,dark)+shade('M340 27h26l-40 64h-22Z',.35,'#fff')+
    (glow(486,34,34,26))+rect(456,24,60,20,'#e06a62',4)+circ(468,34,4,'#fff3c4','none')+path('M480 34h26','none',white),
  tb:()=>path('M140 156h280l10 14H130Z','#c99d74')+rect(130,168,300,9,'#a87650',3)+path('M152 177v26m256-26v26')+
    rect(240,140,80,17,dark,3)+rep(6,i=>path(`M${250+i*12} 143v11`,'none',dgrey)+rect(248+i*12,144+(i*5)%7,4,4,[mint,rose,butter][i%3],1,'none')),rest:158,
  mid:()=>[[226,142,-1],[334,142,1]].map(([x,y,d])=>W(`M${x-d*0} 156v-10l${d*10}-14`,2.6,slate)+rot(d*28,x+d*12,y-14,rect(x+d*12-6,y-26,12,20,dgrey,6)+path(`M${x+d*12-6} ${y-15}h12`))).join(''),
  zones:[{x0:148,x1:216,y:158,h:36},{x0:346,x1:412,y:158,h:36}],
  spots:[SE(190,112,.76,1,{z:0,c:'chair',g:'a'}),SE(370,112,.76,-1,{z:0,c:'chair',g:'b'}),SE(280,108,.74,1,{z:0,c:'chair',g:'m'}),P(194,192,.8,1,{z:0,g:'a'}),P(366,192,.8,-1,{z:0,g:'b'}),P(466,206,.82,-1),P(94,206,.82,1),P(280,196,.8,1,{z:0,g:'m'})],
  wall:[{x:90,y:110,w:70,h:60}],
  floorS:[{x:524,y:208,w:44,h:70},{x:38,y:208,w:44,h:70}]});
place('theatre-stage',{sky:'#f0dfc6',floor:'#b98a63',fl:FL(160),
  bg:t=>path('M96 14H464V160H96Z','#f3e3c6','none')+circ(352,56,18,'#fbe7b4')+path('M96 130q70-52 140-14 60-44 120-8 60-26 108 4v50H96Z','#bcd1ae')+path('M96 146q90-30 180-6t188-8v30H96Z','#a4c19a')+layer(168,118,.8,path('M-16 40V8h32v32Z',ivory)+path('M-22 10 0-12 22 10Z',red)+rect(-5,20,10,20,wood,1))+layer(404,100,.86,path('M-6 60V14H6v46Z',wood)+circ(0,-2,26,leaf))+
    planks(160,'#7d583c55')+fade(.32,path('M200 0 150 196q130 22 260 0L320 0Z','#fdf3d4','none'))+ell(280,186,132,15,'#f7e3b2','none')+
    (c=>c+layer(560,0,1,mirror(c)))(path('M0 0H124Q118 60 78 92 64 112 74 168H0Z','#b8474b')+path('M24 6V166M50 6Q50 66 44 166M78 6Q78 56 64 98','none','#8a2f37')+rect(0,96,80,9,butter,3))+
    rep(9,i=>path(`M${i*62.2} 0h62.200v16q-31 18-62.200 0Z`,'#c9565a'))+path('M0 6H560','none',butter),
  fg:()=>rect(0,204,560,30,'#4c3a40',0,'none')+path('M0 204H560','none')+heads([60,150,240,330,420,510],214,.5,['#6b5a6e','#5a6478','#75605c'],HAIR),
  spots:[P(236,194,.8,1),P(326,194,.8,-1),P(152,192,.8,1),...chairs(194,.78)].map((s,i)=>i<2?Object.assign(s,{g:'ab'[i]}):s),cf:tan,
  wall:[{x:280,y:90,w:110,h:60}],
  floorS:[{x:402,y:194,w:52,h:80},{x:92,y:194,w:44,h:70}]});

/* ================= FIELDS, WOODS ================= */
place('farm-field',{out:1,sky:'#e7f2f8',floor:'#d9c79c',fl:'M0 150Q140 142 280 148T560 144V230H0Z',
  bg:t=>sunny(t,300,34)+cloud(40,36,1,t)+cloud(400,30,.8,t)+land('M0 134Q110 84 230 118T440 104 560 122V156H0Z','#b5d0ac',t)+
    rect(424,86,92,64,tone('#c9665f',t),1)+path('M414 90l22-30h68l22 30Z',tone('#7b8794',t))+rect(452,108,36,42,tone(ivory,t),1)+path('M452 108l36 42m0-42-36 42')+rect(460,70,20,14,gOut(t),1)+
    pickets(4,196,156,26,'#e9dcc2',t,16)+treeArt(66,86,.95,t)+
    [0,1,2,3].map(r=>{const y=166+r*17,c=['#b9a06c','#b0965f','#a78c56','#9d824d'][r];return path(`M0 ${y}Q280 ${y-7} 560 ${y}V${y+6}Q280 ${y-1} 0 ${y+6}Z`,tone(c,t),'none')+rep(r<2?20:14,i=>{const x=(r<2?12:18)+i*(r<2?28.5:41),yy=n(y+1-3.5*(1-((x-280)/280)**2));return layer(x,yy,.62+r*.16,path('M0 0q-10-2-11-11 9 1 11 8 2-11 10-13 1 12-10 16Z',tone(r%2?leaf:'#8cc070',t)));});}).join(''),
  spots:trio(210,.84),
  wall:[{x:280,y:110,w:80,h:50}],
  floorS:[{x:402,y:212,w:56,h:66},{x:82,y:212,w:56,h:60}]});
place('rice-field',{out:1,sky:'#e6f1f6',floor:'#c4d69c',fl:'M0 140H560V230H0Z',
  bg:t=>sunny(t,96,34)+cloud(400,34,1,t)+land('M0 128 80 72l70 40 90-68 110 72 80-48 130 60v24H0Z','#a9c4b8',t)+land('M0 134Q140 112 280 126T560 120V146H0Z','#93b98c',t)+
    cottage(424,106,84,36,'thatch',t)+
    land('M0 150H560V166H0Z','#a9cfdc',t)+land('M0 176H560V196H0Z','#a9cfdc',t)+
    [[150,30,.5,0],[165,30,.56,9]].map(([y,c,s,o])=>rep(c,i=>tuft(6+o+i*19,y,s*1.100,'#7fb35c',t))).join('')+[[178,.8,0],[196,.95,12]].map(([y,s,o])=>rep(22,i=>tuft(8+o+i*26,y,s,'#6fa650',t))).join('')+
    path('M0 166Q280 170 560 166v8Q280 178 0 174Z',tone('#cdb98a',t),'none')+path('M0 198Q280 192 560 198V230H0Z',tone('#d8c596',t),'none')+rect(0,226,560,6,tone('#6fa650',t),0,'none')+rep(24,i=>tuft(12+i*24,230,1,'#6fa650',t)),
  spots:trio(214,.84),
  wall:[{x:280,y:110,w:80,h:50}],
  floorS:[{x:402,y:216,w:52,h:66},{x:82,y:216,w:56,h:80}]});
place('forest',{out:1,sky:'#e4f0e4',floor:'#c3d3a4',fl:'M0 166Q140 158 280 164T560 160V230H0Z',
  bg:t=>sunny(t,280,40)+land('M0 70Q40 40 80 64 120 30 170 60 220 26 270 58 330 24 380 58 430 30 480 60 520 36 560 62V170H0Z','#bcd8bb',t)+
    [[122,.8],[196,.62],[372,.66],[446,.8]].map(([x,s])=>layer(x,166,s,rect(-6,-90,12,90,tone('#a88a6c',t),2)+path('M-36-74c-16-6-12-30 6-30-2-26 24-32 34-16 14-12 34 0 28 16 18 4 16 28 0 30Z',tone('#94c79a',t)))).join('')+
    [[34,1.15,mint],[526,1.2,'#7fbf95']].map(([x,s,c])=>layer(x,196,s,path('M-13 0q6-10 5-40V-120H11v80q0 30 7 40Z',tone('#97755a',t))+path('M-2-30v-40m5 26v-34','none',tone('#6d5340',t))+path('M-62-104c-20-10-14-44 12-42-4-36 40-40 52-22 16-20 56-8 50 20 24 2 24 38 2 42-14 14-36 12-44 2-18 14-58 14-72 0Z',tone(c,t)))).join('')+
    (t===0?fade(.3,path('M230 0h36L200 170h-60ZM300 0h30l30 170h-50Z','#fffbe0','none')):'')+path('M232 230q20-36 38-66h24q4 34 34 66Z',tone('#e2d3ab',t),'none')+
    tufts([[90,186,1.2],[186,178],[356,180],[430,190,1.3],[480,206,1.2],[130,214,1.2]],'#7fb36c',t)+layer(452,206,1,path('M-6 0v-8h12v8Z',cream)+path('M-13-7q0-12 13-12t13 12Z',tone(red,t))+circ(-4,-12,2,white,'none')+circ(5,-11,1.8,white,'none')),
  spots:trio(208,.84),
  wall:[{x:280,y:80,w:80,h:50}],
  floorS:[{x:398,y:210,w:56,h:70},{x:88,y:212,w:52,h:60}]});
const snowy=(x,y,s,t)=>layer(x,y,s,rect(-4,-12,8,12,tone(wood,t),1)+path('M0-78-18-46h9L-26-12H26L9-46h9Z',tone('#7fae9c',t))+path('M0-78-11-58q5 5 8 0 4 6 9 0l5 1ZM-13-38-21-22q6 5 11 0 6 6 12 0 6 5 12-1l7 1-9-16Z',tone(white,t),'none'));
place('snow-field',{out:1,sky:'#e9eff6',floor:'#f3f6f9',fl:'M0 160Q140 146 280 158T560 150V230H0Z',
  bg:t=>sunny(t,92,34)+land('M0 140 70 74l60 46 76-70 100 84 80-52 80 48 94-42V166H0Z','#cfdbe8',t)+land('M70 74l26 20-12 2-10 8-12-6-10 6ZM206 50l34 28-14-2-10 10-14-8-16 6Z',white,t)+land('M0 156Q120 130 280 148T560 136V170H0Z','#e4ecf3',t)+
    rect(404,108,96,50,tone('#c79c78',t),1)+path('M404 124h96m-96 16h96','none',tone('#9b7152',t))+rect(440,122,24,36,tone('#8a6244',t),1)+rect(414,120,18,18,gOut(t),1)+rect(474,120,18,18,gOut(t),1)+rect(476,64,14,26,tone('#b98d7a',t),1)+path('M390 112q4-12 24-34 40-10 78 0 18 22 22 34-62 8-124 0Z',tone(white,t))+path('M483 58q-8-8 2-14t0-16','none','#ffffffcc')+
    snowy(40,176,1.2,t)+snowy(84,170,.85,t)+snowy(364,164,.8,t)+snowy(536,178,1.15,t)+
    path('M0 196q80-16 180-6M330 186q110-12 230 6','none',tone('#c9d7e4',t))+fade(.6,rep(6,i=>ell(250+i*17,226-i*10+(i%2)*4,5,2.2,tone('#c2d1e0',t),'none'))),
  spots:trio(208,.84),
  wall:[{x:280,y:84,w:80,h:50}],
  floorS:[{x:402,y:212,w:56,h:76},{x:90,y:212,w:52,h:70}]});
place('desert-road',{out:1,sky:'#e8eff5',floor:'#ecd3a0',fl:'M0 140Q140 128 280 138T560 132V230H0Z',
  bg:t=>sunny(t,440,36)+land('M0 138 60 96h70l20 26 40-10h60l30 28h90l50-34h70l70 34V146H0Z','#dcae8a',t)+land('M0 146Q120 118 260 144H0ZM300 146Q440 112 560 136V150Z','#e5c48e',t)+
    path('M268 140h24L430 230H130Z',tone('#a9adb3',t))+path('M280 146v6m0 8v10m0 12v14m0 14v18','none',white)+W('M280 160v10m0 12v14m0 14v18',3,white)+
    [[84,186,1],[478,182,1.15]].map(([x,y,s])=>layer(x,y,s,path('M-7 0v-68q0-7 7-7t7 7v24h6v-14q0-6 5-6t5 6v18q0 8-8 8H7V0ZM-7-20h-8q-9 0-9-9v-14q0-5 5-5t5 5v11h7Z',tone('#7fb58a',t))+path('M0-66V-6','none',tone('#4d8060',t)))).join('')+
    ell(40,206,14,6,tone('#cfa877',t))+ell(520,210,18,7,tone('#cfa877',t)),
  spots:trio(208,.84),
  wall:[{x:280,y:90,w:90,h:50}],
  floorS:[{x:400,y:212,w:60,h:90},{x:120,y:214,w:40,h:50}]});
const manyStars=rep(46,i=>{const a=Math.sin(i*127.1+3.3)*43758.5453,b=Math.sin(i*311.7+9.1)*24634.6345,x=(a-Math.floor(a))*560,y=(b-Math.floor(b))*132;return i%7?circ(x,y,.8+(i%3)*.5,'#fbe7a6','none'):star(x,y,.5,'#fbe7a6');});
place('starry-hill',{out:1,time:2,sky:'#dfe6f7',floor:'#a9c3a0',fl:'M0 190Q120 172 280 168T560 188V230H0Z',
  bg:t=>(t===2?fade(.16,path('M40 0Q220 40 330 90T520 170L560 150Q440 60 330 30T160 0Z','#cfd8ff','none'))+manyStars+moon(452,44,17)+path('M96 40l44 22','none','#fff3c4')+star(96,40,.7,'#fff3c4'):sunny(t,452,40)+cloud(120,40,1,t))+
    land('M0 176Q90 138 190 160T400 150 560 166V200H0Z','#9db6a6',t)+land('M0 190Q120 172 280 168T560 188V230H0Z','#8fb488',t)+
    layer(486,124,1.1,path('M-6 58Q0 30-3 4h9q-1 26 6 54Z',tone(wood,t))+path('M-40 8c-14-6-10-30 8-28 0-26 30-30 38-14 14-10 34 2 28 18 14 6 10 26-6 26-18 8-50 8-68-2Z',tone('#7fae86',t)))+
    rect(196,186,170,15,tone('#a07753',t),7)+ell(366,193.5,6,7.5,tone('#d9b58d',t))+ell(366,193.5,3,4,'none',tone(wood,t))+path('M216 191h40m30 5h44','none',tone('#75543b',t))+tufts([[120,200,1.2],[400,206,1.2],[60,206],[180,206]],'#7ba873',t),
  spots:[P(236,214,.84,1,{g:'a'}),P(326,214,.84,-1,{g:'b'}),P(146,212,.84,1),Q(236,188,.8,1,{g:'a'}),Q(322,188,.8,-1,{g:'b'})],
  wall:[{x:280,y:86,w:90,h:56}],
  floorS:[{x:410,y:214,w:56,h:66},{x:82,y:216,w:50,h:60}]});

/* ================= WATER ================= */
place('river-bank',{out:1,sky:'#e5f1fa',floor:'#cfe0b4',fl:'M0 172Q140 164 280 170T560 166V230H0Z',
  bg:t=>sunny(t,488,36)+cloud(80,38,1,t)+land('M0 116Q90 86 190 106T390 100 560 112V130H0Z','#a9cba6',t)+[[30,.42],[70,.5],[250,.42],[300,.5],[520,.46]].map(([x,s])=>treeArt(x,86,s,t)).join('')+
    land('M0 124H560V176H0Z',sea,t)+path('M0 124H560','none',tone('#79aecd',t))+path('M330 126q18-34 60-34t60 34h-14q-12-22-46-22t-46 22Z',tone('#d8cdbb',t))+path('M306 92h168v8H306Z',tone('#e6dccb',t))+path(rep(11,i=>`M${312+i*16} 92v-9`)+'M308 83h166','none',tone('#a89a84',t))+
    ripples([[40,140,28],[130,152,34],[230,138,26],[300,156,34],[480,146,28],[410,160,30],[190,164,26]],t)+
    rep(7,i=>path(`M${10+i*7} 180q-2-26 ${i%2?4:-4}-44`,'none',tone('#6c9a5c',t))+(i%2?ell(14+i*7,134,2.4,7,tone(brown,t)):''))+
    path('M0 214Q280 186 560 208V230H0Z',tone('#eee3c8',t),'none')+benchArt(206,186,150,tone(tan,t))+tufts([[150,190,1.1],[400,186],[470,196,1.2],[90,200,1.1]],leaf,t),
  spots:[P(236,212,.82,1,{g:'a'}),P(326,212,.82,-1,{g:'b'}),P(150,212,.82,1),Q(240,170,.78,1,{g:'a'}),Q(322,170,.78,-1,{g:'b'})],
  wall:[{x:280,y:80,w:80,h:50}],
  floorS:[{x:404,y:212,w:80,h:74},{x:84,y:214,w:52,h:70}]});
place('lake-boats',{out:1,sky:'#e4eff7',floor:'#a3cce0',fl:'M0 124H560V230H0Z',
  bg:t=>sunny(t,120,34)+cloud(330,36,1.1,t)+land('M0 116 90 54l70 44 70-54 100 62 90-46 140 62v6H0Z','#b4cbbd',t)+land('M0 126Q80 96 190 116T400 108 560 118V128H0Z','#93b98c',t)+[[30,.5],[54,.62],[500,.6],[528,.5],[470,.44]].map(([x,s])=>pine(x,126,s,t)).join('')+
    ripples([[30,140,30],[150,146,40],[270,138,30],[420,142,36],[60,160,30],[500,164,34],[30,196,40],[486,200,40]],t)+
    boat(96,166,.95,red,t)+boat(196,152,.7,butter,t)+boat(470,170,1,leaf,t)+boat(384,150,.66,blue,t)+
    path('M136 230l28-46h236l28 46Z',tone('#cfa67c',t))+path(rep(5,i=>`M${n(158-i*6)} ${194+i*9.500}H${n(406+i*6)}`)+'','none',tone('#8f6a49',t))+[[160,186],[404,186]].map(([x,y])=>rect(x-6,y-22,12,34,tone('#a07753',t),3)+ell(x,y-22,6,2.4,tone('#d9b58d',t))).join('')+path('M154 172Q140 178 134 158M410 172q12 6 24-10','none',tone(brown,t)),
  spots:[P(236,214,.82,1),P(326,214,.82,-1),P(184,212,.82,1,{g:'z'}),P(382,214,.82,-1)],
  wall:[{x:280,y:90,w:80,h:50}],
  floorS:[{x:374,y:214,w:46,h:60},{x:186,y:214,w:44,h:60}]});
place('harbor',{out:1,sky:'#e5f0f8',floor:'#d8d3c8',fl:FL(176),
  bg:t=>sunny(t,226,34)+cloud(300,40,1,t)+cloud(40,30,.8,t)+land('M0 124H560V178H0Z',sea,t)+path('M0 124H560','none',tone('#79aecd',t))+
    land('M430 126q20-22 60-20t70 10v20H424Z','#b9b3a5',t)+path('M484 108l5-66h22l5 66Z',tone(white,t))+path('M487 74h26l1.500 14h-29Z',tone(red,t),'none')+rect(484,36,32,7,tone(slate,t),2)+rect(490,22,20,15,t?'#fbe09a':tone(glass,t),2)+path('M487 22q13-14 26 0Z',tone(red,t))+(t===2?fade(.35,path('M490 26 250 6v40Z','#fdf1c8','none'))+glow(500,30,34,30):'')+
    [[108,176,1.1,red],[372,172,.95,'#7fa3d1']].map(([x,y,s,c])=>layer(x,y,s,path('M-70-26h124q12-2 20-8-6 34-20 38h-106q-14-6-18-30Z',tone(c,t))+path('M-64-14h122','none',white)+rect(-46,-54,38,28,tone(ivory,t),2)+rect(-40,-48,11,11,gOut(t),1)+rect(-24,-48,11,11,gOut(t),1)+rect(-50,-59,46,6,tone(slate,t),2)+path('M10-26V-88M10-84 44-34M10-84-8-58','none')+rect(20,-36,18,10,tone(tan,t),1))).join('')+
    ripples([[200,140,30],[270,152,30],[210,164,26],[440,150,26],[530,144,20]],t)+
    rect(0,174,560,8,tone('#b8b1a3',t),1)+path('M60 182v48m140-48v48m140-48v48m140-48v48','none','#1b223118')+[[64,190],[440,190]].map(([x,y])=>rect(x-8,y-22,16,22,tone(slate,t),3)+rect(x-12,y-26,24,7,tone(slate,t),3)).join('')+path('M64 176q-16 6-24-6M440 176q14 6 22-8','none',tone(brown,t)),
  spots:trio(210,.82),
  wall:[{x:270,y:110,w:70,h:46}],
  floorS:[{x:400,y:212,w:54,h:60},{x:96,y:212,w:50,h:60}]});
place('ship-deck',{out:1,sky:'#e2f0f9',floor:'#d9b48a',fl:FL(168),cf:blue,
  bg:t=>sunny(t,412,38)+cloud(230,40,1.1,t)+land('M0 108H560V170H0Z',sea,t)+path('M0 108H560','none',tone('#79aecd',t))+ripples([[170,124,30],[270,134,34],[380,122,30],[470,138,30],[220,150,30],[420,152,30]],t)+layer(330,108,.5,path('M-30 0h60l-8 10h-44Z',white)+path('M0-2v-40l22 36Z',white))+
    land('M0 168H560V230H0Z','#d9b48a',t)+path(rep(5,i=>`M0 ${178+i*11}H560`)+rep(8,i=>`M${40+i*70} 168v10m30 0v11m-50 0v11m30 0v11`),'none',tone('#a97f56',t))+
    rect(0,26,122,142,tone(white,t),4)+rect(0,60,122,8,tone(blue,t),0,'none')+circ(40,96,14,tone(slate,t))+circ(40,96,10,gOut(t))+circ(88,96,14,tone(slate,t))+circ(88,96,10,gOut(t))+rect(36,122,46,46,tone('#e6ddcb',t),2)+circ(74,146,2.4,ink)+rect(18,4,46,24,tone(red,t),2)+rect(18,10,46,6,white,0,'none')+
    path(rep(8,i=>`M${142+i*58} 118v50`)+'M122 134H560M122 150H560','none',tone(dgrey,t))+W('M122 118H560',5,tone(white,t))+path('M122 115.500H560M122 120.500H560','none',tone(dgrey,t))+
    circ(490,142,17,tone(orange,t))+circ(490,142,8.500,tone(sea,t))+path('M490 125v8m0 17v9m-17-17h8m18 0h8','none',white)+W('M490 125v8m0 17v9m-17-17h8m18 0h8',5,white),
  spots:[...trio(206,.82,1),...chairs(206,.8)],
  wall:[{x:280,y:92,w:80,h:50}],
  floorS:[{x:408,y:210,w:54,h:70},{x:84,y:212,w:50,h:60}]});
place('swimming-pool',{sky:'#e4f3f7',floor:'#a5d8e8',fl:FL(140),
  bg:t=>rep(5,i=>rect(14+i*110,22,92,72,gIn(t),3)+path(`M${60+i*110} 22v72`)).toString()+rect(0,104,560,36,'#dbe7e8',0,'none')+path('M0 122H560'+rep(20,i=>`M${i*29} 104v36`),'none','#ffffffb0')+rect(0,136,560,8,white,1)+
    [[156,1],[172,1.2]].map(([y])=>path(`M0 ${y}H560`,'none',white)+rep(28,i=>rect(i*20.5,y-2.500,12,5,i%2?rose:white,2))).join('')+ripples([[60,150,26],[190,164,30],[330,150,26],[450,164,30],[110,181,30],[500,181,30]],0)+
    path('M508 144V74m22 70V74m-22 18h22m-22 16h22m-22 16h22','none')+rect(498,66,42,8,ivory,2)+rect(526,38,7,30,ivory,2)+path('M34 140v26m18-26v26M34 142q0-14 9-14t9 14M34 152h18m-18 10h18','none')+W('M34 166v-26q0-10 9-10t9 10v26',3,dgrey)+
    rect(0,186,560,44,'#e6dfd0',0,'none')+rect(0,184,560,8,white,1)+path('M0 208H560'+rep(12,i=>`M${20+i*48} 192v16m24 0v22`),'none','#1b223114'),
  spots:[P(236,216,.84,1),P(326,216,.84,-1),P(150,216,.84,1),Q(518,70,.62,-1)],
  wall:[{x:280,y:92,w:120,h:60}],
  floorS:[{x:404,y:218,w:56,h:56},{x:84,y:218,w:52,h:56}]});
place('under-sea',{sky:'#7fbfd8',floor:'#ead9ae',fl:'M0 190Q80 176 170 188T340 184 560 178V230H0Z',
  bg:t=>fade(.22,path('M60 0h50L70 200H-10ZM190 0h60l10 200H140ZM340 0h46l90 200h-90Z',white,'none'))+land('M0 150Q50 116 96 140T200 192V200H0ZM356 196Q400 130 460 150T560 130V200Z','#5fa0bd',0)+
    [[66,190,'#5fae8a'],[86,194,'#7cc49a'],[470,188,'#5fae8a'],[494,192,'#7cc49a'],[512,186,'#5fae8a']].map(([x,y,c],i)=>path(`M${x} ${y}q-14-20 0-40t0-${36+i*4}q12 18 4 38t4 ${38+i*4}Z`,c)).join('')+
    layer(120,202,1,W('M0 0V-24M0-12q-14-2-14-20M0-14q14-2 14-22M-14-26q-8-2-8-12M14-30q8-2 8-12',7,'#e98b86')+'')+layer(430,204,1,path('M-26 0q-8-34 10-40 6-12 20-4 22 2 20 24 6 14-6 20Z',peach)+path('M-14-8q-2-16 8-22M4-6q0-18 8-24','none','#d48c62'))+
    [[196,70,1,orange,1],[352,108,1.2,butter,-1],[300,46,.7,rose,1],[470,72,.9,lilac,-1],[120,104,.8,blue,1]].map(([x,y,s,c,d])=>layer(x,y,s,(d<0?mirror:m=>m)(path('M-18 0-34-11v22Z',c)+path('M-22 0q18-20 42 0-24 20-42 0Z',c)+path('M-2-10q-4 10 0 20','none',white)+circ(11,-3,2,ink,'none')))).join('')+
    [[230,120,4],[238,104,3],[226,88,5],[396,60,4],[404,44,3],[150,60,3],[330,150,4]].map(([x,y,r])=>circ(x,y,r,'#ffffff66',white)).join('')+star(268,206,1.2,orange)+path('M330 210q-10-14 4-16 14-2 14 10l-6 6Z',pink)+path('M334 208l2-12m6 12 0-11','none','#c78fa2'),
  spots:[],wall:[{x:280,y:120,w:100,h:70},{x:410,y:130,w:70,h:50}],wall1:{x:280,y:130,w:130,h:90},
  floorS:[{x:240,y:206,w:70,h:60},{x:360,y:208,w:60,h:60}]});
place('bridge-view',{out:1,sky:'#e6eff8',floor:'#dcd8ce',fl:FL(178),
  bg:t=>sunny(t,70,34)+cloud(330,30,1,t)+[[0,92,40,'#dfe6f1'],[42,78,34,'#ebdfd2'],[78,98,46,'#e2e9df'],[236,96,36,'#dfe6f1'],[276,84,40,'#ebdfd2'],[320,100,40,'#e2dbee'],[470,90,38,'#ebdfd2'],[510,76,50,'#dfe6f1']].map(([x,y,w,c])=>bld(x,y,w,126-y,c,t,2,2)).join('')+
    land('M0 124H560V180H0Z',sea,t)+path('M0 124H560','none',tone('#79aecd',t))+ripples([[40,150,30],[230,156,34],[300,142,30],[470,154,34],[110,166,30]],t)+
    [150,404].map(x=>rect(x,22,14,122,tone('#c9665f',t),2)+rect(x+20,22,14,122,tone('#c9665f',t),2)+rect(x,40,34,7,tone('#c9665f',t),1)+rect(x,74,34,7,tone('#c9665f',t),1)+rect(x-6,140,46,9,tone('#a9a396',t),2)).join('')+
    W('M-10 100Q80 90 167 24 294 160 421 24 500 90 570 98',3,tone('#a8504b',t))+path(rep(24,i=>{const x=12+i*24,y=x<167?24+76*((167-x)/177)**.72*.98:x<421?92-68*((x-294)/127)**2:24+74*((x-421)/149)**.72;return Math.abs(y-108)>6&&y<108?`M${x} ${n(y)}V110`:'';}),'none',tone('#a8504b',t))+rect(0,108,560,9,tone('#c9665f',t),0)+
    rect(0,178,560,5,tone('#b8b1a3',t),0)+path(rep(24,i=>`M${10+i*24} 150v30`),'none',tone(slate,t))+rect(0,146,560,7,tone(slate,t),2)+path('M0 204H560','none','#1b223114'),
  spots:trio(210,.82),
  wall:[{x:292,y:70,w:80,h:44}],
  floorS:[{x:404,y:212,w:80,h:74},{x:84,y:212,w:52,h:70}]});

/* ================= SPORT, ON THE ROAD ================= */
place('stadium',{out:1,sky:'#e5f0f9',floor:'#a9d08f',fl:FL(146),
  bg:t=>sunny(t,280,24)+path('M0 58Q280 88 560 58V148H0Z',tone('#c5cedb',t))+[0,1,2,3].map(r=>path(`M0 ${76+r*17}Q280 ${100+r*13} 560 ${76+r*17}`,'none',tone(dgrey,t))+rep(28,i=>{const x=10+i*20+(r%2)*8,y=74+r*17+12*(1-((x-280)/280)**2)-(r*1.8);return circ(x,y-3,4.2,tone(['#f4c9ab','#c98f69','#7a5340','#fbe0cc'][(i*3+r)%4],t),'none')+path(`M${n(x-6)} ${n(y+8)}q0-8 6-8t6 8Z`,tone([red,blue,butter,white,mint,lilac][(i*5+r*2)%6],t),'none');})).join('')+
    [40,520].map(x=>path(`M${x} 60V20`)+W(`M${x} 66V22`,4,tone(slate,t))+(t?glow(x,16,54,34):'')+rect(x-22,6,44,20,tone(slate,t),2)+rep(4,i=>circ(x-15+i*10,16,3.6,t?'#ffe7a8':white,'none'))).join('')+
    rect(0,142,560,14,tone('#e9edf2',t),0)+rep(7,i=>rect(i*80+3,144,74,10,tone([blue,rose,butter,mint][i%4],t),1,'none'))+
    [0,2,4,6].map(i=>path(`M${i*80} 156h80l${i*13-40} 74h-120Z`,tone('#9ac580',t),'none')).join('')+path('M0 172H560','none',white)+path('M280 172q-90 6-90 58m180 0q0-52-90-58','none','#ffffffcc')+
    path('M446 182v-44h84v44M446 138l14 34m56 0 14-34M460 172h56','none',white)+W('M446 182v-44h84v44',3.4,tone(white,t))+path(rep(6,i=>`M${458+i*12} 140v38`)+'M448 150h80m-80 10h80m-80 10h80','none','#ffffffa0'),
  spots:trio(212,.84),
  wall:[{x:280,y:52,w:110,h:44}],
  floorS:[{x:400,y:214,w:46,h:50},{x:88,y:214,w:46,h:50}]});
place('parking-lot',{out:1,sky:'#e6eff7',floor:'#c3c8ce',fl:FL(150),
  bg:t=>sunny(t,508,30)+bld(0,40,96,112,'#e6e0d6',t,3,4)+bld(428,62,132,90,'#dfe6ef',t,4,3)+treeArt(146,92,.95,t)+treeArt(396,94,.9,t)+rect(180,64,190,88,tone('#efe5d6',t),2)+rect(192,96,166,42,gOut(t),2)+path('M247 96v42m56-42v42')+rect(174,58,202,10,tone(rose,t),2)+
    rect(0,146,560,8,tone(leaf,t),3)+path('M66 158 34 214M188 158l-20 56M306 158v56M424 158l20 56M536 158l24 40','none',white)+W('M66 158 34 214M188 158l-20 56M306 158v56M424 158l20 56',3,tone(white,t))+
    car(112,186,.66,'#e9a19c',t)+car(248,186,.66,'#f1ede4',t)+car(366,186,.66,'#8fb4dc',t)+car(488,186,.66,'#9ec7b8',t)+
    path('M30 186V64')+rect(12,40,36,36,tone(blue,t),5)+layer(30,66,.13,path('M-100-14v-20q0-10 12-12l26-5 26-26q5-5 13-5h38q8 0 13 6l22 25 26 3q14 2 14 15v19Z',white,'none')+circ(-62,-10,18,white,'none')+circ(56,-10,18,white,'none')),
  spots:trio(216,.84),
  wall:[{x:276,y:54,w:90,h:44}],
  floorS:[{x:402,y:218,w:54,h:66},{x:82,y:218,w:52,h:66}]});
place('highway-car-inside',{out:1,sky:'#e4f0f9',floor:'#b9bfc7',fl:FL(150),cf:slate,
  bg:t=>sunny(t,508,30)+cloud(20,40,1,t)+cloud(430,60,.8,t)+land('M0 130Q90 76 190 108T390 92 560 116V152H0Z','#a9cba6',t)+[[24,.5],[528,.56],[498,.42]].map(([x,s])=>treeArt(x,106,s,t)).join('')+path('M0 134H560M0 142H560'+rep(8,i=>`M${20+i*76} 132v20`),'none',tone(dgrey,t))+W('M0 138H560',5,tone('#dfe3e8',t))+path('M0 218h40m40 0h50m40 0h50m40 0h50m40 0h50m40 0h50m40 0h40','none',white)+W('M0 222h40m40 0h50m40 0h50m40 0h50m40 0h50m40 0h50m40 0h40',4,tone(white,t))+
    ground(280,212,240,9)+path('M120 122 168 46q8-14 24-14h152q16 0 26 14l56 76Z',tone('#eadfd0',t))+path('M134 122 176 54q6-10 16-10h150q10 0 18 10l48 68Z',tone(glass,t))+
    [[178,1],[296,1]].map(([x])=>rect(x-22,70,30,86,tone('#7f8fae',t),11)+rect(x-20,50,24,24,tone('#8fa0bf',t),8)).join(''),
  tb:t=>W('M268 36v88',7,tone('#eadfd0',t))+path('M265 38v86m7-86v86')+W('M390 126L376 103',4,dark)+rot(-24,374,102,`<ellipse cx="374" cy="102" rx="6" ry="19" fill="none" stroke="${dark}" stroke-width="3.6"/>`)+
    path('M60 196v-34q0-22 26-28l44-12h282l56 12q30 6 32 34v28Z',tone('#7fa3d1',t))+shade('M60 172h440v24H60Z',.1)+path('M150 124v66q0 6 6 6m114-74v74m134-72 6 40q0 26-12 32M286 140h20m-160 0h20')+rect(54,186,452,12,tone(slate,t),5)+rect(56,146,10,17,red,3)+(t?glow(500,156,34,22):'')+rect(488,146,14,15,'#fff3c4',5)+path('M392 124q14-12 20-2l-4 12h-12Z',tone('#7fa3d1',t))+
    [134,424].map(x=>path(`M${x-34} 196q0-34 34-34t34 34Z`,dark)+circ(x,194,25,dark)+circ(x,194,13,grey)+circ(x,194,4,dgrey)).join(''),rest:124,
  spots:[SE(322,84,.76,1,{z:0,c:'none'}),SE(204,84,.76,1,{z:0,c:'none'}),SE(248,82,.7,1,{z:0,c:'none'})],
  wall:[{x:470,y:100,w:70,h:50},{x:60,y:100,w:70,h:50}],
  floorS:[]});
place('bus-inside',{sky:'#eef2ee',floor:'#c6ccd2',fl:FL(188),
  bg:t=>rect(0,0,560,14,'#dfe4e4',0,'none')+path('M0 14H560')+[24,150,276,402].map(x=>rect(x,34,112,72,gIn(t),8)+[[8,34,20,38],[34,22,24,50],[64,40,18,32],[86,28,20,44]].map(([a,b,w,h],i)=>rect(x+a,34+b,w,h-1,t===2?['#5a688c','#667399'][i%2]:['#c9d8e4','#d8dfd3'][i%2],1,'none')+(t===2?rect(x+a+5,34+b+6,4,5,'#fbe09a',0,'none')+rect(x+a+11,34+b+14,4,5,'#fbe09a',0,'none'):'')).join('')+rect(x,34,112,72,'none',8)).join('')+
    rect(0,120,560,68,'#d8dfdc',0,'none')+path('M0 120H560','none','#b4bfbb')+W('M0 24H560',3.4,'#d9a64e')+rep(9,i=>path(`M${46+i*58} 25v14`)+path(`M${40+i*58} 39h12l3 12h-18Z`,'none',slate))+
    [[172],[262],[352]].map(([x])=>rect(x-38,94,24,82,'#6f93c4',9)+rect(x-36,82,20,16,'#87a7d2',6)+rect(x-34,156,62,16,'#87a7d2',7)+path(`M${x-26} 172v16m44-16v16`)+W(`M${x-34} 82v-6q0-6 6-6h8`,3,'#d9a64e')).join('')+
    W('M430 16V188M108 16V188',4,'#d9a64e')+rect(424,96,12,16,red,3)+rect(486,86,74,102,'#c3ccd6',4)+path('M486 104h74')+rect(502,56,3,30,dgrey,1),
  spots:[Q(178,160,.8,1),Q(268,160,.8,1),Q(358,160,.8,1),P(308,214,.82,-1),P(222,214,.82,1),P(452,208,.82,-1),P(118,208,.82,1)],
  wall:[{x:280,y:118,w:60,h:20}],
  floorS:[{x:404,y:210,w:44,h:56},{x:60,y:210,w:44,h:56}]});

/* ================= NO PLACE AT ALL ================= */
place('plain-night',{dark:1,time:2,sky:'#3d4a6b',floor:'#323d5a',bg:()=>'',cf:lilac,
  spots:[P(222,196,1.05,1,{g:'a'}),P(338,196,1.05,-1,{g:'b'}),P(454,196,1.05,-1,{g:'c'}),SE(222,n(196-93),1,1,{c:'chair',g:'a'}),SE(338,n(196-93),1,-1,{c:'chair',g:'b'})],wall:[],floorS:[]});
const soft=(id,sky,a,b,cf,o)=>place(id,Object.assign({sky,floor:sky,fl:null,cf,
  bg:()=>fade(.36,circ(96,70,86,a,'none')+circ(486,150,104,a,'none')+ell(300,10,130,54,b,'none')+circ(178,214,46,b,'none')+circ(420,44,22,a,'none'))+fade(.55,ell(280,214,250,34,b,'none')),
  spots:[P(226,206,1.25,1,{g:'a'}),P(338,206,1.25,-1,{g:'b'}),P(450,206,1.25,-1,{g:'c'}),SE(226,n(206-93*1.2),1.2,1,{c:'chair',g:'a'}),SE(338,n(206-93*1.2),1.2,-1,{c:'chair',g:'b'})],
  wall:[{x:92,y:140,w:110,h:90},{x:478,y:140,w:110,h:90}],
  floorS:[{x:524,y:208,w:60,h:110},{x:112,y:208,w:80,h:110}]},o));
soft('soft-warm','#fbe3cf','#fbd0b4','#fdf0dc',peach);
soft('soft-cool','#d9e8f3','#bfd8ea','#eef6f8',blue);
soft('soft-dark','#4b5270','#5d6488','#3f4560',lilac,{dark:1});
});
