(()=>{"use strict";
/* More original scenes in the same flat style as studio-scenes.js (fixed artist-authored markup only). */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,mint,rose,blue,butter,ivory,lilac,skin,hair,white,rect,circ,path,layer,ground,person,windowArt,plant,bag,box,star,frame,laptop,speech,clock,table,envelope,pot,pages}=S.kit;
const red='#e27c7c',tan='#e8c391',wood='#b98d67',slate='#56687a',glass='#e4f1fa',leaf='#6fbf95';
const n=v=>Math.round(v*10)/10;
const W=(d,w,c=ink)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const dash=(d,c=ink,w=2.3,a='6 6')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${a}"/>`;
const rot=(a,cx,cy,m)=>`<g transform="rotate(${a} ${cx} ${cy})">${m}</g>`;
/* an arm from a shoulder to a hand: outlined sleeve plus a round hand */
const arm=(x1,y1,x2,y2,c=mint,b=0)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,cx=n((x1+x2)/2-dy/l*b),cy=n((y1+y2)/2+dx/l*b),d=`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;return W(d,10)+W(d,5.4,c)+circ(x2,y2,4.3,skin);};
const hand=(x,y)=>circ(x,y,4.3,skin);
/* person seen from behind */
const back=(x,y,s,shirt=mint,legs=false)=>layer(x,y,s,(legs?path('M-22 64v23l-10 6h20l4-30m20 0 2 30h20l-10-6V64',ink):'')+
  path('M-33 71V50c0-21 12-30 34-30s34 9 34 30v21Z',shirt)+path('M-20 48v20m39-20v19')+path('M-8 18v8q8 8 16 0v-8',skin)+
  circ(-21,4,4.5,skin)+circ(21,4,4.5,skin)+circ(0,0,22,hair)+path('M-10-11q10-6 20 0','none','#8f7883'));
const lines=(x,y,ws,gap=9,c=ink)=>path(ws.map((w,i)=>`M${x} ${y+i*gap}h${w}`).join(''),'none',c);
const steam=(x,y,s=1)=>layer(x,y,s,path('M0 0q-5-5 0-10t0-10m11 20q-5-5 0-10t0-10'));
const cup=(x,y,s=1,fill=white,sleeve=tan)=>layer(x,y,s,path('M1 6h24l-3 26H4Z',fill)+path('M3 14h20l-1 9H4Z',sleeve)+rect(-1,1,28,7,ivory,3));
/* speech bubble with free content; tail at bottom left or right */
const bub=(x,y,w,h,fill=white,right=false)=>{const b=y+h;return path(right?
  `M${x+8} ${y}H${x+w-8}a8 8 0 0 1 8 8V${b-8}a8 8 0 0 1-8 8H${x+w-18}v12l-14-12H${x+8}a8 8 0 0 1-8-8V${y+8}a8 8 0 0 1 8-8Z`:
  `M${x+8} ${y}H${x+w-8}a8 8 0 0 1 8 8V${b-8}a8 8 0 0 1-8 8H${x+32}l-14 12v-12H${x+8}a8 8 0 0 1-8-8V${y+8}a8 8 0 0 1 8-8Z`,fill);};
const qmark=(x,y,s=1,c=ink)=>layer(x,y,s,W('M-8-7q0-10 9-10t9 9q0 7-9 10v6',4.6,c)+circ(1,13,2.6,c,'none'));
const pin=(x,y,c=rose)=>circ(x,y,3.6,c);
const tri=(x,y,s=1)=>layer(x,y,s,path('M0-14 15 12H-15Z',butter)+W('M0-5v8',3)+circ(0,8,1.6,ink,'none'));
const cross=(x,y,s=1,c=mint)=>layer(x,y,s,path('M-6-18h12v12h12v12H6v12H-6V6h-12V-6h12Z',c));
const bottle=(x,y,h=22,c=mint)=>rect(x,y+6,12,h-6,c,3)+rect(x+3,y,6,7,white,2);
const tree=(x,y,s=1)=>layer(x,y,s,path('M-6 60V18l-10-12m16 22 12-10M6 60V10',tan)+path('M-6 60V8h12v52Z',tan)+
  path('M-38 10c-14-4-12-26 4-26-4-20 20-26 30-14 8-14 34-8 32 10 18 2 18 28 0 30-6 12-26 12-32 4-12 8-34 6-34-4Z',mint));
const sun=(x,y,r=17)=>path(Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return `M${n(x+c*(r+6))} ${n(y+s*(r+6))}L${n(x+c*(r+13))} ${n(y+s*(r+13))}`;}).join(''),'none','#e6b75a')+circ(x,y,r,butter);
const tie=(x,y,s=1,c=rose)=>layer(x,y,s,path('M-5 0h10l-2 6 4 17-7 7-7-7 4-17Z',c));
const book=(x,y,w,h,c)=>rect(x,y,w,h,c,3)+path(`M${x+3} ${y+h/2}h${w-6}`);
const balloon=(x,y,c)=>path(`M${x} ${y+30}q-6 20 4 40`)+path(`M${x} ${y-28}c-17 0-24 14-24 24 0 16 14 30 24 30s24-14 24-30c0-10-7-24-24-24Z`,c)+path(`M${x-4} ${y+31}h8l-4-5Z`,c)+path(`M${x-11} ${y-12}q3-7 9-8`,'none',white);
const wglass=(x,y,c=rose)=>path(`M${x-8} ${y-10}h16q0 15-8 16-8-1-8-16Z`,c)+path(`M${x} ${y+6}v11m-6 0h12`);
const camera=(x,y,s=1,c=slate)=>layer(x,y,s,rect(0,5,40,27,c,6)+rect(7,0,12,7,c,2)+circ(20,19,9,white)+circ(20,19,4,blue)+circ(33,11,2,butter,'none'));
const tag=(x,y,s=1,c=white,a=0)=>layer(x,y,s,rot(a,0,0,path('M0 0h38l10 13-10 13H0Z',c)+circ(38,13,3,white)+path('M8 9h4m6 0h4M8 18h20')));
const phoneArt=(x,y,s=1,c=lilac)=>layer(x,y,s,rect(0,0,28,48,c,6)+rect(4,7,20,32,white,3)+path('M11 3h6m-4 40h2'));
const clipboard=(x,y,s=1,c=butter)=>layer(x,y,s,rect(0,4,40,52,c,5)+rect(5,10,30,40,white,2)+rect(12,0,16,9,slate,3)+path('M10 20h20m-20 9h20m-20 9h13'));
const chair=(x,y,c=lilac)=>rect(x-30,y,60,62,c,14);
const tick=(x,y,s=1,c=ink)=>layer(x,y,s,path('M0 0l5 5 9-11','none',c));
const plusPerspective=0;

S.add('cafe',()=>frame('#fdf0e3','#f2dfcc',ground(288,197,198)+
  rect(104,28,124,76,slate,8)+path('M118 44h52m-52 15h74m-74 15h60m-60 15h44','none',ivory)+circ(208,44,4,butter,'none')+circ(208,59,4,rose,'none')+circ(208,74,4,mint,'none')+
  person(318,86,.7,mint,true)+path('M305 108h26l-2 18h-22Z',white)+
  rect(214,128,254,62,butter,8)+rect(206,121,270,10,ivory,4)+path('M236 142h60m40 0h60M236 168h210','none','#d9a95a')+
  rect(374,82,88,40,glass,6)+path('M374 103h88')+path('M383 102q8-14 18 0Zm24 0q8-14 18 0Zm-24 19q4-11 12-11t12 11Zm24 0q8-12 18 0Zm8-19q5-12 14 0Z',tan)+
  person(156,122,.76,rose)+arm(176,154,232,112,rose,-6)+arm(302,115,260,110,mint,4)+
  cup(234,88,1,white)+steam(242,82,.9)+star(272,64,.9)));

S.add('classroom',()=>frame('#eef6ec','#dbe8d3',ground(286,197,205)+
  rect(170,24,214,98,white,8)+rect(166,120,222,7,ivory,3)+
  W('M194 50q9-12 18 0t18 0t18 0',3.4,'#7f9fd6')+W('M194 78q9-10 18 0t18 0',3.4,red)+W('M266 76h56m-56 16h78',3.4,'#7fb7a5')+circ(342,50,13,butter)+
  person(428,108,.74,lilac,true)+arm(409,139,378,88,lilac,-3)+
  person(206,134,.58,butter)+person(318,136,.58,rose)+arm(333,160,346,116,rose,3)+path('M354 106q6 4 6 11m4-15q8 6 8 16','none','#9b8fc6')+
  table(166,160,82,ivory)+table(278,162,82,ivory)+rect(184,152,28,9,blue,2)+rect(300,154,26,9,mint,2)));

S.add('street',()=>frame('#e7f1fb','#dfe6d6',
  rect(26,74,62,92,'#dbe6f3',4)+[88,112,136].map(y=>rect(38,y,14,14,white,2)+rect(62,y,14,14,white,2)).join('')+
  rect(474,58,64,108,'#efe2ef',4)+[72,98,124].map(y=>rect(486,y,14,14,white,2)+rect(512,y,14,14,white,2)).join('')+
  path('M248 230 279 170h22l31 60Z','#cfd5de','none')+path('M0 206Q280 198 560 204V230H0Z','#cfd5de','none')+
  dash('M14 218H546',white,3,'16 12')+dash('M290 176v22',white,3,'7 7')+
  ground(290,192,48,6)+path('M290 186V40')+path('M282 190h16')+
  path('M296 46h60l12 11-12 11h-60Z',mint)+path('M284 76h-60l-12 11 12 11h60Z',butter)+path('M296 106h50l11 10-11 10h-50Z',rose)+
  path('M310 57h30m-112 30h40m70 29h22','none',white)+circ(290,40,4,ink)+
  ground(170,197,50,7)+person(172,122,.76,rose)+arm(150,156,148,166,rose,-3)+arm(194,156,198,166,rose,3)+
  path('M140 150l18 6 16-6 18 6v28l-18-6-16 6-18-6Z',ivory)+path('M158 156v28m16-34v28')+dash('M146 172q10-10 22-6t18-8',red,2.2,'4 3')+
  bub(108,28,58,50,white,true)+qmark(137,52,1)+
  ground(412,197,50,7)+person(412,122,.76,blue,true)+arm(391,156,352,120,blue,-4)));

S.add('taxi',()=>frame('#fff6df','#e6e3d6',path('M0 190h560','none','#c9c3b4')+ground(244,192,175)+
  path('M76 168v-30q0-12 13-14l48-8 34-36q6-6 15-6h102q9 0 15 7l30 34 24 3q14 2 14 16v34Z',butter)+
  path('M146 114 176 82h46v32Z',glass)+path('M234 82h48q5 0 8 5l24 27h-80Z',glass)+
  path('M228 82v86m-6-42h-12m56 0h-12')+
  [0,1,2,3,4,5,6,7,8,9].map(i=>rect(96+i*24,140,12,9,i%2?butter:ink,0,'none')).join('')+path('M88 140h290m-290 9h290')+
  rect(200,54,58,18,ivory,5)+[0,1,2,3,4].map(i=>rect(204+i*10,63,5,5,ink,0,'none')).join('')+path('M216 72v-1m26 1v-1')+
  circ(84,130,5,white)+rect(384,126,9,13,rose,3)+
  circ(136,170,19,ink)+circ(136,170,8,white)+circ(320,170,19,ink)+circ(320,170,8,white)+
  bag(394,150,.8,rose)+person(452,124,.72,lilac,true)+arm(434,154,412,160,lilac,-3)+arm(470,154,474,170,lilac,3)));

S.add('bus',()=>frame('#e5f3f0','#d5e5de',ground(300,194,215)+
  path('M144 190V44')+circ(144,40,17,blue)+layer(133,32,.9,rect(0,0,24,15,white,3)+circ(5,16,2.6,ink)+circ(19,16,2.6,ink))+rect(134,78,20,30,white,3)+path('M139 86h10m-10 7h10m-10 7h7')+
  person(96,124,.72,rose)+bag(64,154,.74,butter)+
  rect(196,58,296,114,mint,18)+rect(196,138,296,10,ivory,0)+
  rect(206,70,34,56,glass,8)+rect(208,62,48,8,butter,3)+
  rect(250,70,32,94,glass,4)+path('M266 70v94')+[296,342,388,434].map(x=>rect(x,70,40,40,white,6)).join('')+
  circ(202,152,5,butter)+circ(268,174,18,ink)+circ(268,174,7,white)+circ(438,174,18,ink)+circ(438,174,7,white)));

S.add('convenience',()=>frame('#eef0fb','#dfe2f0',ground(284,197,200)+
  rect(92,28,190,96,ivory,6)+path('M92 60h190M92 92h190')+
  [100,122,142,164,186,210,232,256].map((x,i)=>rect(x,40+(i%2)*3,16,20-(i%2)*3,[rose,mint,butter,blue][i%4],3)).join('')+
  [104,126,150,170,196,220,246].map((x,i)=>bottle(x,70,22,[blue,butter,mint,rose,lilac][i%5])).join('')+
  person(192,88,.68,blue)+path('M177 72q0-17 15-17t15 17Z',mint)+path('M206 70h12')+
  rect(120,124,240,64,lilac,8)+rect(112,117,256,10,ivory,4)+
  rect(256,98,62,20,blue,4)+path('M262 108h12m6 0h12m6 0h12')+path('M274 98v-6',)+rect(262,74,38,20,slate,4)+path('M270 84h22','none',mint)+
  rect(212,100,12,18,mint,3)+path('M228 117l3-16h22l3 16Z',butter)+
  person(418,122,.74,rose,true)+arm(398,154,380,166,rose,-2)+path('M358 160h44l-6 24h-32Z',butter)+path('M366 160q14-16 28 0')+path('M366 168h28m-26 8h24')));

S.add('market',()=>frame('#fdf3df','#ebdfc6',ground(286,198,205)+
  path('M142 62V190M420 62V190')+person(278,92,.64,blue)+arm(296,119,326,96,blue,-4)+tag(322,72,.8,white,-10)+
  [rose,ivory,rose,ivory,rose,ivory,rose].map((c,i)=>path(`M${126+i*42} 36h42v24q-21 14-42 0Z`,c)).join('')+
  rect(140,128,282,12,butter,4)+rect(148,140,266,48,ivory,6)+path('M160 154h240M160 170h240','none','#e3d3b7')+
  rect(156,108,76,22,tan,4)+rect(240,108,76,22,tan,4)+rect(324,108,82,22,tan,4)+
  [168,184,200,216].map(x=>circ(x,104,8,rose)).join('')+[252,266,280,294,308].map(x=>path(`M${x-8} 104q8-14 16 0q-8 8-16 0Z`,butter)).join('')+
  [338,358,378,396].map(x=>circ(x,102,9,leaf))+[338,358,378,396].map(x=>path(`M${x-4} 100q4-6 8 0`,'none',ink)).join('')+
  path('M168 96v-3m16 3v-3m16 3v-3m16 3v-3')+
  person(474,124,.72,lilac,true)+arm(456,154,430,136,lilac,-4)+path('M424 128q5-6 11-2')+
  layer(456,96,1,circ(0,0,9,butter)+circ(0,0,4.5,butter))));

S.add('lostfound',()=>frame('#f0eefa','#e1ddef',ground(290,197,195)+
  rect(298,26,160,92,ivory,6)+path('M298 72h160')+box(312,30,.75,butter)+
  layer(380,30,1,path('M8 4v34q0 6-6 6t-6-4','none')+path('M8 6l-9 30h18Z',blue))+path('M418 56h28v16h-28Z',rose)+path('M410 100q8-16 32-4 8 4 4 14h-36Z',mint)+
  rect(210,30,58,50,white,8)+qmark(239,55,1.1,'#7563ac')+
  person(372,98,.7,mint,true)+
  rect(276,128,184,60,lilac,8)+rect(268,121,200,10,ivory,4)+rect(296,108,40,14,white,3)+
  person(160,122,.76,rose)+arm(181,154,220,142,rose,-3)+
  bub(72,24,104,66,white,true)+layer(100,36,1,path('M10 12V6a9 9 0 0 1 18 0v6')+path('M0 12h38l-4 30H4Z',butter)+path('M6 22h26'))+
  layer(150,34,.9,path('M2 2 24 22M6 34l8-8',)+circ(13,12,7,'none'))));

S.add('party',()=>frame('#fdeef3','#f0dae2',
  path('M60 30Q280 76 500 30')+Array.from({length:9},(_,i)=>{const t=(i+.5)/9,x=60+440*t,y=30+46*2*t*(1-t)*.98;return path(`M${n(x-11)} ${n(y-1)}h22l-11 18Z`,[rose,butter,mint,blue,lilac][i%5]);}).join('')+
  balloon(92,94,rose)+balloon(128,82,blue)+balloon(470,92,butter)+
  ground(282,197,200)+
  table(196,150,172,ivory)+
  rect(236,110,92,40,rose,8)+path('M236 124q8 8 15 0t15 0 15 0 15 0 15 0 16 0V118h-91Z',ivory)+
  path('M262 110V94m20 16V94m20 16V94','none',ink)+[262,282,302].map(x=>path(`M${x} 90q-5-6 0-12 5 6 0 12Z`,butter)).join('')+
  person(150,122,.72,mint)+arm(171,153,206,106,mint,4)+wglass(208,96,butter)+
  person(414,122,.72,lilac,true)+arm(393,153,358,106,lilac,-4)+wglass(356,96,rose)+
  star(282,52,1.1)+star(232,72,.6)+star(334,70,.6)));

S.add('trip',()=>frame('#e6f2fb','#d8e6ee',ground(285,197,200)+
  person(178,96,.66,rose)+person(388,96,.66,mint,true)+
  table(132,150,302,butter)+
  path('M196 150 220 110h128l26 40Z',ivory)+path('M238 110l-6 40m50-40v40m44-40 6 40')+
  path('M226 136q10-14 26-10t10 14Z',leaf+'99','none')+path('M300 118q16-4 30 4t-6 14q-16 0-24-18Z',blue,'none')+
  dash('M214 142q22-22 52-14t44-6 28-10',red,2.6,'5 4')+path('M338 108c-6 0-9 4-9 8 0 6 9 12 9 12s9-6 9-12c0-4-3-8-9-8Z',red)+circ(338,116,2.5,white,'none')+
  arm(196,124,230,138,rose,4)+arm(370,124,334,134,mint,-4)+
  camera(392,126,.6,lilac)+
  layer(446,96,1,rect(0,22,46,76,blue,8)+path('M14 22V8h18v14')+path('M10 36v48m13-48v48m13-48v48')+circ(10,100,4,ink)+circ(36,100,4,ink))));

S.add('calendar',()=>frame('#f6f1e6','#e8dfcd',ground(290,197,196)+
  rect(136,26,180,136,white,8)+path('M136 52V34a8 8 0 0 1 8-8h164a8 8 0 0 1 8 8v18Z',rose)+path('M172 20v14m108-14v14')+
  Array.from({length:21},(_,i)=>{const c=i%7,r=Math.floor(i/7);return rect(148+c*23,64+r*30,17,20,[ivory,ivory,'#e9f3fb'][r]==='x'?ivory:ivory,3);}).join('')+
  circ(156,74,3,mint,'none')+circ(225,104,3,blue,'none')+circ(271,134,3,mint,'none')+circ(179,134,3,butter,'none')+
  `<ellipse cx="248" cy="104" rx="17" ry="15" fill="none" stroke="${red}" stroke-width="3.2"/>`+
  person(410,122,.74,blue,true)+arm(390,154,368,142,blue,-3)+phoneArt(342,118,.85,mint)+
  bub(356,40,76,46,butter,false)+lines(370,54,[44,28],12)+clock(462,52)));

S.add('handshake',()=>frame('#ecf2f8','#dee5ee',ground(282,198,190)+
  windowArt(66,34,110,96,glass)+windowArt(388,34,110,96,glass)+plant(470,140,.8)+rect(256,40,52,30,ivory,6)+path('M266 52h32m-24 8h16')+
  person(226,110,.8,blue)+tie(226,128,1,rose)+person(338,110,.8,lilac,true)+tie(338,128,1,mint)+
  arm(246,146,278,166,blue,5)+arm(318,146,286,166,lilac,-5)+circ(282,166,6,skin)+path('M277 163h9')+
  arm(358,146,380,124,lilac,-6)+rect(370,96,40,25,white,3)+path('M377 105h18m-18 8h12')+star(420,94,.7)));

S.add('presentation',()=>frame('#eef1fb','#dfe3f1',ground(296,198,200)+
  rect(226,22,214,116,white,8)+path('M250 116h168M250 116V40')+
  rect(264,92,24,24,mint,3)+rect(302,76,24,40,butter,3)+rect(340,62,24,54,rose,3)+rect(378,46,24,70,blue,3)+path('M268 86l40-18 38-12 40-16','none','#7563ac')+
  person(160,114,.74,rose)+arm(180,145,206,118,rose,-4)+W('M206 118 244 74',3)+
  chair(306,166,lilac)+back(306,152,.62,butter)+chair(412,168,lilac)+back(412,154,.62,mint)+
  rect(270,196,72,12,lilac,6)+rect(376,198,72,12,lilac,6)));

S.add('newspaper',()=>frame('#eef5e6','#dbe6d1',ground(290,198,186)+
  tree(470,110,.9)+path('M96 190V70')+path('M86 70h20l-4-14h-12Z',butter)+
  rect(170,108,240,10,tan,4)+rect(170,126,240,10,tan,4)+
  person(276,96,.74,blue)+
  rect(158,154,264,12,tan,4)+path('M174 166v26m232-26v26')+
  rect(218,102,116,84,white,3)+path('M276 102v84')+rect(226,112,40,30,mint,3)+lines(226,152,[40,40,30],9)+lines(284,112,[42,42,30,42,42,26,42],9)+
  hand(218,140)+hand(334,140)+
  cup(372,128,.9,white,rose)+steam(380,120,.8)));

S.add('writing',()=>frame('#fbf1e5','#efdfcd',ground(282,200,205)+
  path('M120 100h320l28 50H92Z','#f6dfb3')+rect(88,148,384,13,butter,5)+path('M110 161v40m340-40v40')+
  path('M148 146h28l-4-8h-20Z',slate)+path('M162 138l-16-42 30-24')+path('M164 58l30 6-8 34-26-6Z',mint)+path('M188 96l32 50h-74Z',butter+'55','none')+
  path('M200 144 222 104h134l-10 40Z',white)+path('M236 104v-6m22 6v-6m22 6v-6m22 6v-6m22 6v-6')+
  path('M218 120h110m-114 10h86m-90 10h56','none','#8a9bb4')+
  rot(36,320,118,rect(316,70,10,52,rose,3)+path('M316 122l5 10 5-10Z',ivory))+
  layer(400,118,1,path('M-12 4q-4-14 8-16 6-8 14-2 10 0 8 10 6 10-4 14-6 8-14 2-12 2-12-8Z',ivory)+path('M-4-4l6 6-4 6m8-10 4-4'))+
  layer(478,190,.7,path('M-12 4q-4-14 8-16 6-8 14-2 10 0 8 10 6 10-4 14-6 8-14 2-12 2-12-8Z',ivory)+path('M-4-4l6 6-4 6m8-10 4-4'))+
  path('M376 96l3-22h22l3 22Z',blue)+path('M384 74l-4-16m10 16v-20m8 20 4-14')));

S.add('notice',()=>frame('#f5f0fa','#e6ddef',ground(260,198,190)+
  rect(178,24,240,138,wood,8)+rect(188,34,220,118,'#efd7ad',4,'none')+
  rot(-4,222,76,rect(198,44,48,62,white,3)+lines(206,60,[32,32,24,32],9))+pin(222,46)+
  rot(3,284,66,rect(258,42,56,46,mint,3)+lines(266,56,[40,28],10))+pin(286,44,butter)+
  rot(-3,358,84,rect(328,44,62,78,white,3)+lines(338,100,[42,30],10))+tri(359,70,1.1)+pin(359,46,blue)+
  rot(4,286,124,rect(260,100,56,44,blue,3)+lines(268,114,[40,28],10))+pin(288,102,rose)+
  rot(-6,224,130,rect(202,116,44,30,rose,3)+lines(210,128,[28],8))+
  back(150,124,.78,lilac,true)));

S.add('pharmacy',()=>frame('#eaf6ef','#d7e9df',ground(290,197,192)+
  path('M96 34h30')+rect(100,40,52,52,white,12)+cross(126,66,1.1,leaf)+
  rect(296,26,164,94,ivory,6)+path('M296 58h164M296 90h164')+
  [306,326,346,366,388,408,430].map((x,i)=>bottle(x,34,22,[mint,rose,butter,blue][i%4])).join('')+
  [306,328,350,372,394,416,436].map((x,i)=>bottle(x,66,22,[lilac,mint,blue,rose][i%4])).join('')+
  person(352,96,.7,white,true)+path('M346 117l6 9 6-9')+
  rect(236,130,200,58,mint,8)+rect(228,123,216,10,ivory,4)+cross(336,158,.7,white)+
  person(156,122,.76,butter)+arm(177,154,228,118,butter,-4)+arm(333,124,262,112,white,4)+
  path('M228 96h34l3 30h-40Z',white)+path('M230 96l4-6h22l4 6')+cross(245,112,.4,leaf)));

S.add('library',()=>{
  const shelf=(x)=>rect(x,24,128,146,'#efd9b6',6)+path(`M${x} 72h128M${x} 120h128`)+
    [0,1,2].map(r=>[0,1,2,3,4,5,6].map(i=>{const w=[12,14,10,16,12,13,11][(i+r)%7],h=[38,34,40,30,36,38,32][(i*2+r)%7],xx=x+8+i*16.5;return rect(xx,24+r*48+(46-h),w,h,[rose,blue,butter,mint,lilac,ivory][(i+r*2)%6],2);}).join('')).join('');
  return frame('#f3efe6','#e5dccd',shelf(66)+shelf(366)+ground(282,197,180)+
    person(280,102,.72,lilac)+table(152,150,258,butter)+
    book(170,134,62,8,rose)+book(176,126,52,8,blue)+book(172,118,58,8,mint)+
    pages(248,122,.4,butter)+arm(258,135,270,142,lilac,3)+arm(302,135,290,142,lilac,-3)+
    path('M360 150v-30')+path('M346 120h28l-6-14h-16Z',leaf)+path('M352 150h16'));});

S.add('park',()=>frame('#e5f3fb','#cfe6c4',
  sun(470,48,18)+path('M0 200Q220 170 300 180T560 176V188Q420 192 330 196T0 222Z','#eef3df','none')+
  tree(132,118,1.15)+ground(150,192,80,6)+
  rect(166,150,86,8,tan,3)+rect(166,136,86,8,tan,3)+path('M176 158v22m66-22v22')+
  ground(380,197,80,7)+person(352,120,.74,rose)+arm(372,152,388,166,rose,4)+
  path('M388 166q24 6 40 4','none')+
  layer(446,168,1,path('M-26 2q0-12 16-12h18q10 0 10 12v8q0 4-4 4h-36q-4 0-4-4Z',tan)+path('M-22 14v12m8-12v12m16-12v12m8-12v12')+
  path('M-26 0q-10-6-8-16')+circ(-24,-10,0.01,'none')+circ(14,-14,12,tan)+path('M6-24q-6 4-4 14l6-4Z',wood)+circ(18,-16,1.4,ink,'none')+circ(25,-11,2,ink,'none')+path('M-17-2h4','none',red))+
  plant(84,150,.7)+star(260,70,.7)));

S.add('weekend',()=>frame('#fdf0e9','#efdfd7',ground(300,197,200)+
  rect(96,34,112,86,glass,6)+sun(176,62,12)+path('M152 34v86M96 77h112')+
  rect(228,110,204,70,lilac,19)+
  person(328,98,.72,mint)+
  rect(212,148,236,36,lilac,12)+rect(240,126,42,26,ivory,8)+rect(382,126,38,26,rose,8)+
  rot(-32,328,140,path('M296 140c0-12 12-16 18-10 4-10 22-10 24 2 2 12-10 16-12 14 6 8 0 22-14 20-14 2-20-14-16-26Z',butter)+circ(318,142,5,ink)+rect(336,136,54,7,tan,2)+rect(388,133,12,13,wood,3))+
  hand(314,154)+hand(348,118)+
  layer(422,50,1,path('M6 22V0l16-4v20')+circ(2,22,5,rose)+circ(18,18,5,rose))+layer(456,82,.8,path('M6 22V0l10 6')+circ(2,22,5,blue))+
  plant(468,142,.82)));

S.add('kitchen',()=>frame('#ecf6f5','#d9e7e5',ground(284,198,196)+
  path('M302 24h64v14h18l14 28H270l14-28h18Z',ivory)+
  rect(96,40,78,40,white,6)+path('M135 40v40')+
  person(232,86,.66,rose)+path('M214 70q-4-22 18-22t18 22Z',white)+path('M212 70h40')+path('M220 102h24v20h-24Z',white)+
  rect(130,128,320,60,white,8)+rect(124,120,332,10,ivory,4)+
  rect(300,140,84,40,'#e9f3fb',5)+path('M318 148h48')+circ(312,132,0.01)+
  path('M140 140v42m70-42v42m100 0','none','#c9d3dc')+path('M172 158h8m54 0h8')+
  pot(312,84,1)+path('M302 120h74','none',slate)+
  rect(158,112,88,9,tan,3)+arm(214,114,206,112,rose)+
  path('M168 106q14-8 30 2l-30 4Z',rose)+path('M168 106l-6-6m6 6-8 0',leaf)+circ(226,104,7,red)+path('M224 97l3 2','none',leaf)+
  path('M244 104l18-4 4 6-20 4Z',ivory)+arm(250,114,246,106,rose,-2)+
  circ(396,136,4,slate,'none')+circ(408,136,4,slate,'none')+star(440,90,.7)));

S.add('documents',()=>frame('#f1f0fb','#e2e0f1',ground(284,198,200)+
  table(96,156,372,butter)+
  rect(110,90,84,64,white,3)+rect(116,84,84,64,ivory,3)+rect(122,78,84,64,white,3)+lines(132,92,[60,60,44,60],10)+
  rect(216,30,124,124,white,5)+rect(228,42,34,10,mint,2)+lines(228,66,[96,80,96,64,96,84],13)+
  `<ellipse cx="270" cy="105" rx="52" ry="11" fill="none" stroke="${red}" stroke-width="3.2"/>`+
  circ(300,96,24,glass+'cc')+W('M317 113l22 22',9,ink)+W('M317 113l22 22',4.5,butter)+path('M290 86q6-5 13-3','none',white)+
  circ(320,140,9,'none',red)+
  layer(356,104,1,rect(0,36,34,12,rose,3)+path('M6 36l4-14h14l4 14Z',slate)+circ(17,12,10,slate))+
  person(448,124,.7,blue,true)+arm(429,153,396,142,blue,-3)));

S.add('negotiation',()=>frame('#f2eef8','#e3ddef',ground(282,198,205)+
  circ(280,60,34,white)+path('M280 38v40m-12 0h24M256 46h48')+path('M256 46l-10 20h20Zm48 0-10 20h20Z','none')+
  path('M246 66q10 8 20 0Z',butter)+path('M294 66q10 8 20 0Z',butter)+circ(280,38,3,ink)+
  person(150,108,.74,blue)+tie(150,126,.9,butter)+person(410,108,.74,rose,true)+
  table(132,150,296,ivory)+
  rect(204,118,58,32,white,3)+lines(212,128,[40,32],9)+
  rect(314,112,40,38,butter,5)+rect(320,118,28,10,glass,2)+[0,1,2].map(i=>path(`M${323+i*9} 136h3m-3 8h3`)).join('')+
  arm(171,140,212,144,blue,3)+arm(389,140,348,144,rose,-3)));

S.add('interview',()=>frame('#eaf1f7','#dbe5ee',ground(282,198,205)+
  windowArt(226,30,108,76,glass)+plant(470,146,.76)+
  chair(166,104,lilac)+person(166,112,.72,rose)+rect(130,160,72,12,lilac,6)+path('M140 172v24m52-24v24')+
  rect(152,134,30,24,ivory,3)+path('M158 142h18')+
  chair(396,104,mint)+person(396,112,.72,blue,true)+rect(360,160,72,12,mint,6)+path('M370 172v24m52-24v24')+tie(396,130,.9,butter)+
  arm(378,144,368,150,blue,-2)+clipboard(338,124,.8,butter)+
  table(246,158,70,ivory)+path('M270 128h14l-2 30h-10Z',glass)));

S.add('kana',()=>{
  const cell=(x,y)=>rect(x,y,62,62,white,2,'#c9b9a9')+dash(`M${x+31} ${y+4}v54M${x+4} ${y+31}h54`,'#e0c9c0',1.4,'4 4');
  return frame('#fbf3e7','#efe2cf',ground(286,198,200)+
    rect(168,22,216,152,ivory,6)+cell(178,32)+cell(245,32)+cell(312,32)+cell(178,102)+cell(245,102)+cell(312,102)+
    path('M190 50q10 4 18 0t14 6q4 8-6 12-12 4-18 14 8 6 22 2','none',ink).replace('stroke="#38475a"','stroke="#38475a" stroke-width="6"')+path('M194 44l6 6-4 2Z',ink)+
    W('M258 46q18-6 34 6M262 66q14 8 30-4M262 86l28-6',6)+
    path('M330 52c6-6 16-2 14 6-2 8 6 12 10 6',)+W('M330 52c6-6 16-2 14 6-2 8 6 12 10 6',6)+circ(340,82,4,ink,'none')+circ(356,76,3,ink,'none')+
    W('M192 128q14-10 26 2',5,'#8a9bb4')+circ(204,148,3,'#8a9bb4','none')+
    rot(-12,110,110,rect(82,82,56,70,rose,6)+W('M96 106q12-10 26 4',5)+circ(110,132,3,ink,'none'))+
    rot(8,124,140,rect(100,110,52,64,butter,6)+W('M114 132q10 8 22-6',5)+circ(126,154,3,ink,'none'))+
    layer(410,148,1,rect(0,10,72,30,slate,10)+`<ellipse cx="22" cy="22" rx="14" ry="6" fill="#2f3b4b" stroke="${ink}"/>`)+
    rot(-38,440,90,rect(436,40,9,84,tan,3)+path('M436 124h9l-2 16-2.5 6-2.5-6Z',ink)));});

S.add('numbers',()=>frame('#edf4fb','#dbe6ef',ground(286,198,208)+
  circ(140,96,46,white)+circ(140,96,40,ivory,'none')+
  path(Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a),r1=i%3?34:30;return `M${n(140+c*r1)} ${n(96+s*r1)}L${n(140+c*38)} ${n(96+s*38)}`;}).join(''))+
  W('M140 96V68',3.2)+W('M140 96l18 10',3.2)+circ(140,96,3.5,rose)+
  path('M226 44q10-18 18 0')+tag(212,52,1.1,butter,20)+tag(250,104,1,mint,-14)+
  layer(318,120,1,[0,1,2,3].map(i=>`<ellipse cx="22" cy="${50-i*9}" rx="22" ry="7" fill="${butter}" stroke="${ink}"/>`).join('')+path('M0 50v-27m44 27v-27'))+
  circ(386,158,16,butter)+circ(386,158,10,'none')+
  rect(408,46,90,104,white,6)+path('M408 70V52a6 6 0 0 1 6-6h78a6 6 0 0 1 6 6v18Z',blue)+path('M430 40v12m46-12v12')+
  Array.from({length:12},(_,i)=>circ(424+(i%4)*19,86+Math.floor(i/4)*20,3.4,i===6?rose:'#c3cede','none')).join('')));

S.add('compare',()=>frame('#f1f5ea','#e0e8d4',ground(272,198,175)+
  path('M244 190h56l-8-16h-40Z',lilac)+path('M272 174V70')+circ(272,66,6,butter)+
  path('M178 80 366 68')+path('M180 80l-22 52m22-52 22 52M364 68l-22 52m22-52 22 52')+
  path('M152 132h56q-4 14-28 14t-28-14Z',butter)+path('M336 120h56q-4 14-28 14t-28-14Z',butter)+
  phoneArt(166,88,.9,mint)+phoneArt(352,80,.82,rose)+
  person(470,120,.72,lilac,true)+arm(451,152,462,134,lilac,6)+
  circ(448,82,4,white)+circ(438,72,6,white)+
  path('M380 26h86q12 0 12 12v12q0 12-12 12h-86q-12 0-12-12V38q0-12 12-12Z',white)+
  rect(384,34,22,22,mint,5)+rect(440,34,22,22,rose,5)+path('M426 28l-8 14h8l-6 14 10-16h-8l6-12Z',butter)));

S.add('sightseeing',()=>frame('#e8f2fb','#dfe8d5',
  path('M300 160q60-90 150-60t110 60Z','#dceadd','none')+ground(392,196,110,7)+
  layer(392,0,1,path('M-92 34q92 18 184 0l-4 16q-88 12-176 0Z',red)+rect(-80,62,160,12,red,3)+
  rect(-62,48,124,14,red,0,'none')+path('M-62 50v12m124-12v12')+rect(-10,50,20,12,red,2)+
  rect(-62,74,14,118,red,3)+rect(48,74,14,118,red,3)+rect(-66,182,22,12,ink,3)+rect(44,182,22,12,ink,3))+
  ground(150,197,46,7)+person(150,122,.74,blue)+arm(130,155,150,130,blue,-6)+arm(170,155,176,132,blue,6)+camera(146,104,.9,slate)+path('M196 98l8-6m-6 16 10 0','none','#e6b75a')+
  ground(250,197,40,7)+person(250,126,.68,butter)+arm(268,154,276,118,butter,4)+path('M276 118V60')+path('M276 60l32 10-32 12Z',mint)+star(300,92,.6)));

S.add('hospital',()=>frame('#ecf5f8','#dae7ec',ground(286,198,205)+
  rect(298,24,116,48,slate,8)+rect(310,36,40,24,'#4b5b6c',3,'none')+path('M318 42h24m-24 12h16','none',mint)+rect(360,36,42,24,butter,3,'none')+path('M370 48h22','none',ink)+
  rect(424,30,44,44,white,10)+cross(446,52,.85,red)+
  rect(92,62,56,128,blue,10)+rect(102,74,36,28,white,4)+path('M110 84h20m-20 8h12')+rect(104,114,32,8,slate,3)+rect(110,118,20,22,white,2)+path('M114 126h12m-12 6h8')+circ(120,154,5,butter)+
  person(214,122,.74,rose)+arm(234,154,246,140,rose,-3)+rect(242,124,16,20,white,2)+path('M246 132h8')+
  person(380,98,.7,white,true)+path('M374 119l6 9 6-9')+
  rect(298,130,170,58,mint,8)+rect(290,123,186,10,ivory,4)+rect(318,108,36,15,white,3)+path('M324 116h20')));

S.add('conversation',()=>frame('#f1f6ea','#e0e9d6',ground(282,198,190)+
  windowArt(242,40,78,62,glass)+plant(468,146,.74)+plant(98,146,.7)+
  person(196,122,.8,mint)+person(368,122,.8,butter,true)+arm(218,156,238,164,mint,4)+arm(346,156,330,150,butter,-4)+
  bub(118,26,80,62,white,true)+qmark(158,55,1.25,'#7563ac')+
  bub(362,30,112,58,blue,false)+lines(378,48,[80,56],14,ink)));

S.add('listening',()=>frame('#f2eefb','#e3dcf1',ground(276,198,200)+
  rect(196,22,188,40,slate,8)+path('M214 42'+[4,10,16,8,14,6,18,10,4,12,16,6,10,14,8,4].map((h,i)=>`M${216+i*10} ${42-h/2}v${h}`).join(''),'none',mint)+
  person(178,118,.82,lilac)+layer(178,118,.82,path('M-24 6V-4a24 24 0 0 1 48 0v10')+rect(-31,-2,11,22,rose,5)+rect(20,-2,11,22,rose,5))+
  path('M300 110q-10 16 0 32M286 102q-16 24 0 48M272 94q-22 32 0 64','none','#9b8fc6')+
  rect(324,82,76,108,ivory,12)+circ(362,148,22,blue)+circ(362,148,8,slate)+circ(362,104,9,butter)+circ(362,104,3,ink,'none')+
  path('M410 110q8 16 0 32m14-40q14 24 0 48','none','#9b8fc6')+plant(462,148,.72)));

S.add('teamwork',()=>frame('#eef4f9','#dde6ef',ground(282,198,215)+
  rect(176,18,210,96,white,8)+path('M246 26v80m70-80v80')+
  rect(186,28,50,8,mint,3)+rect(256,28,50,8,butter,3)+rect(326,28,50,8,rose,3)+
  [[190,44,butter],[212,60,rose],[190,78,blue],[260,44,mint],[282,64,butter],[330,44,lilac],[352,62,mint],[330,82,butter]].map(([x,y,c])=>rect(x,y,22,18,c,2)).join('')+
  tick(334,88,1)+tick(356,68,1)+
  person(150,112,.64,rose)+person(282,128,.58,blue)+person(412,112,.64,mint,true)+
  arm(395,138,382,92,mint,-4)+
  table(118,154,328,butter)+
  clipboard(184,118,.7,lilac)+layer(210,126,.6,'')+tick(192,134,.7,'#3e8f74')+tick(192,140,.7,'#3e8f74')+
  rect(300,140,40,12,white,3)+rect(250,142,22,10,rose,2)+rect(358,140,26,12,butter,2)));
})();
