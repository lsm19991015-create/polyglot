(()=>{"use strict";
/* More English-home hero banners (London, Canadian Rockies, Edinburgh, New Zealand) in the scenes-heroes.js style. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,rose,blue,butter,ivory,lilac,white,rect,circ,path,layer,star,person}=S.kit;
const mint=S.kit.mint,stone="#dccdb0",glass="#cfe3f4",red="#d9583c";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-enb-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const f1=n=>+n.toFixed(1);
const lamp=(x,y,h)=>glow(x,y-h-4,5,"#fff1c8")+path(`M${x} ${y}V${y-h}`)+rect(x-5,y-h-1,10,4,ink,1,"none");
const birds=a=>a.map(([x,y,s])=>layer(x,y,s||1,path("M-8-2Q-4-6 0 0Q4-6 8-2"))).join("");
const winRows=(x,y,w,h,c,step=16)=>{let o="";for(let yy=y+10;yy<y+h-8;yy+=step)for(let xx=x+7;xx<x+w-6;xx+=12)if(((xx*7+yy*3)>>2)%5<3)o+=`<rect x="${xx}" y="${yy}" width="4" height="7" fill="${c}" opacity=".55"/>`;return o;};
const pine=(x,y,s,c,snow)=>layer(x,y,s,path("M0 0V-12")+[[-22,-12,-34],[-17,-34,-54],[-12,-54,-72]].map(([w,a,b])=>flat(`M${w} ${a}L0 ${b}L${-w} ${a}Z`,c)+(snow?flat(`M${w*.55} ${a-(a-b)*.45}L0 ${b}L${-w*.55} ${a-(a-b)*.45}Q0 ${a-(a-b)*.3} ${w*.55} ${a-(a-b)*.45}Z`,ivory):"")).join(""));
const pineS=(x,y,s,c,snow)=>layer(x,y,s,rect(-3,-14,6,14,"#6b5148",1)+[[-24,-10,-38],[-19,-32,-58],[-13,-54,-78]].map(([w,a,b])=>path(`M${w} ${a}L0 ${b}L${-w} ${a}Z`,c)+(snow?flat(`M${w*.5} ${a+(b-a)*.5}L0 ${b}L${-w*.5} ${a+(b-a)*.5}Q0 ${a+(b-a)*.35} ${w*.5} ${a+(b-a)*.5}Z`,ivory,.95):"")).join(""));

const sheep=(x,y,s,f)=>layer(x,y,s*f,`<g transform="scale(${f<0?-1:1} 1)">`+path("M-10 0v10M10 0v10")+circ(0,-6,16,ivory)+circ(-12,-10,9,ivory)+circ(10,-12,9,ivory)+path("M14-4h14l3 8-8 4-7-4Z","#4a4a6a")+"</g>");
/* ---------- hero-en-5: Irish coastal cliffs with a lighthouse, spring morning ---------- */
const lighthouse=()=>{let o=flat("M-30 0H30L22-92H-22Z",ivory)+path("M-30 0H30L22-92H-22Z","none");
  o+=flat("M-26-20H26L24-34H-24Z",red)+flat("M-23-52H23L21-66H-21Z",red)+rect(-26,-98,52,8,"#6b5148",2)+rect(-16,-130,32,32,glass,3)+line("M0-130V-98M-16-114H16",ink,1.5)+
    rect(-22,-138,44,9,"#6b5148",2)+flat("M-18-138 0-160 18-138Z",red)+path("M-18-138 0-160 18-138","none")+line("M0-160V-172",ink,3)+rect(-6,-16,12,16,"#6b5148",5);
  return o+flat("M-130-114-30-118-30-110-130-100Z","#fff6c8",.45);};
const cliff=(x,b,w,h,c)=>flat(`M${x} ${b}L${x+w*.08} ${b-h*.8}L${x+w*.3} ${b-h}H${x+w*.7}L${x+w*.92} ${b-h*.7}L${x+w} ${b}Z`,c)+path(`M${x} ${b}L${x+w*.08} ${b-h*.8}L${x+w*.3} ${b-h}H${x+w*.7}L${x+w*.92} ${b-h*.7}L${x+w} ${b}`,"none");
const gull=(x,y,s)=>birds([[x,y,s]]);
S.add("hero-en-5",()=>hero([[0,"#86c0e2"],[.5,"#c4e3ee"],[.78,"#fbeccb"],[1,"#fbdca2"]],
  glow(190,96,26,"#fff3c4")+cloud(60,110,1.3,white,.85)+cloud(420,64,1,white,.75)+cloud(740,50,1.1,white,.8)+cloud(1000,100,1,white,.75)+
  gull(520,140,1)+gull(556,128,.8)+gull(900,120,.9)+gull(1130,170,.7)+
  flat("M0 270H1200V405H0Z","#5aa2bc")+flat("M0 270H1200V290H0Z","#8cc6d2",.6)+
  line("M60 300h90M240 318h70M420 296h110M560 336h80M120 352h100M360 372h90",ivory,2,.45)+
  flat("M820 262Q900 250 990 262T1200 258V280H820Z","#7aa7c4",.6)+
  cliff(640,330,240,130,"#7c7a9c")+cliff(720,330,170,90,"#6d6b90")+
  flat("M650 224Q780 190 910 214V240H650Z","#8cc372")+path("M650 224Q780 190 910 214","none")+
  line("M660 250V320M700 242V322M760 230V328M820 232V326M870 236V324",ink,1.3,.3)+
  layer(770,206,1,lighthouse())+
  flat("M880 405Q940 292 1010 286T1200 270V405Z","#7cb465")+
  flat("M1000 405Q1080 330 1200 318V405Z","#8cc372")+path("M880 405Q940 292 1010 286T1200 270","none")+
  line("M920 360Q1000 330 1100 340M960 300Q1040 290 1120 288",ink,1.6,.15)+
  [[930,340],[960,352],[1010,330],[1060,344],[1100,322],[1150,336],[1000,372],[1090,376],[1170,366],[970,312],[1050,306]].map(([x,y],i)=>circ(x,y,2.6,i%3?"#fff":butter,"none")).join("")+
  [[1040,318,1],[1136,302,.8],[1012,296,.7]].map(([x,y,s])=>layer(x,y,s,line("M0 0V-18M-3-8-8-14M3-8 8-14",ink,2)+circ(0,-22,5,rose))).join("")+
  sheep(950,350,.9,1)+sheep(1060,366,1,-1)+
  person(1120,322,.5,mint)+
  flat("M0 392Q200 380 420 388T700 386V405H0Z","#4a8aa6")));

/* ---------- hero-en-6: Canadian Rockies lake in autumn ---------- */
const peak=(x,b,w,h,c,sn)=>flat(`M${x-w/2} ${b}L${x-w*.08} ${b-h*.9}L${x} ${b-h}L${x+w*.12} ${b-h*.86}L${x+w/2} ${b}Z`,c)+
  (sn?flat(`M${x-w*.16} ${b-h*.66}L${x-w*.08} ${b-h*.9}L${x} ${b-h}L${x+w*.12} ${b-h*.86}L${x+w*.2} ${b-h*.64}L${x+w*.08} ${b-h*.7}L${x} ${b-h*.6}L${x-w*.07} ${b-h*.7}Z`,ivory):"")+
  line(`M${x-w/2} ${b}L${x-w*.08} ${b-h*.9}L${x} ${b-h}L${x+w*.12} ${b-h*.86}L${x+w/2} ${b}`,ink,2.3);
const larch=(x,y,s,c)=>layer(x,y,s,rect(-2.5,-10,5,10,"#6b5148",1)+path("M-16-10 0-62 16-10Z",c)+line("M-8-10-3-30M8-10 3-30",ink,1.2,.3));
const canoe=()=>path("M-56-2Q-60-8-70-10Q-30 14 30 14T70-10Q60-8 56-2Z","#b5503a")+line("M-48 2H48",butter,2)+
  person(-8,-44,.42,rose)+line("M-30-24 26 22",ink,3)+path("M20 16l12 8-3 5-12-8Z",butter);
S.add("hero-en-6",()=>hero([[0,"#7fb6d8"],[.5,"#bfdcea"],[.78,"#f6e3c0"],[1,"#f8d9a0"]],
  glow(180,86,26,"#fff3c4")+cloud(60,120,1.3,white,.8)+cloud(380,70,1,white,.7)+cloud(760,60,1.2,white,.65)+cloud(1010,110,.9,white,.75)+birds([[470,130],[500,118,.8],[1110,70,.8]])+
  peak(500,262,380,110,"#8c8bb5",1)+peak(740,262,400,170,"#7a79a8",1)+peak(960,262,420,150,"#8480ae",1)+peak(1150,262,320,185,"#6f6ea0",1)+
  flat("M560 262Q700 220 820 250T1200 238V270H560Z","#5f7a6a",.7)+
  [[600,236,.8],[640,242,.7],[680,230,.9],[730,238,.8],[790,230,.9],[850,240,.7],[900,230,.8],[960,238,.9],[1020,230,.8],[1080,240,.9],[1140,232,.8]].map(([x,y,s])=>pine(x,y+22,s*1.1,"#3f7a62",0)).join("")+
  flat("M0 262H1200V405H0Z","#4f93a6")+flat("M0 262H1200V282H0Z","#7fb9c4",.6)+
  line("M620 300h120M780 310h90M940 296h120M1060 330h90M660 340h80M880 350h110",ivory,2,.4)+
  flat("M300 405Q420 330 560 340T760 330V405Z","#5d8f5c")+
  [[560,350],[610,362],[660,344],[710,358],[760,350]].map(([x,y])=>larch(x,y+30,1.3,"#f0a236")).join("")+
  flat("M0 330Q120 300 250 322T420 330V405H0Z","#c9843e",.9)+
  [[60,346],[130,336],[210,344],[300,338]].map(([x,y])=>larch(x,y+36,1.4,"#e7742c")).join("")+
  flat("M880 405Q960 340 1060 346T1200 340V405Z","#d49a40")+
  [[910,368],[980,358],[1050,364],[1130,356],[1180,372]].map(([x,y],i)=>larch(x,y+30,1.6,i%2?"#e7742c":"#f4b840")).join("")+
  layer(800,318,1.1,canoe())+line("M720 332h60M830 332h90M850 342h50",ivory,2,.5)));

/* ---------- hero-en-7: Edinburgh castle on its rock, winter night ---------- */
const castle=()=>{const c="#6a6296",d="#554d84";let o=flat("M-170 0 -150-60 -120-96 -60-120 20-130 90-116 140-70 180 0Z","#4a4478")+
  path("M-170 0 -150-60 -120-96 -60-120 20-130 90-116 140-70 180 0","none");
  o+=flat("M-100-96-62-122 20-132 80-118 60-110 -90-104Z",ivory,.9);
  o+=rect(-70,-190,140,70,c,2)+rect(-84,-206,168,16,d,2);
  for(let x=-82;x<82;x+=24)o+=rect(x,-218,12,14,d,1);
  o+=rect(-30,-250,60,60,c,2)+flat("M-38-250 0-310 38-250Z",d)+path("M-38-250 0-310 38-250Z","none")+line("M0-310V-332",ink,3)+path("M0-332h18l-5 6 5 6H0",rose);
  for(const x of[-54,-8,30])o+=rect(x,-172,14,24,"#ffd88a",6);
  o+=rect(-16,-236,32,28,"#ffd88a",4)+rect(94,-170,40,50,c,2)+flat("M90-170 114-200 138-170Z",d)+path("M90-170 114-200 138-170Z","none")+rect(108,-156,12,20,"#ffd88a",5)+rect(-124,-160,36,40,c,2)+flat("M-128-160-106-186-84-160Z",d)+path("M-128-160-106-186-84-160Z","none");
  return o;};
const house=(x,b,w,h,c)=>path(`M${x} ${b}V${b-h}H${x+w}V${b}Z`,c)+path(`M${x-4} ${b-h}L${x+w/2} ${b-h-30}L${x+w+4} ${b-h}Z`,"#5b5f8f")+flat(`M${x+w*.18} ${b-h-18}L${x+w/2} ${b-h-30}L${x+w+4} ${b-h}H${x+w*.7}Z`,ivory,.9)+
  rect(x+8,b-h+12,12,16,"#ffd88a",4)+rect(x+w-20,b-h+12,12,16,"#ffd88a",4)+rect(x+w/2-7,b-26,14,26,"#7a5a6e",5)+rect(x+8,b-h+40,12,16,"#ffe2a0",4);
const snowfall=()=>{let o="";for(let i=0;i<46;i++){const x=(i*173+37)%1200,y=(i*97+23)%360;o+=`<circle cx="${x}" cy="${y}" r="${1.2+(i%3)*.6}" fill="#fff" opacity="${.45+(i%4)*.1}"/>`;}return o;};
S.add("hero-en-7",()=>hero([[0,"#141a3e"],[.45,"#2c3470"],[.7,"#5a5896"],[.88,"#9a86a8"]],
  dots([[60,50],[190,100],[330,40],[470,78],[610,34],[760,56],[900,30],[1150,60]])+star(140,66,1.2)+star(400,50,.8)+star(1100,40,.7)+star(560,100,.6)+
  glow(220,96,22,"#f4f0d8")+cloud(80,150,1.2,white,.08)+cloud(520,110,.9,white,.1)+cloud(980,90,.9,white,.1)+
  flat("M0 290Q150 262 300 280T560 284V320H0Z","#3a3f7a")+
  flat("M560 320 640 230 700 238 760 200 840 206 1000 190 1200 250V320Z","#5a5290")+
  layer(930,306,.82,castle())+
  flat("M560 320 640 230 700 238 760 200 840 206 1000 190 1200 250V320Z","none")+
  flat("M0 318H1200V405H0Z","#c9cde6")+flat("M0 318Q200 308 400 316T800 314T1200 312V330H0Z","#e6e9f6")+
  house(60,340,90,70,"#8a7aaa")+house(160,342,70,84,"#7e7ca6")+house(240,340,96,62,"#9486b0")+
  house(700,372,110,66,"#8a7aaa")+house(826,374,76,80,"#7e7ca6")+
  flat("M0 372Q300 360 600 368T1200 366V405H0Z","#aab0d4")+line("M80 386h120M360 390h90M620 392h110M960 388h140",ivory,3,.5)+
  pineS(400,372,1.1,"#2f5f58",1)+pineS(448,376,.9,"#2f5f58",1)+pineS(1130,380,1.3,"#2f5f58",1)+pineS(1180,384,1.1,"#2f5f58",1)+
  lamp(600,380,56)+lamp(1020,380,56)+lamp(330,372,50)+
  person(950,322,.5,rose)+person(986,326,.44,blue,true)+
  snowfall()));

/* ---------- hero-en-8: New Zealand meadow and mountains, summer morning ---------- */
const lupin=(x,y,s,c)=>layer(x,y,s,line("M0 0V-26",ink,2)+[0,1,2,3,4].map(i=>circ(i%2?3:-3,-10-i*6,3-i*.3,c,"none")).join(""));
S.add("hero-en-8",()=>hero([[0,"#7ec1e0"],[.55,"#bfe5ea"],[.8,"#fbefc8"],[1,"#fbe0a4"]],
  glow(1060,100,28,"#fff0b0")+cloud(70,100,1.3,white,.85)+cloud(420,60,1,white,.75)+cloud(700,90,1.3,white,.8)+cloud(900,40,.9,white,.7)+birds([[560,150],[590,140,.8],[1120,170,.6]])+
  flat("M300 270 420 200 480 230 580 150 660 210 740 180 860 240 960 170 1060 220 1200 160V280H300Z","#8aa4c8")+
  flat("M580 150 556 182 580 176 596 190 612 172 640 190 622 168 600 158Z",ivory)+flat("M960 170 940 198 962 192 980 204 1000 190 1020 196 1000 182Z",ivory)+
  path("M300 270 420 200 480 230 580 150 660 210 740 180 860 240 960 170 1060 220 1200 160","none")+
  flat("M0 290Q160 240 340 270T700 262T1200 250V320H0Z","#6fae78")+path("M0 290Q160 240 340 270T700 262T1200 250","none")+
  flat("M0 330Q200 280 420 316T820 300T1200 306V405H0Z","#8cc372")+path("M0 330Q200 280 420 316T820 300T1200 306","none")+
  line("M60 340Q300 330 520 350M700 330Q900 340 1180 330",ink,1.6,.12)+
  flat("M0 380Q300 352 600 372T1200 366V405H0Z","#a8d27c")+
  line("M650 330V380M610 326V374M700 326V374M750 322V372M800 326V372M850 326V374M900 330V380M950 338V386M1000 338V386",ink,2)+
  line("M610 338H1000M610 354H1000",ink,2)+
  [[690,346,.8,1],[800,340,.7,-1],[890,350,.8,1],[480,340,.7,-1],[360,346,.8,1]].map(([x,y,s,f])=>sheep(x,y+20,s*1.7,f)).join("")+
  layer(1000,372,1,pine(0,0,1.9,"#3c7f5e",0))+layer(1160,372,1,pine(0,0,2.4,"#3c7f5e",0))+layer(1100,372,1,pine(0,0,1.6,"#4a8f6a",0))+
  [[60,384,"#d478b0"],[110,392,"#8a74d8"],[170,382,"#f0a0c8"],[260,394,"#8a74d8"],[330,386,"#d478b0"],[430,394,"#f0a0c8"],[520,388,"#8a74d8"],[580,396,"#d478b0"]].map(([x,y,c])=>lupin(x,y,1.2,c)).join("")+
  flat("M0 396H1200V405H0Z","#7cb465")));
})();
