(()=>{"use strict";
/* More Chinese hero banners (picked at random with hero-zh): Guilin karst river at morning, Xi'an city wall at a winter lantern night, Chengdu bamboo grove with a panda, Yunnan rice terraces at sunrise. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,rose,butter,ivory,white,rect,circ,path,layer,star}=S.kit;
const red="#d8463e",stone="#dccdb0",tile="#2e3442",wood="#7b5240",warm="#f6c86a";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-zhb-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dash=(d,c,w,da,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${da}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const ell=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}"/>`;
const lantern=(x,y,s,str=40,c="#d9483b")=>layer(x,y,s,path(`M0-${str}V-22`)+rect(-9,-24,18,6,butter,2)+`<ellipse cx="0" cy="0" rx="21" ry="20" fill="${c}" stroke="${ink}"/>`+
  line("M-9-18Q-16 0-9 18M9-18Q16 0 9 18M0-20V20",ink,1.4,.45)+rect(-9,18,18,6,butter,2)+line("M-3 24V38M0 24V40M3 24V38",butter,2));
const roof=(cx,yb,w,h,fill,tiles)=>{const L=cx-w/2,R=cx+w/2;let o=path(`M${L} ${yb-h*.34}Q${L+w*.08} ${yb} ${L+w*.2} ${yb}H${R-w*.2}Q${R-w*.08} ${yb} ${R} ${yb-h*.34}Q${R-w*.14} ${yb-h*.46} ${R-w*.25} ${yb-h}H${L+w*.25}Q${L+w*.14} ${yb-h*.46} ${L} ${yb-h*.34}Z`,fill);
  if(tiles){let d="";for(let x=L+w*.23;x<R-w*.22;x+=tiles)d+=`M${x.toFixed(1)} ${yb-2}V${yb-h+3}`;o+=line(d,white,1.3,.22);}return o;};
const refl=(x,y,w,c,n=6,op=.5)=>{let d="";for(let i=0;i<n;i++){const ww=w*(1-i*.12);d+=`M${(x-ww/2+(i%2?5:-5)).toFixed(0)} ${y+i*7}h${ww.toFixed(0)}`;}return line(d,c,2.6,op);};

/* ---------- hero-zh-5: Guilin, karst peaks on the Li River with a bamboo raft at morning ---------- */
/* Tall rounded karst peak with a lit side and a few grass tufts. */
const peak=(x,yb,w,h,fill,lit)=>{const t=h*.12;
  return path(`M${x-w/2} ${yb}Q${x-w*.46} ${yb-h*.5} ${x-w*.26} ${yb-h*.78}Q${x-w*.14} ${yb-h} ${x} ${yb-h}Q${x+w*.16} ${yb-h} ${x+w*.28} ${yb-h*.74}Q${x+w*.48} ${yb-h*.4} ${x+w/2} ${yb}Z`,fill)+
  flat(`M${x+w*.1} ${yb-h*.97}Q${x+w*.3} ${yb-h*.8} ${x+w*.38} ${yb-h*.4}Q${x+w*.44} ${yb-h*.2} ${x+w*.46} ${yb-2}H${x+w*.3}Q${x+w*.26} ${yb-h*.4} ${x+w*.1} ${yb-h*.97}Z`,lit,.55)+
  line(`M${x-w*.2} ${yb-h*.6}q${w*.06} ${t} ${w*.02} ${t*2}M${x-w*.05} ${yb-h*.4}q${w*.05} ${t} ${w*.01} ${t*2.4}`,ink,1.4,.3)+
  flat(`M${x-w*.14} ${yb-h*.97}q${w*.14} -8 ${w*.28} 0q-${w*.14} 10 -${w*.28} 0Z`,"#4f9a58");};
const bambooRaft=()=>{let o="";
  o+=path("M-92 0Q-96-8-84-10H82Q98-8 94 0Q94 8 82 8H-84Q-96 8-92 0Z","#d9b86a");
  for(let x=-70;x<80;x+=24)o+=line(`M${x} -8V6`,ink,1.4,.5);
  o+=line("M-80 2H84",ink,1.4,.3)+line("M-92 -2 -104-10",ink,3)+line("M-92 -2 -104-10","#d9b86a",1.4);
  /* fisher with a conical hat, standing, holding a long pole */
  o+=line("M30-6 92-120",ink,4)+line("M30-6 92-120","#c99a66",2)+
    path("M-14-6 -12-52Q0-60 12-52L14-6Z","#4a8a8c")+rect(-9,-34,18,5,butter,2)+
    circ(0,-62,9,"#f4c9ab")+path("M-20-62Q0-92 20-62Z","#e6c26a")+line("M-20-62H20",ink,2)+
    line("M12-46 30-26M-12-46-26-30",ink,5)+line("M12-46 30-26M-12-46-26-30","#4a8a8c",2.6);
  /* cormorant */
  o+=ell(-56,-24,13,9,"#3b3f55")+path("M-66-26Q-76-40-70-46","none","#3b3f55")+circ(-70,-48,5,"#3b3f55")+path("M-74-48-82-46-74-44Z",butter)+line("M-66-24Q-52-16-40-24",white,1.4,.4);
  return o;};
S.add("hero-zh-5",()=>hero([[0,"#8fc9d6"],[.42,"#cfe6dc"],[.68,"#f7e6c0"],[.84,"#f5c99a"]],
  glow(300,150,26,"#fff1c8")+cloud(110,80,1.2,white,.5)+cloud(440,52,.9,white,.45)+cloud(980,46,1,white,.5)+
  /* far misty peaks, simple */
  peak(70,300,150,90,"#a9cdc2","#e6f1e4")+peak(250,300,120,70,"#b3d3c8","#e6f1e4")+peak(430,300,160,100,"#a2c9bd","#e6f1e4")+
  peak(640,300,130,170,"#8dbfab","#e6f1e4")+peak(780,300,150,230,"#78b199","#f0f6df")+peak(930,300,170,200,"#8dbfab","#e6f1e4")+peak(1100,300,190,260,"#78b199","#f0f6df")+
  flat("M0 262Q200 244 400 262T800 258T1200 250V312H0Z",white,.5)+
  path("M-5 300H1205V405H-5Z","#6fb7c0","none")+line("M0 300H1200",ink,2.3)+
  flat("M0 300H1200V330H0Z","#a8dbd8",.5)+
  /* near bank peaks mirrored lightly */
  `<g transform="translate(0 600) scale(1 -1)" opacity=".16">${peak(780,300,150,230,"#2f6650","#2f6650")+peak(1100,300,190,260,"#2f6650","#2f6650")}</g>`+
  path("M-5 360Q80 340 170 352T330 362V405H-5Z","#5a9a62")+line("M20 346Q70 330 130 346",ink,0)+
  path("M1000 405Q1020 372 1090 366T1205 360V405Z","#4f8a58")+
  [[1050,346,60],[1130,340,76],[1180,350,50]].map(([x,y,h])=>line(`M${x} ${y+30}V${y+30-h}`,"#6b9a45",3)+ell(x,y+30-h,9,18,"#8fc467")).join("")+
  dash("M120 332h50M300 344h40M520 322h70M660 346h40M900 330h60M440 366h80M850 376h60",white,2,"16 8",.45)+
  layer(860,352,1,bambooRaft())+refl(860,364,150,"#4a8a8c",3,.3)+
  dots([[250,108,1.2],[520,120,1.2],[620,70,1.2]])));

/* ---------- hero-zh-6: Xi'an, city wall gate tower and lantern festival on a snowy night ---------- */
const crenel=(x0,x1,y,fill)=>{let o=rect(x0,y,x1-x0,16,fill,0)+line(`M${x0} ${y+16}H${x1}`,ink,0);
  for(let x=x0+6;x<x1-14;x+=34)o+=rect(x,y-14,20,16,fill,2);return o;};
const gate=()=>{let o="";
  o+=rect(-150,-110,300,110,"#9c8f86",2);
  for(let y=-90;y<0;y+=22)o+=line(`M-150 ${y}H150`,ink,1.4,.25);
  for(let x=-130;x<150;x+=34)o+=line(`M${x} -110V0`,ink,1.2,.18);
  o+=path("M-40 0V-48A40 40 0 0 1 40-48V0Z","#3a2f3e")+path("M-30 0V-44A30 30 0 0 1 30-44V0Z","#f2b45a")+line("M0-74V0",ink,1.6,.5)+line("M-30-30H30",ink,1.4,.4);
  for(let x=-142;x<130;x+=34)o+=rect(x,-124,22,16,"#9c8f86",2);
  /* snow caps */
  o+=flat("M-150-110H150V-102Q130-98 110-104T70-102T30-106T-10-102T-60-106T-110-102T-150-104Z",white,.9);
  /* tower: two storeys */
  o+=rect(-96,-196,192,72,"#c4453d",2)+rect(-84,-184,168,48,"#f6c86a",2,"none")+
    line([-72,-48,-24,0,24,48,72].map(x=>`M${x} -196V-124`).join(""),butter,1.6,.8)+
    flat("M-84-184h168v48h-168Z","#3a2a30",.55)+line([-72,-48,-24,0,24,48,72].map(x=>`M${x} -190V-130`).join(""),warm,2);
  o+=roof(0,-196,260,38,tile,12)+flat("M-110-230Q0-240 110-230L100-224Q0-232-100-224Z",white,.9);
  o+=rect(-62,-264,124,50,"#c4453d",2)+flat("M-50-252h100v26h-100Z","#3a2a30",.55)+line([-40,-20,0,20,40].map(x=>`M${x} -258V-218`).join(""),warm,2);
  o+=roof(0,-264,190,44,tile,10)+flat("M-84-296Q0-306 84-296L74-290Q0-298-74-290Z",white,.9)+
    path("M-88-286-100-300M88-286 100-300","none")+circ(0,-306,5,butter);
  return o;};
const cloudLant=(x,y,s,c)=>lantern(x,y,s,60,c);
const sky=(x,y,c)=>layer(x,y,1,`<circle r="9" fill="${c}" opacity=".28"/>`+circ(0,0,4,c,"none"));
S.add("hero-zh-6",()=>hero([[0,"#10183a"],[.42,"#26305e"],[.7,"#4c4a86"],[.86,"#8f6f9a"]],
  dots([[70,60],[200,116],[330,66],[470,104],[560,46],[790,40],[1010,34],[1150,60],[260,190,1.2],[640,150,1.2]])+star(140,92,1.2)+star(420,58,.8)+star(1100,120,.7)+
  glow(1010,86,20,"#fff3d2")+cloud(110,168,1.2,white,.07)+cloud(760,120,.8,white,.08)+
  flat("M0 270Q200 250 420 268T820 260T1200 266V320H0Z","#3a3f78",.8)+
  
  [[420,8],[490,10],[580,8],[1060,9],[1130,10]].map(([x,h])=>flat(`M${x} 312h40v-${h*3}h-40Z`,"#2a3166")+tileLit(x,312-h*3,40)).join("")+
  /* city wall behind gate */
  rect(-5,312,1215,60,"#8b7f7c",0)+crenel(-5,1220,296,"#9c8f86")+
  flat("M-5 296H1220V300Q1100 296 980 302T740 298T520 302T300 298Z",white,.9)+
  [...Array(34)].map((_,i)=>line(`M${i*36} 312V372`,ink,1.2,.18)).join("")+
  layer(830,312,.8,gate())+
  /* snowy ground and moat bank */
  path("M-5 372Q200 356 420 368T820 366T1205 362V405H-5Z","#dfe6f4")+
  flat("M0 388Q300 376 600 386T1200 384V405H0Z","#c3cde4",.7)+
  /* lantern strings */
  line("M360 60Q560 120 760 70T1200 86",ink,2)+
  [[430,84],[520,100],[610,102],[700,90],[900,92],[980,104],[1070,98],[1150,88]].map(([x,y],i)=>lantern(x,y+8,.55,16,i%3?"#d9483b":"#e8923a")).join("")+
  lantern(370,150,.8,60,"#d9483b")+lantern(560,170,.9,70,"#e8923a")+
  [[1048,160],[1112,192],[606,214]].map(([x,y])=>cloudLant(x,y,.6,"#f08a5a")).join("")+
  dash("M590 100v0M720 70v0",ink,0,"0")+
  /* snowfall */
  dots([[90,190],[160,230],[250,258],[380,208],[470,238],[540,276],[660,180],[730,220],[880,196],[940,236],[1080,222],[1160,250],[1190,300],[330,330],[600,340],[1000,350],[780,382]].map(([x,y],i)=>[x,y,i%3?1.8:2.6]))+
  line("M400 394h40M700 396h50M1000 392h40",white,2,.4)));
function tileLit(x,top,w){let d="";for(let y=top+8;y<top+26;y+=12)for(let xx=x+6;xx<x+w-8;xx+=11)d+=`M${xx} ${y}h3v5h-3Z`;return flat(d,butter,.6);}

/* ---------- hero-zh-7: Chengdu, a panda munching bamboo in a bright summer grove ---------- */
const stalk=(x,top,bot,w,c)=>{let o=rect(x-w/2,top,w,bot-top,c,w/3);let d="";for(let y=bot-34;y>top+10;y-=36)d+=`M${x-w/2-1} ${y}h${w+2}`;return o+line(d,ink,1.6,.7)+line(`M${x-w/4} ${top+6}V${bot-6}`,white,1.4,.3);};
const leaves=(x,y,s,c)=>layer(x,y,s,`<g stroke="${ink}">`+[[-30,-6,-24],[-10,-22,-4],[14,-12,14],[34,-4,32],[-6,6,-40]].map(([dx,dy,r])=>`<path transform="translate(${dx} ${dy}) rotate(${r})" d="M0 0Q16-9 36 0Q16 9 0 0Z" fill="${c}"/>`).join("")+`</g>`);
const panda=()=>{const blk="#3a3548";let o="";
  /* body */
  o+=ell(0,-60,64,56,white)+`<ellipse cx="0" cy="-56" rx="64" ry="14" fill="${blk}" stroke="none" opacity="0"/>`+
    flat("M-62-60Q-60-84 0-86Q60-84 62-60Q50-70 0-70Q-50-70-62-60Z",blk)+
    ell(-40,-6,24,16,blk)+ell(40,-6,24,16,blk)+
    /* head */
    ell(0,-116,48,42,white)+circ(-38,-148,15,blk)+circ(38,-148,15,blk)+
    `<ellipse cx="-19" cy="-120" rx="12" ry="16" transform="rotate(24 -19 -120)" fill="${blk}"/><ellipse cx="19" cy="-120" rx="12" ry="16" transform="rotate(-24 19 -120)" fill="${blk}"/>`+
    circ(-19,-120,3.2,white,"none")+circ(19,-120,3.2,white,"none")+
    `<ellipse cx="0" cy="-104" rx="9" ry="6" fill="${blk}"/>`+path("M-7-96Q0-90 7-96","none")+
    /* arms holding bamboo */
    ell(-40,-62,16,28,blk)+ell(40,-62,16,28,blk);
  o+=stalk(-4,-98,-26,10,"#8fc467")+flat("M-2-90h4v-4h-4Z",ink,0);
  o+=circ(-30,-42,7,blk,"none")+circ(30,-42,7,blk,"none");
  return o;};
S.add("hero-zh-7",()=>hero([[0,"#6cc3d6"],[.4,"#a9dcc9"],[.7,"#d9efb8"],[.88,"#f4e3a0"]],
  glow(210,96,26,"#fff7c8")+cloud(80,150,1.2,white,.55)+cloud(430,70,1,white,.5)+cloud(760,40,.8,white,.4)+
  flat("M0 270Q200 232 420 262T820 244T1200 258V330H0Z","#8cc7a2",.75)+
  flat("M-5 290Q200 252 460 266T1000 252T1210 266V330H-5Z","#6fb48a",.8)+
  /* far thin bamboo */
  [...Array(18)].map((_,i)=>{const x=40+i*34+(i%3)*8;return line(`M${x} 300V${150+(i*37)%70}`,"#8fb89a",5,.6);}).join("")+
  path("M-5 330H1205V405H-5Z","#8fc467","none")+
  /* mid bamboo (right) */
  [[640,40,10,"#7fb84f"],[700,20,12,"#8fc467"],[770,56,11,"#7fb84f"],[1010,10,12,"#8fc467"],[1080,34,14,"#7fb84f"],[1150,0,12,"#8fc467"]].map(([x,t,w,c])=>stalk(x,t,350,w,c)).join("")+
  [[640,60],[700,48],[770,76],[1010,34],[1080,60],[1150,28]].map(([x,y],i)=>leaves(x,y,.9,i%2?"#4f9a58":"#6cb05c")+leaves(x-4,y+62,.8,"#4f9a58")).join("")+
  path("M-5 352Q260 336 520 348T1205 342V405H-5Z","#7fb84f")+
  /* rock and panda */
  path("M770 362Q790 322 860 318T980 340Q1000 352 1004 366Z","#b9b0a0")+line("M800 340Q830 328 862 332",white,2,.4)+
  layer(890,330,1.05,panda())+
  /* bamboo shoots and grass */
  [[640,372],[720,380],[1100,376],[1170,366]].map(([x,y])=>path(`M${x} ${y}q-6-22 0-30q8 8 0 30Z`,"#c9e08a")).join("")+
  path("M300 372q8-16 16 0m300 12q8-16 16 0m420 6q8-16 16 0","none","#4f9a58")+
  /* butterflies */
  layer(560,196,1,path("M0 0Q-14-16-20-4Q-12 4 0 0ZM0 0Q14-16 20-4Q12 4 0 0Z","#f4a9aa"))+layer(1040,150,.9,path("M0 0Q-14-16-20-4Q-12 4 0 0ZM0 0Q14-16 20-4Q12 4 0 0Z",butter))));

/* ---------- hero-zh-8: Yunnan, rice terraces glowing at autumn sunrise ---------- */
const terraces=(x0,x1,ytop,n,dy,cols)=>{let o="";
  for(let i=0;i<n;i++){const y=ytop+i*dy,a=18+(i%3)*8,xs=x0+i*(18+(i%2)*10),c=cols[i%cols.length];
    o+=path(`M${xs} ${y+dy}Q${xs+(x1-xs)*.25} ${y-a} ${xs+(x1-xs)*.5} ${y+4}T${x1} ${y-a*.6}V420H${xs}Z`,c);
    o+=line(`M${xs+10} ${y+dy-4}Q${xs+(x1-xs)*.25+8} ${y-a+4} ${xs+(x1-xs)*.5+4} ${y+8}T${x1-6} ${y-a*.6+4}`,white,2,.35);}
  return o;};
const farmhouse=()=>rect(-34,-40,68,40,"#f2e4c8",2)+rect(-8,-26,16,26,wood,2)+rect(14,-32,12,12,warm,2)+rect(-26,-32,12,12,warm,2)+
  roof(0,-38,92,26,"#8a4a3a",9)+line("M-38-40Q0-52 38-40",ink,0);
const treeAutumn=(c)=>line("M0 0V-40",ink,7)+line("M0 0V-40","#7a5a48",3.4)+ell(0,-58,24,22,c)+ell(-14,-46,14,12,c)+ell(14,-46,14,12,c)+flat("M-10-66Q0-72 12-66Q2-62-10-66Z",white,.4);
S.add("hero-zh-8",()=>hero([[0,"#f4b890"],[.3,"#f8d8a0"],[.6,"#d9a8a8"],[.82,"#8e7aa8"]],
  glow(330,230,38,"#fff0b8")+dash("M330 230L120 20M330 230L330 -10M330 230L520 30M330 230L40 130M330 230L640 130","#fff0b8",14,"1 400",0)+
  cloud(90,90,1.2,"#ffe8d0",.55)+cloud(520,60,1.1,"#ffe8d0",.5)+cloud(820,36,.8,"#ffe8d0",.45)+cloud(240,160,.8,"#ffe0c8",.45)+
  flat("M0 262Q180 226 360 258T760 240T1200 246V330H0Z","#8a7aa8",.8)+
  flat("M0 296Q220 262 440 292T900 270T1200 280V340H0Z","#6e8a7c",.85)+
  /* terraced hills, water terraces mirror the golden sky */
  `<g>${terraces(560,1210,250,9,16,["#e3a64a","#f6c27c","#cf8a3c","#f2d28a"])}</g>`+
  `<g>${terraces(-5,700,318,5,18,["#c4943f","#f2d28a","#b8863a"])}</g>`+
  /* little pools on lower terraces */
  flat("M640 370Q720 352 800 368T900 366V380Q780 390 640 380Z","#f6c8a0",.8)+flat("M980 354Q1060 340 1140 352V366Q1060 372 980 366Z","#f6c8a0",.8)+
  line("M660 372h60M820 372h50M1010 356h60",white,2,.5)+
  path("M-5 388Q300 370 600 384T1205 378V405H-5Z","#a8792f")+
  layer(1010,262,1,farmhouse())+layer(1090,276,.8,farmhouse())+
  layer(900,282,1,treeAutumn("#e0803f"))+layer(1160,300,1.1,treeAutumn("#d9583e"))+layer(780,296,.8,treeAutumn("#f0b24a"))+
  /* farmer with hat on a path, and a buffalo */
  layer(700,366,1,path("M0-4V-34","none","#4a8a8c")+rect(-6,-34,12,26,"#4a8a8c",3)+circ(0,-42,6,"#f4c9ab")+path("M-12-44Q0-58 12-44Z","#e6c26a")+line("M6-30 18-60",ink,3))+
  ell(860,376,28,13,"#6a6a7a")+path("M834 372q-12-4-14-14","none","#6a6a7a")+circ(880,368,8,"#6a6a7a")+line("M836 386v10M852 388v10M868 388v10M880 384v10",ink,3)+
  /* birds */
  path("M200 120q10-12 20 0q10-12 20 0","none",ink)+path("M420 90q8-10 16 0q8-10 16 0","none",ink)+path("M610 140q8-10 16 0q8-10 16 0","none",ink)));
})();
