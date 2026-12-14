(()=>{"use strict";
/* Hero banners and language-card pictures: original fixed artwork in the studio-scenes.js style. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,mint,rose,blue,butter,ivory,lilac,skin,white,rect,circ,path,layer,person,star}=S.kit;
const verm="#e0573f",red="#d8463e",slate="#3f4b66",stone="#dccdb0",sand="#e6c890",glass="#cfe3f4",yellow="#f6c445",jade="#4fa08e",pink="#f7b6c6",pink2="#fbd5de",bark="#6e5260",wallC="#ddcaa1";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const card=(sky,floor,draw)=>svg(320,180,`<rect width="320" height="180" fill="${sky}"/>`+G(`<path d="M0 146Q84 132 168 142T320 136V180H0Z" fill="${floor}"/>`+draw));
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const petals=(a,op=1)=>a.map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3" transform="rotate(${r} ${x} ${y})" fill="${pink}" opacity="${op}"/>`).join("");
/* Curved East-Asian roof: eave bottom at yb, upturned tips, top edge yb-h. */
const roof=(cx,yb,w,h,fill,tiles)=>{const L=cx-w/2,R=cx+w/2;let o=path(`M${L} ${yb-h*.34}Q${L+w*.08} ${yb} ${L+w*.2} ${yb}H${R-w*.2}Q${R-w*.08} ${yb} ${R} ${yb-h*.34}Q${R-w*.14} ${yb-h*.46} ${R-w*.25} ${yb-h}H${L+w*.25}Q${L+w*.14} ${yb-h*.46} ${L} ${yb-h*.34}Z`,fill);
  if(tiles){let d="";for(let x=L+w*.23;x<R-w*.22;x+=tiles)d+=`M${x.toFixed(1)} ${yb-2}V${yb-h+3}`;o+=line(d,white,1.3,.22);}return o;};
const ridge=(cx,y,w)=>line(`M${cx-w/2-4} ${y+4}Q${cx-w/2} ${y-1} ${cx-w/2+8} ${y-1}H${cx+w/2-8}Q${cx+w/2} ${y-1} ${cx+w/2+4} ${y+4}`,ink,5);

/* ---------- Japan ---------- */
const fuji=()=>path("M-290 0C-190-15-120-65-55-155Q-42-177-26-181H26Q42-177 55-155C120-65 190-15 290 0Z","#7a86c4")+
  flat("M26-181Q42-177 55-155C120-65 190-15 290 0H60Q40-90 26-181Z","#5f6aab",.75)+
  path("M-77-125-55-155Q-42-177-26-181H26Q42-177 55-155L77-125 62-130 50-113 36-128 22-109 8-127-8-111-22-129-36-115-50-131-64-119Z",ivory)+
  line("M-14-100-30-40M18-96 30-30M-60-40-80-12",ink,1.6,.35);
const torii=()=>path("M-44 0-40-150H-28L-26 0Z",verm)+path("M26 0 28-150H40L44 0Z",verm)+rect(-47,-14,24,14,ink,2)+rect(23,-14,24,14,ink,2)+
  rect(-62,-126,124,11,verm,2)+rect(-5,-150,10,24,verm,1)+path("M-68-150Q0-143 68-150V-160Q0-153-68-160Z",verm)+
  path("M-86-180Q-40-165 0-165T86-180L80-167Q40-156 0-156T-80-167Z",ink);
const jpPagoda=()=>{let o=rect(-36,-14,72,14,stone,3),yb=-14;
  for(let i=0;i<5;i++){const w=44-i*5,bh=i?15:21;o+=rect(-w/2,yb-bh,w,bh,verm,2)+path(`M${-w/4} ${yb-bh+4}v${bh-8}M${w/4} ${yb-bh+4}v${bh-8}`);yb-=bh;o+=roof(0,yb+3,96-i*11,13,slate);yb-=10;}
  return o+path(`M0 ${yb}V${yb-44}`)+path([8,15,22,29,36].map(d=>`M-5 ${yb-d}h10`).join(""))+circ(0,yb-48,4,butter);};
const shinkansen=len=>{let o=path(`M0-2C4-18 36-34 110-38H${len}V0H6Q0 0 0-2Z`,white)+flat(`M14-11H${len}V-5H9Z`,"#3d6fc0")+path("M50-22Q68-31 100-33V-24Z","#33415e");
  for(let x=126;x<len-8;x+=17)o+=rect(x,-29,9,9,"#33415e",2,"none");return o+path([270,450].map(x=>`M${x}-37V-1`).join(""));};
const puff=(a,fill)=>a.map(([x,y,r])=>circ(x,y,r,fill)).join("")+a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r-1.5}" fill="${fill}"/>`).join("");
const blossoms=a=>puff(a,pink)+puff(a.map(([x,y,r])=>[x-r*.2,y-r*.22,r*.62]),pink2).replace(/ stroke="#38475a"/g,' stroke="none"')+
  a.map(([x,y,r],i)=>`<circle cx="${(x+r*.35*((i%3)-1)).toFixed(1)}" cy="${(y+r*.3).toFixed(1)}" r="${(r*.1+1).toFixed(1)}" fill="${rose}"/><circle cx="${(x-r*.4).toFixed(1)}" cy="${(y-r*.35).toFixed(1)}" r="${(r*.08+1).toFixed(1)}" fill="${white}"/>`).join("");

S.add("hero-ja",()=>hero([[0,"#1d2f57"],[.48,"#3a5690"],[.72,"#8d7aa8"],[.88,"#eaa79c"]],
  dots([[80,66],[205,128],[330,58],[455,104],[540,168],[655,62],[900,70],[1150,214],[1105,40],[260,200,1.2]])+star(150,104,1.2)+star(420,66,.8)+star(980,92,.9)+star(610,150,.6)+
  glow(930,118,28,butter)+cloud(140,180,1.2,white,.08)+cloud(560,96,.85,white,.12)+cloud(880,206,.7,white,.14)+
  layer(765,307,1,fuji())+
  flat("M0 300Q140 266 300 282T620 280Q760 270 900 292T1200 280V400H0Z","#3a4c82")+
  path("M0 318Q60 300 120 312T240 306T360 314T480 304T600 312T720 302T840 310T960 300T1080 308T1200 300V400H0Z","#2b4560")+
  layer(598,314,1,jpPagoda())+
  rect(640,300,580,9,"#c9c4da",2)+[680,750,820,890,960,1030,1100,1170].map(x=>rect(x,309,10,24,"#a7a3c0",1)).join("")+
  layer(672,300,1,shinkansen(580))+
  path("M0 338Q220 320 470 332T900 326T1200 318V400H0Z","#1f3a46")+
  path("M840 336q8-14 18 0m120-6q8-14 18 0m-608 10q8-12 16 0","none","#5f8b7d")+
  layer(1055,340,1,torii())+
  line("M1218 400Q1180 300 1170 220T1110 110",ink,19)+line("M1218 400Q1180 300 1170 220T1110 110",bark,13)+
  line("M1170 220Q1120 170 1050 150M1150 150Q1190 110 1230 100",ink,11)+line("M1170 220Q1120 170 1050 150M1150 150Q1190 110 1230 100",bark,6)+
  blossoms([[1196,60,30],[1160,40,22],[1150,82,24],[1112,62,20],[1080,86,18],[1046,104,17],[1020,128,14],[1070,124,16],[1112,104,18],[1188,110,24],[1214,144,22],[1176,150,18],[1132,140,16],[1222,190,20],[1060,152,13],[1206,26,20]])+
  petals([[960,180,20],[900,240,-30],[1000,230,40],[860,140,10],[930,120,-20],[720,210,30],[480,250,-10],[300,160,25]],.85)));

S.add("card-ja",()=>card("#fde7e2","#e7d5e3",glow(236,50,17,"#f6b99a")+star(48,36,1)+star(292,96,.6)+
  cloud(30,64,.42,white,.8)+layer(150,146,.44,fuji())+layer(258,152,.5,torii())+
  line("M-6 20Q30 30 58 22",ink,7)+line("M-6 20Q30 30 58 22",bark,3.5)+blossoms([[6,12,11],[24,26,10],[40,14,9],[58,24,8],[18,0,9]])+petals([[90,40,20],[200,104,-30],[120,96,40]])));

/* ---------- Korea ---------- */
const gate=()=>{let o="";
  for(const m of[-1,1])o+=rect(m>0?120:-215,-44,95,44,"#e8dcc2",2)+line(`M${m*120} -22H${m*215}M${m*150}-44V-22M${m*185}-22V0`,ink,1.4,.3)+roof(m*167,-41,112,14,slate);
  o+=rect(-120,-66,240,66,stone,4)+line("M-120-44H120M-120-22H120M-90-66V-44M-30-66V-44M30-66V-44M90-66V-44M-60-44V-22M60-44V-22M-100-22V0M100-22V0",ink,1.4,.3);
  o+=[[0,18,48],[-72,13,38],[72,13,38]].map(([x,hw,h])=>path(`M${x-hw} 0V${-h+hw}A${hw} ${hw} 0 0 1 ${x+hw} ${-h+hw}V0Z`,"#2a3346")).join("");
  o+=rect(-100,-90,200,25,"#b9473e",2)+path("M-80-88v22M-40-88v22M0-88v22M40-88v22M80-88v22")+
    roof(0,-96,304,36,slate,10)+ridge(0,-132,150)+rect(-108,-97,216,8,jade,2)+dots5(-96,-93,216)+
    rect(-62,-152,124,20,"#b9473e",2)+path("M-40-150v17M0-150v17M40-150v17")+
    roof(0,-158,212,40,slate,10)+ridge(0,-198,104)+rect(-74,-159,148,7,jade,2)+dots5(-64,-155.5,148);
  return o;};
const dots5=(x,y,w)=>{let o="";for(let i=0;i<w-30;i+=14)o+=`<circle cx="${x+i}" cy="${y}" r="1.8" fill="${butter}"/>`;return o;};
const seoulTower=()=>rect(-18,-14,36,14,ivory,3)+path("M-7-14-4-112H4L7-14Z",ivory)+rect(-24,-124,48,11,blue,5)+rect(-19,-139,38,15,lilac,6)+
  rect(-12,-146,24,7,ivory,3)+path("M0-146V-192")+rect(-3,-182,6,22,ivory,2)+circ(0,-195,3.5,rose);
const hanok=(cx,yb,w)=>rect(cx-w*.36,yb-34,w*.72,34,ivory,2)+path(`M${cx-w*.36} ${yb-17}H${cx+w*.36}M${cx-w*.12} ${yb-34}V${yb}M${cx+w*.12} ${yb-34}V${yb}`,"none","#8a5a44")+roof(cx,yb-31,w,30,slate,9)+ridge(cx,yb-61,w*.5);
const pine=()=>line("M0 0Q-6-30 6-56T-4-104",ink,11)+line("M0 0Q-6-30 6-56T-4-104",bark,6)+
  [[-4,-108,34,12],[18,-78,30,10],[-22,-64,26,10]].map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2f6352" stroke="${ink}"/>`).join("");

S.add("hero-ko",()=>hero([[0,"#132c45"],[.46,"#235a6d"],[.72,"#5a8f86"],[.88,"#e7ad7d"]],
  dots([[70,58],[190,120],[320,70],[470,110],[560,54],[640,150],[860,46],[1120,70],[1180,150],[250,196,1.2]])+star(130,96,1.1)+star(400,150,.7)+star(1010,130,.9)+
  glow(930,104,24,"#fff1c8")+cloud(110,170,1.2,white,.08)+cloud(520,82,.8,white,.1)+
  flat("M420 300 510 254 570 266 640 186 682 200 726 150 768 174 800 162 852 206 900 178 944 198 990 166 1050 214 1110 198 1200 236V400H420Z","#3a6872")+
  flat("M726 150 742 196 712 236 682 200ZM900 178 912 214 880 240 852 206ZM990 166 1002 202 968 226 944 198Z","#4f8186")+
  flat("M0 298Q160 268 330 288T620 292V400H0Z","#24505d")+
  path("M890 340Q970 252 1062 240Q1140 238 1210 270V400H890Z","#2d5b53")+
  [[930,300,18],[962,276,16],[1000,258,15],[1150,262,16],[1188,282,17],[1112,250,13]].map(([x,y,r])=>circ(x,y,r,"#3c7562")).join("")+
  layer(1064,242,.8,seoulTower())+
  path("M0 324Q300 312 600 320T1200 318V400H0Z","#22454a")+
  layer(738,320,1,gate())+
  path("M640 320H836L856 348H620Z","#9d9585")+
  hanok(870,384,140)+hanok(1010,372,180)+hanok(1160,366,200)));

S.add("card-ko",()=>card("#e1f1ec","#d0e6da",glow(46,40,13,"#f9e4b0")+star(286,30,.9)+star(110,26,.6)+
  path("M196 190Q234 104 268 100Q298 100 330 120V190Z",mint)+layer(268,102,.4,seoulTower())+layer(140,148,.5,gate())));

/* ---------- English-speaking world ---------- */
const clockTower=()=>{let o=rect(-27,-170,54,170,sand,2)+line("M-14-160V-12M0-160V-12M14-160V-12",ink,1.4,.3)+path("M-27-62H27M-27-112H27");
  o+=rect(-33,-226,66,58,sand,3)+circ(0,-197,22,ivory)+circ(0,-197,17,"none");
  for(let i=0;i<12;i++){const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);o+=line(`M${(c*14).toFixed(1)} ${(-197+s*14).toFixed(1)}L${(c*17).toFixed(1)} ${(-197+s*17).toFixed(1)}`,ink,1.4);}
  o+=path("M0-197V-210M0-197 9-192")+circ(0,-197,2,ink,"none");
  o+=rect(-29,-250,58,24,sand,2)+[-16,0,16].map(x=>path(`M${x-5}-230V-240Q${x}-247 ${x+5}-240V-230Z`,"#3a3f63")).join("");
  o+=path("M-33-250 0-306 33-250Z","#56608e")+path("M-35-250V-262L-30-272-25-262V-250M25-250V-262L30-272 35-262V-250",sand)+path("M0-306V-318")+circ(0,-321,3,butter);
  return o;};
const bus=()=>{let o=rect(0,-98,200,86,red,12)+flat("M2-63H198V-57H2Z",ivory);
  o+=[12,54,96,138].map(x=>rect(x,-88,36,22,glass,4)).join("")+rect(180,-88,15,22,glass,4);
  o+=[12,54,96].map(x=>rect(x,-51,36,22,glass,4)).join("")+rect(142,-53,28,41,glass,3)+path("M156-53V-12")+rect(178,-53,18,26,glass,3);
  return o+path("M2-12H198")+circ(194,-21,3.5,butter)+circ(40,-12,13,ink)+circ(40,-12,5,"#c9cbd6")+circ(160,-12,13,ink)+circ(160,-12,5,"#c9cbd6");};
const taxi=()=>{let o=path("M4-14V-34Q4-40 12-41L28-43 42-62Q45-66 52-66H86Q92-66 95-61L106-43Q118-41 118-32V-14Z",yellow)+
  path("M46-45 54-60H68V-45Z",glass)+path("M74-45V-60H88L98-45Z",glass)+rect(60,-74,24,9,ivory,3)+path("M71-44V-16");
  for(let i=0;i<14;i+=2)o+=rect(10+i*7,-38,7,5,ink,0,"none");
  return o+circ(113,-27,3,ivory)+rect(5,-31,4,7,rose,1,"none")+circ(26,-12,11,ink)+circ(26,-12,4,"#c9cbd6")+circ(96,-12,11,ink)+circ(96,-12,4,"#c9cbd6");};
const phoneBox=()=>rect(-14,-70,28,70,red,3)+rect(-17,-78,34,9,red,4)+rect(-11,-68,22,6,ivory,1)+rect(-10,-57,20,38,glass,2)+path("M-10-45H10M-10-32H10M0-57V-19");
const wheel=(cx,cy,r,gy,wc="#d7d1ee")=>{let o=line(`M${cx} ${cy}L${cx-r*.6} ${gy}M${cx} ${cy}L${cx+r*.6} ${gy}`,wc,6,.85),sp="",cap="";
  for(let i=0;i<16;i++){const a=i*Math.PI/8,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;sp+=`M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}`;cap+=`<ellipse cx="${x.toFixed(1)}" cy="${(y+5).toFixed(1)}" rx="7" ry="6" fill="${ivory}" stroke="${ink}" stroke-width="1.6"/>`;}
  return o+line(sp,wc,1.2,.7)+`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${wc}" stroke-width="4" stroke-opacity=".9"/><circle cx="${cx}" cy="${cy}" r="${r-9}" fill="none" stroke="${wc}" stroke-width="1.5" stroke-opacity=".7"/>`+circ(cx,cy,9,lilac)+cap;};
const skyline=()=>{let o="";const b=[[470,46,60],[520,40,98],[566,52,72],[790,44,130],[838,58,92],[900,40,176],[946,60,120],[1010,48,84],[1124,46,140],[1170,50,96]];
  for(const[x,w,h]of b){const top=318-h;o+=flat(`M${x} ${top}h${w}V318H${x}Z`,"#3c3c72");
    for(let yy=top+10;yy<300;yy+=15)for(let xx=x+7;xx<x+w-6;xx+=11)if(((xx*7+yy*3)>>2)%5<2)o+=`<rect x="${xx}" y="${yy}" width="4" height="6" fill="${butter}" opacity=".5"/>`;}
  return o+flat("M911 142h18v-30h-18Z","#3c3c72")+flat("M917 112h6V84h-6Z","#3c3c72")+flat("M919 84h2V58h-2Z","#3c3c72");};
const tree=(x,y,r)=>path(`M${x} ${y}v-${r}`)+circ(x,y-r-r*.7,r,"#5d9b82");

S.add("hero-en",()=>hero([[0,"#25234d"],[.46,"#48437f"],[.7,"#946c93"],[.86,"#eba47a"]],
  dots([[60,70],[180,124],[310,60],[440,112],[560,52],[680,40],[870,64],[1160,52],[1030,40],[250,206,1.2]])+star(140,92,1.2)+star(380,64,.8)+star(1100,150,.7)+star(640,120,.6)+
  glow(860,108,20,"#fff1c8")+cloud(120,170,1.2,white,.07)+cloud(520,96,.8,white,.1)+
  skyline()+wheel(1066,184,96,318)+
  flat("M0 300Q90 276 180 292T360 286T540 300V320H0Z","#2c3562")+
  path("M-5 314H1205V326H-5Z","#6d6c96")+path("M-5 326H1205V405H-5Z","#34355a")+line("M20 370H80M150 370H210M280 370H340M410 370H470M540 370H600M670 370H730M800 370H860M930 370H990M1060 370H1120",ivory,4,.5)+
  tree(586,314,22)+layer(632,316,1,phoneBox())+layer(712,316,.8,clockTower())+tree(1182,314,20)+
  layer(784,338,1,bus())+layer(1004,338,1,taxi())+
  layer(1150,268,.52,person(0,0,1,butter,true))));

S.add("card-en",()=>card("#ebe9fb","#d9d7f0",glow(272,38,14,"#f9dcae")+star(40,32,.9)+star(176,30,.6)+
  wheel(232,92,44,148,"#9a8fc6")+layer(84,150,.4,clockTower())+layer(122,152,.66,bus())));

/* ---------- China ---------- */
const greatWall=(pts,t)=>{const d="M"+pts.map(p=>p.join(" ")).join("L");let o="";
  for(let i=1;i<pts.length;i++){const[x1,y1]=pts[i-1],[x2,y2]=pts[i],n=Math.floor(Math.hypot(x2-x1,y2-y1)/(t*.6));
    for(let k=0;k<n;k+=2){const f=(k+.5)/n,x=x1+(x2-x1)*f,y=y1+(y2-y1)*f;o+=`<rect x="${(x-t*.24).toFixed(1)}" y="${(y-t*.95).toFixed(1)}" width="${(t*.48).toFixed(1)}" height="${(t*.6).toFixed(1)}" fill="${wallC}" stroke="${ink}" stroke-width="1.6"/>`;}}
  const dn=`transform="translate(0 ${t*.6})"`;
  return `<g ${dn}>${line(d,ink,t+5)+line(d,"#b8a27a",t)}</g>`+o+line(d,ink,t+5)+line(d,wallC,t)+`<path d="${d}" ${dn} fill="none" stroke="${ink}" stroke-width="1.4" stroke-opacity=".3"/>`;};
const watchTower=(w,h,t,roofed)=>{let o="";for(let k=0;k<5;k++)o+=rect(-w/2+k*(w/4.5)-1,-h-t*.45,w/9+2,t*.45,wallC,1);
  o+=rect(-w/2,-h,w,h+t*.6,wallC,2)+path(`M-${w*.12} ${-h*.25}V${-h*.55}A${w*.12} ${w*.12} 0 0 1 ${w*.12} ${-h*.55}V${-h*.25}Z`,"#2f3a4a")+line(`M${-w/2} ${-h*.75}H${w/2}`,ink,1.4,.3);
  return o+(roofed?rect(-w*.32,-h-t*.45-16,w*.64,16,"#c8463d",2)+roof(0,-h-t*.45-14,w*1.05,18,"#2f7a6a")+ridge(0,-h-t*.45-32,w*.5):"");};
const cnPagoda=()=>{let o=rect(-40,-12,80,12,stone,3),yb=-12;
  for(let i=0;i<7;i++){const w=56-i*5,bh=i?15:24;o+=rect(-w/2,yb-bh,w,bh,"#f1e4c8",2)+path(`M${-w/2+5} ${yb-bh+3}v${bh-6}M${w/2-5} ${yb-bh+3}v${bh-6}`,"none","#c8463d")+(i?"":path(`M-6 ${yb}v-14q6-6 12 0v14`,"#c8463d"));
    yb-=bh;o+=roof(0,yb+3,w+42,14,"#2f7a6a");yb-=10;}
  return o+path(`M0 ${yb}V${yb-34}`)+circ(0,yb-14,6,butter)+circ(0,yb-27,4,butter)+circ(0,yb-37,3,butter);};
const lantern=(x,y,s,str=40)=>layer(x,y,s,path(`M0-${str}V-22`)+rect(-9,-24,18,6,butter,2)+`<ellipse cx="0" cy="0" rx="21" ry="20" fill="#d9483b" stroke="${ink}"/>`+
  line("M-9-18Q-16 0-9 18M9-18Q16 0 9 18M0-20V20",ink,1.4,.45)+rect(-9,18,18,6,butter,2)+line("M-3 24V38M0 24V40M3 24V38",butter,2));

S.add("hero-zh",()=>hero([[0,"#123a44"],[.46,"#25616a"],[.72,"#6f9d83"],[.88,"#f0b76b"]],
  dots([[70,62],[200,118],[340,64],[470,104],[580,56],[720,48],[1000,40],[1170,140],[260,196,1.2]])+star(140,96,1.2)+star(410,60,.8)+star(660,130,.6)+
  glow(862,246,36,"#ffd98a")+cloud(120,176,1.2,white,.08)+cloud(560,110,.8,white,.1)+
  flat("M420 300Q470 240 520 268Q560 200 610 250Q650 186 700 240Q760 170 810 232Q870 206 920 250Q980 176 1040 236Q1100 200 1160 230Q1190 214 1210 222V400H420Z","#3d7973",.9)+
  flat("M0 296Q150 262 300 282T600 288V400H0Z","#24585c")+
  path("M0 328Q260 296 470 312L520 300 600 282 660 262 720 232 790 246 860 280 930 268 990 236 1050 222 1110 248 1210 262V410H0Z","#3f7d5e")+
  greatWall([[400,340],[470,314],[520,300],[600,282],[660,262],[720,232],[790,246],[860,280],[930,268],[990,236],[1050,222],[1110,248],[1210,262]],20)+
  layer(720,242,1,watchTower(54,44,20,true))+layer(990,246,.92,watchTower(54,44,20,false))+
  path("M-10 346Q200 328 430 342T840 340T1210 326V410H-10Z","#2f6b4f")+
  path("M930 412Q990 312 1090 302Q1160 298 1214 308V412Z","#2a5f49")+layer(1118,306,1,cnPagoda())+
  line("M780 58Q900 104 1020 82T1215 70",ink,2)+lantern(820,112,.9,38)+lantern(900,138,1,44)+lantern(980,122,.9,38)+lantern(1180,106,.8,34)+
  path("M640 352q10-16 20 0m170-14q10-16 20 0m-560 6q10-16 20 0","none","#76b08c")));

S.add("card-zh",()=>card("#fdf0db","#d7e9cf",glow(54,40,14,"#f7c98a")+star(150,26,.8)+
  path("M-5 150 30 136 80 116 120 96 170 110 214 90 262 104 325 96V185H-5Z","#9fd0a8")+
  greatWall([[-5,150],[30,136],[80,116],[120,96],[170,110],[214,90],[262,104],[325,96]],12)+
  layer(120,101,.6,watchTower(54,44,20,true))+layer(214,95,.5,watchTower(54,44,20,false))+
  line("M226 0Q260 26 330 14",ink,1.6)+lantern(258,40,.6,22)+lantern(296,34,.55,20)));
})();
