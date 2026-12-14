(()=>{"use strict";
/* Extra English-home hero banners (New York, Sydney, San Francisco) in the scenes-heroes.js style. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,rose,blue,butter,ivory,lilac,white,rect,circ,path,layer,star}=S.kit;
const mint=S.kit.mint,stone="#dccdb0",glass="#cfe3f4",yellow="#f6c445",steel="#9a9cc0",orng="#d9583c",city="#3c3c72";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-enx-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const f1=n=>+n.toFixed(1);
const win=(x,y,w,h,base,step=15)=>{let o="";for(let yy=y+10;yy<base-8;yy+=step)for(let xx=x+7;xx<x+w-6;xx+=11)if(((xx*7+yy*3)>>2)%5<2)o+=`<rect x="${xx}" y="${yy}" width="4" height="6" fill="${butter}" opacity=".5"/>`;return o;};
const lamp=(x,y,h)=>glow(x,y-h-4,5,"#fff1c8")+path(`M${x} ${y}V${y-h}`)+rect(x-5,y-h-1,10,4,ink,1,"none");
const wake=(x,y,w)=>line(`M${x} ${y}h${w}M${x+12} ${y+7}h${w-24}`,ivory,2,.45);
const birds=a=>a.map(([x,y,s])=>layer(x,y,s||1,path("M-8-2Q-4-6 0 0Q4-6 8-2"))).join("");

/* ---------- New York ---------- */
const taxi=()=>{let o=path("M4-14V-34Q4-40 12-41L28-43 42-62Q45-66 52-66H86Q92-66 95-61L106-43Q118-41 118-32V-14Z",yellow)+
  path("M46-45 54-60H68V-45Z",glass)+path("M74-45V-60H88L98-45Z",glass)+rect(60,-74,24,9,ivory,3)+path("M71-44V-16");
  for(let i=0;i<14;i+=2)o+=rect(10+i*7,-38,7,5,ink,0,"none");
  return o+circ(113,-27,3,ivory)+rect(5,-31,4,7,rose,1,"none")+circ(26,-12,11,ink)+circ(26,-12,4,"#c9cbd6")+circ(96,-12,11,ink)+circ(96,-12,4,"#c9cbd6");};
const empire=()=>{const c="#4b4a88";let o="";
  for(const[w,t,b]of[[64,-200,0],[48,-232,-200],[34,-254,-232],[22,-270,-254]])o+=flat(`M${-w/2} ${b}V${t}H${w/2}V${b}Z`,c);
  o+=flat("M-7-270-4-296H4L7-270Z",c)+line("M0-296V-332",c,3)+circ(0,-334,2.5,rose,"none");
  for(let x=-26;x<=26;x+=8)o+=line(`M${x}-8V-190`,butter,2,.32);
  return o+line("M-18-222V-206M-6-222V-206M6-222V-206M18-222V-206M-10-248V-238M0-248V-238M10-248V-238",butter,2,.55)+flat("M-11-270H11V-262H-11Z",butter,.6);};
const nySky=()=>{let o="";
  for(const[x,w,h]of[[600,30,52],[628,40,78],[892,36,96],[1170,40,70]])o+=flat(`M${x} ${282-h}h${w}V282H${x}Z`,"#5a4f8a");
  for(const[x,w,h]of[[660,42,104],[704,40,150],[846,46,124],[930,50,170],[986,40,110],[1030,52,196],[1088,44,132],[1136,48,92]]){o+=flat(`M${x} ${282-h}h${w}V282H${x}Z`,city)+win(x,282-h,w,0,282);}
  return o+flat("M1036 86h40l-20-34Z",city)+line("M1056 52V30",city,3)+line("M1044 76l12-18 12 18",butter,1.6,.5)+layer(800,282,1,empire());};
const liberty=()=>{const v="#7cc0a6";
  return path("M-64 0-54-12-34-8-26-20H26L34-8 54-12 64 0Z","#6e8f7c")+path("M-22-20-18-74H18L22-20Z",stone)+path("M-18-56H18M-10-46h20",ink,"#38475a")+rect(-21,-82,42,8,stone,2)+
    path("M-13-82-9-138Q-7-150 0-151Q8-150 10-138L13-82Z",v)+line("M-4-84-2-136M5-84 4-130",ink,1.3,.35)+
    rect(-17,-134,9,17,v,2)+line("M6-144 15-190",ink,9)+line("M6-144 15-190",v,4.6)+
    path("M12-190h8l-1 8h-6Z",butter)+path("M16-191Q9-200 16-212Q23-200 16-191Z","#f39a4f")+glow(16,-203,3,"#fff1c8")+
    circ(0,-158,6.5,v)+path("M-7-163-13-170M-3-165-5-174M2-165 3-174M6-163 12-170",ink);};

S.add("hero-en-2",()=>hero([[0,"#1f2450"],[.42,"#3f4383"],[.62,"#91699a"],[.74,"#f0a67c"],[.82,"#f7c897"]],
  dots([[70,60],[200,120],[320,52],[450,96],[560,44],[700,70],[930,40],[1150,60],[640,140,1.2]])+star(150,88,1.2)+star(400,58,.8)+star(1110,120,.7)+star(880,130,.6)+
  glow(968,262,26,"#ffd9a0")+cloud(110,160,1.2,white,.07)+cloud(500,120,.8,white,.1)+cloud(1080,190,.7,white,.12)+
  nySky()+
  flat("M0 282H1200V334H0Z","#3d4a85")+line("M620 296h70M760 304h90M930 296h60M1040 310h80M300 304h70M140 296h60",ivory,2,.3)+line("M940 290h60M950 298h40",butter,2,.45)+
  layer(560,316,1,liberty())+wake(470,322,60)+
  path("M-5 326H1205V338H-5Z","#6d6c96")+path("M-5 338H1205V405H-5Z","#34355a")+line("M20 386H80M150 386H210M280 386H340M410 386H470M540 386H600M670 386H730M800 386H860M930 386H990M1060 386H1120",ivory,4,.5)+
  line("M-5 312H1205",ink,2)+line([...Array(40)].map((_,i)=>`M${i*31} 312V326`).join(""),ink,2)+
  lamp(420,326,46)+lamp(700,326,46)+lamp(1160,326,46)+
  layer(820,364,1,taxi())));

/* ---------- Sydney ---------- */
const qp=(a,c,b,t)=>(1-t)*(1-t)*a+2*(1-t)*t*c+t*t*b;
const harbourBridge=()=>{const L=790,R=1200,M=(L+R)/2;let o="",tr="",hg="";
  o+=path(`M${L} 262Q${M} 38 ${R} 262L${R} 214Q${M} 38 ${L} 214Z`,steel);
  for(let i=0;i<=20;i++){const t=i/20,x=f1(qp(L,M,R,t)),yl=f1(qp(262,38,262,t)),yu=f1(qp(214,38,214,t));
    tr+=`M${x} ${yl}L${x} ${yu}`;if(i<20){const t2=(i+1)/20;tr+=`L${f1(qp(L,M,R,t2))} ${f1(qp(262,38,262,t2))}`;}
    if(yl<232)hg+=`M${x} ${yl}V232`;}
  o+=line(tr,ink,1.3,.55)+line(hg,ink,1.6,.7);
  o+=rect(700,232,520,10,"#7b7ea6",2)+line("M700 237H1220",ink,1,.4);
  for(const x of[742,1180])o+=rect(x,184,52,116,"#d8c39e",3)+rect(x-3,176,58,10,"#d8c39e",2)+path(`M${x+14} 200v28M${x+38} 200v28M${x} 258h52`)+rect(x+12,268,28,32,"#c4ad88",2);
  return o;};
const shell=(x,b,w,h,lean)=>{const tx=x+lean,ty=b-h;
  return path(`M${x} ${b}Q${x+w*.05} ${b-h*.55} ${tx} ${ty}Q${x+w*.72} ${b-h*.78} ${x+w} ${b}Z`,ivory)+
    line(`M${tx} ${ty}Q${x+w*.3} ${b-h*.5} ${x+w*.32} ${b}M${tx} ${ty}Q${x+w*.5} ${b-h*.55} ${x+w*.62} ${b}`,"#b8bdd4",1.4,.9)+
    flat(`M${tx} ${ty}Q${x+w*.72} ${b-h*.78} ${x+w} ${b}H${x+w*.8}Q${x+w*.62} ${b-h*.6} ${tx} ${ty}Z`,"#dfe1ee",.8);};
const opera=()=>rect(430,292,380,14,"#e7cfa8",3)+path("M450 306h340","none")+rect(470,280,300,13,"#6f5a7e",2)+
  shell(600,282,120,92,-54)+shell(668,282,96,66,-40)+shell(720,282,62,42,-26)+
  shell(480,282,130,118,-58)+shell(560,282,92,84,-36)+shell(622,282,58,50,-22);
const ferry=()=>{let o=path("M0-14H170L160 4H12Z","#3d8a5e")+line("M4-6H166",butter,3)+rect(22,-40,126,26,ivory,4);
  for(let x=32;x<136;x+=16)o+=rect(x,-34,10,10,glass,2);
  return o+rect(64,-56,42,16,"#f2d58a",3)+rect(72,-52,26,8,glass,2)+path("M85-56V-74")+path("M85-74h14l-4 4 4 4H85",rose);};

S.add("hero-en-3",()=>hero([[0,"#26285a"],[.4,"#4f4889"],[.6,"#b4728f"],[.74,"#f2a36c"],[.82,"#fbd09a"]],
  dots([[60,50],[190,110],[330,48],[470,84],[620,40],[760,62],[1120,40],[260,180,1.2]])+star(130,84,1.2)+star(390,60,.8)+star(870,52,.7)+star(1160,100,.6)+
  glow(1000,246,30,"#ffe0a6")+cloud(90,150,1.2,white,.08)+cloud(470,110,.9,white,.12)+cloud(860,160,.8,"#ffe7d3",.2)+birds([[560,150],[590,138,.8],[1110,150,.7]])+
  flat("M0 286Q120 270 260 280T520 276T760 282T1200 274V300H0Z","#5a4a80")+
  harbourBridge()+
  flat("M0 298H1200V405H0Z","#45498a")+line("M920 316h150M950 330h90M980 344h40M880 360h60",butter,3,.45)+line("M100 330h70M300 316h90M260 356h60M560 330h40M1120 340h60",ivory,2,.25)+
  opera()+flat("M440 307H800L790 314H452Z","#3a3c74",.6)+
  layer(870,374,1,ferry())+wake(1048,372,60)+
  flat("M0 372Q90 356 200 362T380 372V405H0Z","#2c3560")));

/* ---------- San Francisco ---------- */
const ggTower=h=>{let o="";for(const x of[-22,10])o+=path(`M${x} 0V${-h}H${x+12}V0Z`,orng);
  for(const y of[-h+6,-h*.66,-h*.36])o+=rect(-10,y,20,12,orng,2)+path(`M-10 ${y+12}Q0 ${y+20} 10 ${y+12}`);
  return o+rect(-25,-h-6,50,8,orng,2)+line(`M-17 ${-h+18}V-10M15 ${-h+18}V-10`,"#a83e2a",1.5,.6);};
const goldenGate=()=>{const A=630,B=960,top=88,dk=236;let o="",s="";
  const cab=`M380 230Q520 200 ${A} ${top}Q${(A+B)/2} ${2*dk-top-20} ${B} ${top}Q1080 196 1220 222`;
  for(let x=A+15;x<B;x+=15){const t=(x-A)/(B-A),y=f1(qp(top,2*dk-top-20,top,t));s+=`M${x} ${y}V${dk}`;}
  for(let x=400;x<A;x+=15){const t=(x-380)/(A-380),y=f1(qp(230,200,top,t));if(y<dk)s+=`M${x} ${y}V${dk}`;}
  for(let x=B+15;x<1200;x+=15){const t=(x-B)/(1220-B),y=f1(qp(top,1080>0?196:0,222,t));if(y<dk)s+=`M${x} ${y}V${dk}`;}
  o+=line(s,orng,1.3,.85)+rect(360,dk,860,11,orng,2)+line(`M360 ${dk+6}H1220`,"#a83e2a",1.5,.6);
  return o+layer(A,300,1,ggTower(300-top))+layer(B,300,1,ggTower(300-top))+line(cab,ink,5)+line(cab,orng,2.6);};
const vic=(x,b,w,h,c)=>{let o=path(`M${x} ${b+40}V${b-h}H${x+w}V${b+40}Z`,c)+path(`M${x-4} ${b-h}L${x+w/2} ${b-h-34}L${x+w+4} ${b-h}Z`,"#5b5f8f")+
  path(`M${x+w/2-9} ${b-h-8}h18l-9-13Z`,ivory)+line(`M${x} ${b-h+6}H${x+w}`,ivory,3,.8)+
  rect(x+6,b-h+16,26,32,ivory,2)+rect(x+10,b-h+20,8,24,"#ffd88a",1)+rect(x+20,b-h+20,8,24,"#ffd88a",1)+rect(x+38,b-h+18,16,26,"#ffd88a",2)+
  rect(x+6,b-h+58,26,30,ivory,2)+rect(x+11,b-h+62,16,22,"#ffe2a0",1)+rect(x+38,b-44,16,44,"#7a5a6e",2)+path(`M${x+36} ${b-46}h20`,"none");
  return o;};
const cableCar=()=>{let o=rect(0,-62,140,10,"#a7745a",4)+rect(4,-54,132,40,ivory,3);
  for(let x=12;x<126;x+=20)o+=rect(x,-50,14,16,glass,2);
  return o+rect(4,-30,132,16,"#c8453a",2)+line("M4-24H136",butter,2)+rect(-4,-16,148,6,"#7b5a4e",2)+path("M10-54v40M130-54v40")+circ(30,-8,7,ink)+circ(110,-8,7,ink)+circ(70,-66,3,butter,"none");};

S.add("hero-en-4",()=>hero([[0,"#23264f"],[.42,"#46468a"],[.62,"#a87ba0"],[.76,"#f1aa7c"],[.84,"#f6c79a"]],
  dots([[60,60],[180,120],[310,50],[450,100],[560,40],[780,56],[1060,40],[1170,110],[240,190,1.2]])+star(140,90,1.2)+star(380,62,.8)+star(800,120,.7)+star(1120,70,.6)+
  glow(1090,150,20,"#fff1c8")+cloud(100,160,1.2,white,.07)+
  flat("M300 262Q420 212 540 236T780 226Q880 206 980 238T1200 228V300H300Z","#4e4a7e")+
  flat("M0 262H1200V405H0Z","#3e4a86")+line("M120 290h80M300 320h70M520 300h60M440 340h90",ivory,2,.25)+
  goldenGate()+
  cloud(330,228,1.6,white,.55)+cloud(480,244,1.4,white,.6)+cloud(660,236,1.5,white,.5)+cloud(820,250,1.3,white,.55)+cloud(960,232,1.4,white,.45)+cloud(560,268,1.8,white,.35)+cloud(140,250,1.4,white,.3)+
  vic(840,336,62,96,mint)+vic(902,326,62,106,rose)+vic(964,316,62,100,lilac)+vic(1026,306,62,110,butter)+vic(1088,296,62,102,blue)+vic(1150,286,62,108,mint)+
  flat("M380 405V380L1210 248V405Z","#3a3764")+path("M380 386L1210 254","none")+line("M400 398L1210 268M400 404L1210 274",ivory,1.5,.35)+
  lamp(800,348,44)+
  `<g transform="translate(600 376) rotate(-9.1)">${cableCar()}</g>`+
  line("M380 386L1210 254",ink,2.3)));
})();
