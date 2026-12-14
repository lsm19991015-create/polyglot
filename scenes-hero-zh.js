(()=>{"use strict";
/* Extra Chinese hero banners (picked at random with hero-zh): Shanghai Bund at night, Temple of Heaven at dusk, a Jiangnan water town. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,rose,butter,ivory,white,rect,circ,path,layer,star}=S.kit;
const red="#d8463e",stone="#dccdb0",tile="#2e3442",wood="#7b5240",warm="#f6c86a";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-zhx-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dash=(d,c,w,da,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${da}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const ell=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}"/>`;
const roof=(cx,yb,w,h,fill,tiles)=>{const L=cx-w/2,R=cx+w/2;let o=path(`M${L} ${yb-h*.34}Q${L+w*.08} ${yb} ${L+w*.2} ${yb}H${R-w*.2}Q${R-w*.08} ${yb} ${R} ${yb-h*.34}Q${R-w*.14} ${yb-h*.46} ${R-w*.25} ${yb-h}H${L+w*.25}Q${L+w*.14} ${yb-h*.46} ${L} ${yb-h*.34}Z`,fill);
  if(tiles){let d="";for(let x=L+w*.23;x<R-w*.22;x+=tiles)d+=`M${x.toFixed(1)} ${yb-2}V${yb-h+3}`;o+=line(d,white,1.3,.22);}return o;};
const lantern=(x,y,s,str=40)=>layer(x,y,s,path(`M0-${str}V-22`)+rect(-9,-24,18,6,butter,2)+`<ellipse cx="0" cy="0" rx="21" ry="20" fill="#d9483b" stroke="${ink}"/>`+
  line("M-9-18Q-16 0-9 18M9-18Q16 0 9 18M0-20V20",ink,1.4,.45)+rect(-9,18,18,6,butter,2)+line("M-3 24V38M0 24V40M3 24V38",butter,2));
/* Scattered lit windows in a box, as one path. */
const lit=(x,top,w,base,c=butter,op=.6)=>{let d="";for(let y=top+8;y<base-8;y+=12)for(let xx=x+5;xx<x+w-6;xx+=9)if(((xx*7+y*3)>>2)%5<2)d+=`M${xx} ${y}h3v5h-3Z`;return flat(d,c,op);};
/* Broken horizontal streaks on water under a light source. */
const refl=(x,y,w,c,n=6,op=.5)=>{let d="";for(let i=0;i<n;i++){const ww=w*(1-i*.12);d+=`M${(x-ww/2+(i%2?5:-5)).toFixed(0)} ${y+i*7}h${ww.toFixed(0)}`;}return line(d,c,2.6,op);};

/* ---------- Shanghai, the Bund at night ---------- */
const pearl=()=>line("M-26 0-7-92M26 0 7-92",ink,10)+line("M-26 0-7-92M26 0 7-92","#c9cde6",5.5)+
  rect(-5,-250,10,250,"#c9cde6",2)+rect(-14,-160,6,48,"#c9cde6",2)+rect(8,-160,6,48,"#c9cde6",2)+
  circ(0,-92,28,"#e0608c")+flat("M-18-108Q-8-118 4-116Q-10-110-14-100Z",white,.45)+dash("M-25-92H25",butter,2.4,"2 5")+
  circ(0,-140,7,"#e0608c")+circ(0,-170,18,"#e0608c")+flat("M-11-180Q-4-186 3-185Q-6-180-8-174Z",white,.45)+dash("M-16-170H16",butter,2,"2 5")+
  circ(0,-214,8,"#e0608c")+path("M0-222V-266")+circ(0,-268,3,rose);
const tower=(d,fill,x,top,w)=>path(d,fill)+lit(x,top,w,290,ivory,.35);
const boat=()=>path("M-64-14H66L54 4H-50Z","#efe8f4")+flat("M-58-7H62L59-2H-55Z",rose)+
  rect(-44,-34,86,20,"#5b5f9c",4)+rect(-28,-48,58,14,"#5b5f9c",4)+flat("M-36-29h10v9h-10ZM-20-29h10v9h-10ZM-4-29h10v9h-10ZM12-29h10v9h-10ZM28-29h8v9h-8ZM-20-44h10v7h-10ZM-4-44h10v7h-10ZM12-44h10v7h-10Z",butter)+
  path("M0-48V-64")+flat("M1-64 13-60 1-56Z",red);
const bund=()=>{let o=rect(-62,-150,124,150,stone,2)+lit(-62,-150,124,-70,butter,.7)+rect(-66,-76,132,9,ivory,2);
  for(let x=-50;x<=50;x+=20)o+=rect(x-4,-67,8,60,ivory,1);
  o+=flat("M-54-62h12v54h-12ZM-34-62h12v54h-12ZM-14-62h12v54h-12ZM6-62h12v54h-12ZM26-62h12v54h-12Z",warm,.5)+rect(-66,-8,132,8,ivory,1);
  o+=rect(-22,-206,44,58,stone,2)+circ(0,-182,13,ivory)+path("M0-182V-191M0-182 6-178")+rect(-15,-224,30,18,stone,2)+path("M-18-224 0-246 18-224Z","#5e7f8c")+path("M0-246V-258");
  o+=rect(64,-120,104,120,"#d3c09c",2)+lit(64,-120,104,-60,butter,.7)+rect(60,-58,112,8,ivory,2);
  for(let x=76;x<=156;x+=20)o+=rect(x-4,-50,8,46,ivory,1);
  return o+path("M84-120Q84-156 116-160Q148-156 148-120Z","#6f9e93")+path("M116-160V-172")+circ(116,-174,3,butter);};
const lamp=x=>path(`M${x} 350V318`)+glow(x,312,6,"#ffe6a6");

S.add("hero-zh-2",()=>hero([[0,"#141c42"],[.44,"#2b326c"],[.7,"#5f4d8a"],[.86,"#c9788a"]],
  dots([[70,60],[200,116],[330,66],[470,104],[560,46],[790,40],[1010,34],[1150,60],[260,190,1.2]])+star(140,92,1.2)+star(420,58,.8)+star(1100,120,.7)+
  glow(600,92,18,"#fff1c8")+cloud(110,168,1.2,white,.07)+cloud(480,140,.8,white,.08)+
  [[430,40,40],[476,30,64],[512,46,52],[566,36,96],[606,50,72],[742,44,118],[1000,46,128],[1050,38,96],[1092,52,150],[1150,46,104]].map(([x,w,h])=>flat(`M${x} ${290-h}h${w}V290H${x}Z`,"#323b78")+lit(x,290-h,w,290)).join("")+
  tower("M810 290V204H814V164H817V134H821L826 104 830 72 834 104 839 134H843V164H846V204H850V290Z","#5a6eab",810,140,40)+
  tower("M866 290C868 200 874 120 884 62L898 56C902 130 910 210 914 290Z","#6f92c8",866,90,48)+line("M876 290C880 200 888 120 893 60",white,1.4,.3)+
  tower("M934 290 940 82H962L968 290Z","#8aa7d2",934,120,34)+flat("M944 94H958L956 108H946Z","#3a3f7a")+
  layer(700,290,.9,pearl())+
  flat("M0 284H1200V296H0Z","#1c2148")+path("M0 296H1200V352H0Z","#1f2c5a","none")+
  refl(700,302,34,"#f08bb0",7)+refl(890,302,40,"#9fb8e6")+refl(830,302,22,butter)+refl(600,302,30,butter)+refl(500,302,26,butter,5,.4)+refl(1090,302,40,butter,5,.4)+
  dash("M40 312h40M140 330h60M260 318h30M360 340h50M760 344h40M960 336h50",ivory,2,"14 8",.25)+
  layer(560,330,1,boat())+refl(560,334,90,butter,3,.35)+
  path("M-5 350H1205V405H-5Z","#2b2752")+line("M0 350H1200",ink,2.3)+line("M0 341H1200",ink,2)+dash("M0 345H1200",ink,2,"2 10")+
  lamp(640)+lamp(800)+lamp(960)+layer(1060,374,1,bund())+
  dash("M30 376H600",ivory,3,"30 40",.15)));

/* ---------- Beijing, Temple of Heaven at dusk ---------- */
const blueT="#2f62a8",marble="#eceaf0";
const rroof=(yb,w,h,cone)=>{const t=cone?0:w*.22;let d="";for(let k=-.36;k<.37;k+=.12)d+=`M${(w*k*1.2).toFixed(1)} ${yb+(1-Math.abs(k))*4-3}L${(t*k*2.4).toFixed(1)} ${yb-h+2}`;
  return path(`M${-w/2} ${yb-5}Q${-w*.3} ${yb-h*.3} ${-t} ${yb-h}H${t}Q${w*.3} ${yb-h*.3} ${w/2} ${yb-5}Q0 ${yb+10} ${-w/2} ${yb-5}Z`,blueT)+line(d,white,1.3,.25)+line(`M${-w/2+5} ${yb-3}Q0 ${yb+8} ${w/2-5} ${yb-3}`,butter,3);};
const body=(y,w,h)=>rect(-w/2,y,w,h,"#c4453d",2)+line(Array.from({length:Math.floor(w/14)},(_,i)=>`M${-w/2+10+i*14} ${y+4}v${h-8}`).join(""),butter,1.4,.55);
const temple=()=>{let o="";
  for(const[w,y]of[[460,-18],[380,-36],[300,-54]])o+=rect(-w/2,y,w,18,marble,2)+dash(`M${-w/2+6} ${y-4}H${w/2-6}`,ink,2,"2 8")+line(`M${-w/2+6} ${y-6}H${w/2-6}`,ink,1.4,.6);
  o+=flat("M-26-54H26L40 0H-40Z","#d9d6e0")+line("M-30-42H30M-34-28H34M-37-14H37",ink,1.4,.4)+line("M-26-54-40 0M26-54 40 0",ink,2.3);
  return o+body(-178,84,24)+rroof(-174,148,46,1)+rect(-3,-232,6,14,butter,2)+circ(0,-236,6,butter)+
    body(-138,114,28)+rroof(-134,192,26)+body(-92,150,38)+flat("M-12-90h24v36h-24Z","#7a2a2a",.6)+rroof(-88,238,28);};
const pine=()=>line("M0 0C-6-40 10-70-4-120M-2-78Q24-86 34-96M-3-100Q-24-104-34-114",ink,9)+line("M0 0C-6-40 10-70-4-120M-2-78Q24-86 34-96M-3-100Q-24-104-34-114","#7a5a48",4.5)+
  [[-34,-116,32,11],[30,-98,30,10],[-4,-128,28,10],[-8,-142,18,7],[44,-84,18,7],[-46,-104,18,7]].map(([x,y,rx,ry])=>ell(x,y,rx,ry,"#2f6650")+flat(`M${x-rx*.7} ${y-ry*.2}Q${x} ${y-ry} ${x+rx*.6} ${y-ry*.3}`,"#4f8a6a",.8)).join("");
const swallow=()=>path("M0-12Q-22-30-48-14Q-30-12-14 2ZM0-12Q22-30 48-14Q30-12 14 2Z",red)+ell(0,-2,8,16,butter)+path("M-6 12-16 40 0 26 16 40 6 12Z",red)+circ(-3,-10,1.5,ink)+circ(3,-10,1.5,ink)+line("M-36-18Q-24-22-14-12M36-18Q24-22 14-12",butter,2);
const diamond=()=>path("M0-24 18 0 0 30-18 0Z",butter)+line("M0-24V30M-18 0H18",ink,1.4,.5)+flat("M0-24 18 0H0Z",rose)+
  line("M0 30Q-10 48 4 62T-2 96",ink,1.4,.7)+[[ -3,46],[3,64],[0,82]].map(([x,y])=>flat(`M${x-6} ${y-4}L${x+6} ${y+4}V${y-4}L${x-6} ${y+4}Z`,red)).join("");

S.add("hero-zh-3",()=>hero([[0,"#232d5c"],[.42,"#4a4d88"],[.66,"#b2768f"],[.84,"#f4b36c"]],
  dots([[70,56],[190,112],[330,60],[460,40],[700,36],[880,52],[1150,46],[260,186,1.2]])+star(140,90,1.2)+star(400,72,.8)+star(1060,30,.7)+
  glow(990,250,34,"#ffd98a")+cloud(120,170,1.2,white,.08)+cloud(940,140,.9,white,.12)+cloud(640,190,.6,white,.12)+
  flat("M0 290Q120 272 240 282T480 280Q560 262 640 276T820 270T1000 280T1200 268V320H0Z","#6c5d8a",.9)+
  [[470,294,16],[500,288,20],[540,294,15],[1000,286,20],[1040,280,24],[1080,290,18],[1130,282,22],[1180,288,20]].map(([x,y,r])=>circ(x,y,r,"#3d5f5a")).join("")+
  path("M-5 300Q300 288 600 300T1205 296V405H-5Z","#557a5a")+
  flat("M420 400Q560 360 620 336H860Q920 360 1060 400Z","#cdbfa8",.55)+
  layer(740,336,1,temple())+
  layer(1130,346,1.15,pine())+layer(470,322,.8,pine())+
  path("M-5 368Q300 352 620 366T1205 360V405H-5Z","#46694c")+
  line("M560 108Q500 260 420 420M1060 94Q1100 260 1150 420",ivory,1.2,.5)+
  layer(560,100,1,swallow())+layer(1060,80,.8,diamond())+
  path("M300 380q10-16 20 0m520-6q10-16 20 0m180 8q10-14 20 0","none","#7fae84")));

/* ---------- Jiangnan water town at evening ---------- */
const wall="#eef0ec";
/* Whitewashed canal house: wooden lit shopfront below, window above, black tiled roofs, stepped gable walls. */
const house=(w,h,far)=>{const m=h*.46;let o=rect(0,-h,w,h,wall,2);
  if(!far){const n=Math.max(2,Math.round(w/42)),pw=(w-12)/n;let d="";for(let i=0;i<n;i++)d+=`M${(10+i*pw).toFixed(1)} ${-m+8}h${(pw-8).toFixed(1)}v${(m-14).toFixed(1)}h${(8-pw).toFixed(1)}Z`;
    o+=rect(6,-m,w-12,m,wood,2)+flat(d,warm,.9)+roof(w/2,-m+3,w+14,12,tile);}
  o+=rect(w*.36,-h*.86,w*.28,h*.24,wood,2)+flat(`M${w*.36+4} ${-h*.86+4}h${w*.28-8}v${h*.24-8}h${8-w*.28}Z`,warm,far?.6:.85)+roof(w/2,-h+4,w+20,far?14:18,tile,7);
  for(const x of[-6,w-14])o+=rect(x,-h-26,20,30,wall,2)+path(`M${x-4} ${-h-24}Q${x+10} ${-h-28} ${x+25} ${-h-33}V${-h-27}Q${x+10} ${-h-22} ${x-4} ${-h-18}Z`,tile);
  return o;};
const arch="M590 304Q650 240 700 240T810 304H746A46 46 0 0 0 654 304Z";
const bridge=()=>flat("M654 304A46 46 0 0 1 746 304Z","#26405f")+path(arch,"#d9d1c2")+
  line([0,1,2,3,4,5,6].map(i=>{const a=Math.PI*(1+(i+.5)/7),c=Math.cos(a),s=Math.sin(a);return`M${(700+c*46).toFixed(1)} ${(304+s*46).toFixed(1)}L${(700+c*58).toFixed(1)} ${(304+s*58).toFixed(1)}`;}).join(""),ink,1.4,.4)+
  path("M594 296Q650 232 700 232T806 296")+dash("M606 286Q652 236 700 236T794 286",ink,2,"2 10");
const wupeng=()=>path("M-46-8Q-46-40-14-40Q8-40 8-8Z",tile)+path("M2-8Q2-34 28-34Q50-34 50-8Z",tile)+line("M-38-12Q-34-34-14-34M10-12Q12-28 28-28",white,1.3,.3)+
  path("M-88-20Q-60 8 0 8Q60 8 90-22L80-14Q50-4 0-4Q-56-4-80-14Z","#a06a44")+line("M70-10 112-74",ink,4)+line("M70-10 112-74","#c99a66",2)+lantern(-62,-26,.32,24);
const willow=()=>{let d="";for(let i=0;i<13;i++){const x=(i-6)*9,y=-118+Math.abs(i-6)*7,l=84+(i*29)%34;d+=`M${x} ${y}Q${x*2.2} ${y-6} ${x*2.3} ${y+l}`;}
  return line("M0 0C-6-40 8-80-2-116M0-60Q18-80 26-100",ink,9)+line("M0 0C-6-40 8-80-2-116M0-60Q18-80 26-100","#6e5260",4.5)+
    `<ellipse cx="0" cy="-86" rx="64" ry="40" fill="#5c9a62" opacity=".35"/>`+dash(d,"#2f5d3a",5,"7 3")+dash(d,"#9fd07e",2.6,"7 3");};

S.add("hero-zh-4",()=>hero([[0,"#1a2a4c"],[.44,"#36557f"],[.68,"#9089ad"],[.86,"#f3b089"]],
  dots([[70,60],[200,112],[340,62],[470,104],[600,44],[760,36],[1120,40],[260,190,1.2]])+star(140,94,1.2)+star(420,60,.8)+star(1040,150,.7)+
  glow(960,96,22,"#fff1c8")+cloud(110,170,1.2,white,.08)+cloud(560,120,.8,white,.1)+
  flat("M300 300Q420 268 540 280T780 270T1000 276T1210 266V304H300Z","#6f7aa0",.7)+
  layer(640,298,.62,house(70,56,1))+layer(712,296,.6,house(64,60,1))+
    path("M-5 304H1205V405H-5Z","#2d4f74","none")+
  `<g transform="translate(0 608) scale(1 -1)" opacity=".28">${path(arch,"#d9d1c2","none")}</g>`+line("M654 304A46 46 0 0 0 746 304",ivory,2,.35)+
  [[380,96,84],[470,120,104],[1060,150,100],[934,136,118],[812,128,96]].map(([x,w,h])=>flat(`M${x} 308h${w}v${h*.45}h${-w}Z`,wall,.1)+layer(x,302,1,house(w,h))).join("")+
  layer(604,302,1,willow())+rect(-10,300,600,8,"#9a958f",1)+rect(806,300,410,8,"#9a958f",1)+bridge()+
  [846,900,968,1020,1094,1150].map(x=>lantern(x,x<930?220:x<1050?198:216,.4,16)).join("")+
  [[846,330],[968,320],[1094,330],[1150,334]].map(([x,y])=>refl(x,y,12,"#f08a7a",3,.5)).join("")+refl(700,330,30,warm,3,.3)+
  dash("M330 352h50M600 384h60M840 372h40M1000 388h50M430 330h40",ivory,2,"16 8",.25)+
  layer(536,366,1.12,wupeng())+line("M446 372Q536 384 626 370",ivory,2,.18)));
})();
