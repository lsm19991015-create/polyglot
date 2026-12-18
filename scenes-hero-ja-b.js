(()=>{"use strict";
/* Extra Japanese hero banners (hero-ja-5..8): original fixed artwork in the studio-scenes.js style. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,butter,ivory,white,rect,circ,path,layer,star,person}=S.kit;
const verm="#e0573f",bark="#6e5260",glowY="#ffd27a",pinkA="#f7b8c6",pinkB="#fbd6de";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-jab-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const roof=(cx,yb,w,h,fill)=>{const L=cx-w/2,R=cx+w/2;return path(`M${L} ${yb-h*.34}Q${L+w*.08} ${yb} ${L+w*.2} ${yb}H${R-w*.2}Q${R-w*.08} ${yb} ${R} ${yb-h*.34}Q${R-w*.14} ${yb-h*.46} ${R-w*.25} ${yb-h}H${L+w*.25}Q${L+w*.14} ${yb-h*.46} ${L} ${yb-h*.34}Z`,fill);};
const puff=(a,fill)=>a.map(([x,y,r])=>circ(x,y,r,fill)).join("")+a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r-1.5}" fill="${fill}"/>`).join("");
const birds=a=>a.map(([x,y,s])=>layer(x,y,s,path("M-10 0q5-6 10 0q5-6 10 0"))).join("");
const lantern=(x,y,s,c)=>layer(x,y,s,path("M0-30V-20")+rect(-10,-22,20,5,ink,2)+`<ellipse cx="0" cy="0" rx="15" ry="20" fill="${c}" stroke="${ink}"/>`+path("M-13-10Q0-5 13-10M-14 0H14M-13 10Q0 15 13 10","none",ink)+rect(-8,18,16,5,ink,2));

/* ---------- hero-ja-5: spring sakura riverbank with a white castle, daytime ---------- */
const tier=(cx,yb,w,h,rw,rh)=>rect(cx-w/2,yb-h,w,h,ivory,2)+[-.25,.25].map(k=>rect(cx+k*w-5,yb-h*.7,10,h*.4,"#59607a",2)).join("")+roof(cx,yb-h,rw,rh,"#59607a");
const castle=()=>rect(-150,-62,300,62,"#a9a4a2",2)+path("M-150-62Q-120-70-100 0M150-62Q120-70 100 0M-60-62V0M60-62V0","none","#8d8888")+
  tier(0,-62,190,50,230,26)+tier(0,-112,140,44,176,24)+tier(0,-156,92,38,124,22)+
  path("M-56-198Q0-186 56-198L48-212H-48Z","#59607a")+path("M-62-200 0-232 62-200","#59607a")+path("M-62-200 -76-196M62-200 76-196")+
  `<path d="M-14-232 -22-244M14-232 22-244" fill="none" stroke="${butter}" stroke-width="5"/>`;
const sakura=(x,y,s)=>layer(x,y,s,line("M0 0V-70",ink,13)+line("M0 0V-70",bark,8)+line("M0-40Q30-60 54-62M0-46Q-30-66-52-70",ink,9)+line("M0-40Q30-60 54-62M0-46Q-30-66-52-70",bark,5)+
  puff([[0,-110,40],[-48,-86,30],[50,-92,32],[-70,-66,22],[74,-64,24],[0,-78,30]],pinkA)+
  [[-14,-120,16],[30,-104,14],[-52,-94,12],[56,-82,12],[4,-86,14]].map(([a,b,r])=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${pinkB}" opacity=".85"/>`).join(""));
const boat=()=>path("M-50-6H50L38 12H-38Z","#9a6a4a")+path("M-20-6V-24H20V-6","#f1e3c4")+line("M-50 6H50",ink,2.3)+path("M52-4 80-20","none",ink);
const petal=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="${pinkB}" transform="rotate(${r} ${x} ${y})" opacity=".9"/>`;
S.add("hero-ja-5",()=>hero([[0,"#8fb9e6"],[.5,"#cfe0f0"],[.78,"#f7dcd2"]],
  cloud(80,70,1.3,white,.7)+cloud(430,40,.9,white,.6)+cloud(980,50,1,white,.75)+cloud(700,120,.7,white,.5)+
  flat("M0 250Q150 200 320 232T620 224Q760 196 900 232T1200 210V330H0Z","#9cbdb0")+
  flat("M0 270Q200 240 420 262T800 256T1200 244V330H0Z","#7fa890")+
  layer(850,262,1,castle())+
  flat("M520 270Q700 252 880 266T1200 262V300H520Z","#6d9a7c")+
  path("M0 300Q300 282 600 296T1200 290V400H0Z","#a7d3e4")+
  line("M60 330q40-8 80 0M300 350q50-8 100 0M620 330q50-8 100 0M880 352q50-8 100 0M1040 326q40-8 80 0",white,2.3,.8)+
  path("M0 296Q300 278 600 292T1200 286V300Q900 306 600 302T0 306Z","#8a7a70")+
  layer(760,356,1,boat())+person(750,332,.28,"#f4a9aa")+
  sakura(1140,310,1.5)+sakura(1045,305,.95)+sakura(640,300,.8)+sakura(300,300,.7)+
  birds([[780,90,1],[820,76,.8],[860,98,.7]])+
  [[700,200,20],[800,150,-30],[900,120,40],[1030,200,10],[620,250,-20],[1100,230,30],[560,180,50],[950,260,-40],[1170,140,15],[480,230,0]].map(a=>petal(...a)).join("")));

/* ---------- hero-ja-6: summer fireworks festival night by the river ---------- */
const burst=(x,y,r,c,n)=>{let o="";for(let i=0;i<n;i++){const a=i*Math.PI*2/n,ca=Math.cos(a),sa=Math.sin(a);
  o+=line(`M${(x+ca*r*.45).toFixed(1)} ${(y+sa*r*.45).toFixed(1)}L${(x+ca*r).toFixed(1)} ${(y+sa*r).toFixed(1)}`,c,3.2)+`<circle cx="${(x+ca*r*1.14).toFixed(1)}" cy="${(y+sa*r*1.14).toFixed(1)}" r="3.2" fill="${c}" stroke="none"/>`;}
  return `<circle cx="${x}" cy="${y}" r="${r*1.5}" fill="${c}" opacity=".1" stroke="none"/>`+o+`<circle cx="${x}" cy="${y}" r="5" fill="${white}" stroke="none"/>`;};
const stall=(x,y,s,c)=>layer(x,y,s,rect(-44,-30,88,30,"#7a5a4a",3)+rect(-40,-34,80,6,"#e9c58a",2)+
  path("M-52-70H52L44-44H-44Z",ivory)+[-52,-26,0,26].map(a=>path(`M${a} -70H${a+26}L${a+22}-44H${a+4}Z`,c)).join("")+
  line("M-40-70V0M40-70V0",ink,3)+circ(-18,-36,6,"#fff3c4","none")+circ(2,-36,6,"#fff3c4","none")+circ(22,-36,6,"#fff3c4","none"));
S.add("hero-ja-6",()=>hero([[0,"#0f1634"],[.5,"#232758"],[.72,"#4a3a72"],[.82,"#7b4a78"]],
  dots([[60,60],[190,120],[310,50],[440,100],[560,40],[700,150],[860,30],[1160,40],[1130,200],[250,190,1.2]])+star(130,90,1)+star(500,70,.8)+
  burst(880,100,62,"#ff9ab0",14)+burst(1070,150,48,"#ffd27a",12)+burst(700,170,34,"#9ad6ff",10)+burst(1150,52,26,"#c9a4ff",8)+
  `<ellipse cx="880" cy="262" rx="60" ry="8" fill="#ff9ab0" opacity=".12" stroke="none"/>`+
  flat("M0 262Q200 244 420 258T800 248T1200 252V400H0Z","#1c2146")+
  path("M0 258Q200 240 420 254T800 244T1200 248","none","#10142e")+
  `<g opacity=".4">`+line("M780 300V330M820 306V336M900 300V322M960 308V334M1020 300V328",white,2.3,.5)+"</g>"+
  path("M0 330Q300 316 600 328T1200 322V400H0Z","#2b2a54")+
  line("M700 345h60m100 4h80m110-6h60M740 370h90m120 0h100",butter,2.3,.35)+
  stall(1080,312,1.1,verm)+stall(910,320,.95,"#4a86c6")+stall(750,326,.8,verm)+
  [[690,262],[740,258],[790,262],[840,256],[890,260],[940,256],[990,260],[1040,258],[1090,262],[1140,256]].map(([x,y],i)=>lantern(x,y,.5,i%2?"#ff7a5a":"#ffb14a")).join("")+
  line("M670 232Q900 262 1200 230",ink,2.3)+
  person(980,340,.5,"#c6b9e9")+person(1030,346,.46,"#f4a9aa",true)+person(840,344,.48,"#8bcfbe")+
  birds([[540,110,.8]])));

/* ---------- hero-ja-7: downtown alley with lantern izakaya and a railroad crossing, night ---------- */
const bld=(x,y,w,h,c,wins)=>rect(x,y,w,h,c,2)+(wins||[]).map(([a,b])=>rect(x+a,y+b,14,18,glowY,2)).join("");
const izakaya=(x,y,s)=>layer(x,y,s,rect(-70,-120,140,120,"#6a4a48",3)+roof(0,-120,170,30,"#3a2c3c")+
  rect(-56,-84,112,66,"#fff0c8",3)+path("M0-84V-18M-28-84V-18M28-84V-18","none","#c9a560")+
  `<g fill="${verm}" stroke="${ink}">`+[-48,-16,16,-32,0,32].slice(0,3).map(a=>`<path d="M${a} -90h28v34q-14 8-28 0Z"/>`).join("")+"</g>"+
  rect(-62,-30,124,10,"#3a2c3c",2)+lantern(-82,-60,.9,verm)+lantern(82,-60,.9,verm)+lantern(-40,-132,.6,"#ffb14a")+lantern(40,-132,.6,"#ffb14a"));
const barrier=()=>rect(-6,-110,12,110,ink,2)+rect(-3,-100,6,16,"#f4d04a",0,"none")+rect(-3,-70,6,16,"#f4d04a",0,"none")+
  rect(-6,-132,12,26,"#4a4a5a",3)+circ(0,-124,5,"#ff4a3a")+circ(0,-112,5,"#6a2a2a")+
  rect(0,-86,150,8,ivory,1)+[0,30,60,90,120].map(a=>rect(a+10,-86,14,8,verm,0,"none")).join("");
S.add("hero-ja-7",()=>hero([[0,"#141a3c"],[.45,"#2a2a5e"],[.7,"#5a3a6e"],[.85,"#c26a6a"]],
  dots([[70,50],[220,100],[350,60],[480,40],[600,100],[1150,50],[1010,30]])+star(150,70,1)+glow7()+
  bld(20,170,120,130,"#2c2850",[[16,20],[60,20],[16,60],[60,60],[16,100]])+bld(160,130,90,170,"#322c58",[[14,20],[50,20],[14,64],[50,100]])+
  bld(280,190,140,110,"#2a2650",[[20,20],[66,20],[110,20],[20,62]])+bld(450,150,100,150,"#302a56",[[16,18],[60,18],[16,60],[60,100]])+
  bld(560,200,100,100,"#2a2650",[[20,20],[60,20],[20,60]])+
  flat("M0 300H1200V400H0Z","#2f2a44")+
  rect(600,112,600,20,"#4a4660",3)+[640,720,800,880,960,1040,1120].map(x=>rect(x,132,12,168,"#3a3650",2)).join("")+
  rect(660,64,300,48,"#e8e2d6",8)+rect(960,68,170,44,"#e8e2d6",8)+[680,730,780,830,880,990,1040,1090].map(x=>rect(x,76,34,22,glowY,3)).join("")+
  path("M660 100H1130","none",verm)+
  izakaya(860,312,1.1)+izakaya(1100,314,.9)+
  flat("M0 330Q300 318 600 326T1200 322V400H0Z","#3a3450")+
  path("M0 372H1200M0 388H1200","none","#6a6480")+[40,100,160,220,280,340,400,460,520,580,640,700,760,820,880,940,1000,1060,1120,1180].map(x=>path(`M${x} 368V392`,"none","#6a6480")).join("")+
  layer(640,372,1,barrier())+layer(1180,372,.01,"")+
  line("M610 252Q620 330 640 330",ink,2.3,.0)+
  birds([[400,70,.8],[440,56,.6]])));
function glow7(){return `<circle cx="470" cy="80" r="26" fill="#f4f1dc" opacity=".1"/><circle cx="470" cy="80" r="16" fill="#f4f1dc" stroke="${ink}"/>`;}

/* ---------- hero-ja-8: tea fields with Fuji on a clear early morning ---------- */
const fuji8=()=>path("M-330 0 -70-150Q-30-190 0-190T70-150L330 0Z","#9aa6cc")+path("M-70-150Q-30-190 0-190T70-150L56-128 36-142 14-122 -8-140-30-122-52-140Z",white)+flat("M70-150 330 0H200Z","#8592bc",.7);
const teaRow=(y,amp,c1,c2)=>flat(`M0 ${y}Q300 ${y-amp} 600 ${y}T1200 ${y}V400H0Z`,c1)+
  Array.from({length:14},(_,i)=>line(`M${-100+i*110} 400Q${-60+i*110} ${y+30} ${100+i*35+(i*i)%40} ${y+8}`,c2,3,.55)).join("");
const mound=(x,y,w,h)=>path(`M${x-w/2} ${y}Q${x-w/2} ${y-h} ${x} ${y-h}T${x+w/2} ${y}Z`,"#5fa25e")+line(`M${x-w*.3} ${y-4}Q${x} ${y-h*.4} ${x+w*.3} ${y-4}`,"#9fd48a",2.3);
const house=()=>rect(-40,-34,80,34,"#e8dcc6",2)+path("M-52-30 0-70 52-30Z","#7a6a62")+rect(-8,-24,16,24,"#7a5a4a",2)+rect(18,-24,16,12,glowY,2)+rect(40,-60,10,22,"#7a6a62",1);
S.add("hero-ja-8",()=>hero([[0,"#7da4d8"],[.42,"#d0d4ee"],[.68,"#f8d4c4"],[.8,"#fbe6c6"]],
  glow8()+cloud(100,60,1.3,white,.5)+cloud(430,100,.9,white,.7)+cloud(760,40,.8,white,.65)+cloud(1010,100,1.1,white,.6)+
  layer(860,262,1.2,fuji8())+
  flat("M300 262Q500 232 700 258T1200 244V300H300Z","#8fb6a2")+
  `<g opacity=".5">${flat("M0 262Q300 250 600 262T1200 260V280Q600 270 0 282Z",white)}</g>`+
  teaRow(286,20,"#7cb872","#4e8a54")+teaRow(318,24,"#5fa25e","#3e7a46")+teaRow(354,30,"#4a9054","#2e6a3e")+
  layer(1000,298,.9,house())+
  mound(1140,332,110,36)+mound(560,330,90,26)+
  person(900,330,.4,"#8bcfbe")+layer(900,330,.4,path("M-32-12-0-44 32-12Z","#e9c58a"))+
  person(1060,346,.42,"#f4a9aa",true)+layer(1060,346,.42,path("M-32-12-0-44 32-12Z","#e9c58a"))+
  birds([[640,90,1],[680,76,.8],[560,130,.7]])));
function glow8(){return `<circle cx="150" cy="190" r="70" fill="#fff0c0" opacity=".25"/><circle cx="150" cy="190" r="38" fill="#fff0c0" opacity=".5"/><circle cx="150" cy="190" r="24" fill="#fff6d0" stroke="${ink}"/>`;}
})();
