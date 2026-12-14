(()=>{"use strict";
/* Extra Japanese hero banners (hero-ja-2..4): original fixed artwork in the studio-scenes.js style. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,butter,ivory,white,rect,circ,path,layer,star}=S.kit;
const verm="#e0573f",stone="#c9c2b4",bark="#6e5260",glowY="#ffd27a";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-ja2-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const roof=(cx,yb,w,h,fill)=>{const L=cx-w/2,R=cx+w/2;return path(`M${L} ${yb-h*.34}Q${L+w*.08} ${yb} ${L+w*.2} ${yb}H${R-w*.2}Q${R-w*.08} ${yb} ${R} ${yb-h*.34}Q${R-w*.14} ${yb-h*.46} ${R-w*.25} ${yb-h}H${L+w*.25}Q${L+w*.14} ${yb-h*.46} ${L} ${yb-h*.34}Z`,fill);};
const puff=(a,fill)=>a.map(([x,y,r])=>circ(x,y,r,fill)).join("")+a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r-1.5}" fill="${fill}"/>`).join("");
const birds=a=>a.map(([x,y,s])=>layer(x,y,s,path("M-10 0q5-6 10 0q5-6 10 0"))).join("");
const f1=n=>n.toFixed(1);

/* ---------- hero-ja-2: torii tunnel among autumn maples ---------- */
const gate=()=>path("M-40 0-37-130H-25L-23 0Z",verm)+path("M23 0 25-130H37L40 0Z",verm)+rect(-41,-12,19,12,ink,2)+rect(22,-12,19,12,ink,2)+
  rect(-54,-108,108,10,verm,2)+path("M-60-128Q0-122 60-128V-138Q0-132-60-138Z",verm)+path("M-70-150Q-36-139 0-139T70-150L66-138Q34-130 0-130T-66-138Z",ink);
const tunnel=()=>{let o="",fl=[],fr=[];
  for(let i=13;i>=0;i--){const k=1.3*Math.pow(.79,i),t=k/1.3,x=785-105*t+38*Math.sin(i*.45)*(1-t),y=242+140*t;
    fl.unshift([x-40*k,y]);fr.unshift([x+40*k,y]);o+=layer(f1(x),f1(y),f1(k*100)/100,gate());}
  const pts=fl.concat(fr.reverse()).map(([x,y])=>f1(x)+" "+f1(y)).join("L");
  return flat("M"+pts+"Z","#8d7f86")+flat("M"+pts+"Z","#3a2c3c",.35)+o;};
const hillGates=pts=>{let o="";for(let j=0;j<pts.length-1;j++){const [a,b,ka]=pts[j],[c,d,kb]=pts[j+1];
  for(let t=0;t<1;t+=.12){const k=ka+(kb-ka)*t;o+=layer(f1(a+(c-a)*t),f1(b+(d-b)*t),f1(k*100)/100,gate());}}return o;};
const leaf=(x,y,r,c)=>`<path d="M0-7 2-2 7-3 3 1 5 6 0 3-5 6-3 1-7-3-2-2Z" fill="${c}" transform="translate(${x} ${y}) rotate(${r})"/>`;
const maple=(x,y,a,c1,c2)=>line(`M${x} ${y}V${y-60}`,ink,11)+line(`M${x} ${y}V${y-60}`,bark,6)+puff(a.map(([dx,dy,r])=>[x+dx,y+dy,r]),c1)+
  a.slice(0,3).map(([dx,dy,r])=>`<circle cx="${x+dx-r*.25}" cy="${y+dy-r*.3}" r="${r*.5}" fill="${c2}" opacity=".7"/>`).join("");
const fox=()=>rect(-24,-30,48,30,stone,4)+rect(-28,-36,56,8,"#b3ab9c",3)+
  path("M10-40C32-44 38-76 26-100C34-74 22-58 6-56Z",stone)+path("M-14-36C-20-56-12-74-2-80H10C18-64 20-50 16-36Z",stone)+
  path("M-6-76-24-86-8-92-6-108 2-96 8-110 12-92Q16-82 10-76Z",stone)+path("M-8-78Q2-66 14-76L12-68Q2-60-8-70Z",red2)+path("M-8-90h4");
const red2="#c8452f";

S.add("hero-ja-2",()=>hero([[0,"#1f2246"],[.42,"#41356a"],[.7,"#8d5576"],[.9,"#e8936a"]],
  dots([[70,60],[210,120],[330,52],[460,96],[560,40],[690,70],[1010,40],[1170,90],[280,190,1.2]])+star(150,96,1.1)+star(620,120,.7)+star(880,60,.9)+
  glow(900,170,26,"#ffc98a")+cloud(120,170,1.2,white,.07)+cloud(520,150,.8,white,.1)+cloud(980,120,.7,white,.12)+
  flat("M0 290Q160 262 330 276T640 250Q780 200 900 196T1200 150V400H0Z","#4a3150")+
  flat("M620 400Q760 230 900 214Q1020 196 1080 168Q1150 138 1200 150V400Z","#5b3848")+
  hillGates([[1150,168,.17],[1060,186,.2],[1000,214,.24]])+
  puff([[1188,150,20],[1150,176,16],[1100,180,14],[1040,198,18],[990,226,16],[950,232,14]],"#a7493f")+
  flat("M0 322Q200 300 420 312T700 300V400H0Z","#3b2a40")+
  maple(560,300,[[0,-84,34],[-34,-62,26],[30,-58,28],[-6,-46,24],[-60,-40,18],[52,-30,18]],"#c8452f","#f08a3c")+
  tunnel()+
  maple(985,330,[[0,-110,40],[-44,-84,30],[40,-82,34],[0,-70,30],[-72,-60,22],[78,-56,24],[-30,-40,20],[36,-40,22]],"#e8703c","#f6b44a")+
  maple(1150,360,[[0,-150,46],[-42,-118,34],[40,-112,36],[0,-96,34],[-70,-84,24],[60,-70,30],[-30,-64,24],[30,-58,22]],"#d8503a","#f39a3e")+
  path("M840 400Q900 368 1000 364T1200 354V400Z","#3a2836")+
  layer(890,388,.95,fox())+layer(530,384,.8,`<g transform="scale(-1 1)">${fox()}</g>`)+
  [[650,120,20,"#f08a3c"],[720,80,-30,"#e8703c"],[860,250,40,"#f6b44a"],[470,200,10,"#e8703c"],[940,120,-15,"#f6b44a"],[1080,250,35,"#f08a3c"],[600,230,-40,"#f6b44a"],[380,250,25,"#e8703c"],[790,150,60,"#f6b44a"]].map(a=>leaf(...a)).join("")));

/* ---------- hero-ja-3: great torii in the sea at sunset ---------- */
const seaTorii=()=>{let o="";for(const m of[-1,1])o+=path(`M${m*98} 0 ${m*96}-112H${m*88}L${m*86} 0Z`,verm)+rect(m>0?52:-104,-100,52,9,verm,2)+rect(m>0?52:-104,-64,52,8,verm,2)+
    path(`M${m*108}-112Q${m*92}-124 ${m*80}-112Z`,ink)+rect(m>0?82:-104,-10,22,10,ink,2);
  return o+path("M-62 0-58-200H-44L-40 0Z",verm)+path("M40 0 44-200H58L62 0Z",verm)+rect(-66,-14,30,14,ink,2)+rect(36,-14,30,14,ink,2)+
    rect(-96,-162,192,12,verm,2)+rect(-6,-198,12,36,verm,1)+rect(-14,-196,28,30,"#3a3350",3)+rect(-9,-191,18,20,"none",2,butter)+
    path("M-96-198Q0-190 96-198V-210Q0-202-96-210Z",verm)+path("M-122-236Q-60-216 0-216T122-236L113-218Q56-204 0-204T-113-218Z",ink);};
const corridor=()=>{let o=rect(0,62,300,9,"#8a5a44",2);
  for(let x=6;x<300;x+=24)o+=path(`M${x} 71v26`,"none","#5a3e3a")+rect(x-3,20,7,42,verm,1);
  o+=line("M0 44H300",ink,5)+line("M0 44H300",ivory,2.4)+roof(150,22,330,24,"#6a5262");
  o+=rect(150,-14,110,36,ivory,2)+[166,196,226,254].map(x=>rect(x-3,-14,7,36,verm,1)).join("")+roof(205,-12,180,44,"#6a5262")+line("M135-56H275",ink,5);
  return o+[40,100,190,250].map(x=>circ(x,32,5,glowY)).join("");};

S.add("hero-ja-3",()=>hero([[0,"#1c2550"],[.36,"#3f4380"],[.56,"#9a5f86"],[.68,"#f0956c"]],
  dots([[60,50],[190,110],[320,60],[450,40],[560,110],[680,50],[1060,44],[1150,100],[260,170,1.2]])+star(140,90,1.1)+star(400,130,.7)+star(980,60,.9)+
  cloud(100,150,1.3,white,.07)+cloud(480,190,.9,"#ffd7b0",.14)+cloud(1000,150,1,"#ffd7b0",.16)+
  glow(890,262,34,"#ffcf7a")+
  flat("M820 272Q880 214 960 224Q1040 176 1120 206Q1170 192 1200 200V272Z","#5a4272")+
  flat("M470 272Q520 248 560 254Q600 240 660 272Z","#4a3866")+flat("M1000 272Q1030 258 1060 272Z","#4a3866")+
  flat("M0 270H1200V400H0Z","#a56a86")+flat("M0 290Q300 284 600 290T1200 288V400H0Z","#76598a")+flat("M0 330Q300 322 600 330T1200 326V400H0Z","#4d4476")+
  line("M846 280h88M862 292h56M830 304h40m30 0h40M856 318h70",glowY,3,.55)+
  `<g transform="translate(720 352) scale(1 -.5)" opacity=".28">${seaTorii()}</g>`+
  line("M560 372h70m60 0h120m50 0h60M600 388h90m80 0h110M640 360h40m80 0h60",ivory,2,.35)+
  layer(720,352,1,seaTorii())+
  line("M640 354q20-6 40 0M760 354q20-6 40 0M584 356q14-4 28 0M828 356q14-4 28 0",ivory,2,.6)+
  `<g transform="translate(940 380) scale(1 -.3)" opacity=".22">${corridor()}</g>`+layer(940,282,1,corridor())+
  birds([[860,132,1],[890,118,.8],[915,140,.7],[560,150,.7],[1060,110,.6]])));

/* ---------- hero-ja-4: snowy gassho-zukuri village at blue hour ---------- */
const snowC="#f2f5fc",thatch="#9b7a55",wood="#5d4238";
const gassho=()=>flat("M-60-60L0-170 60-60Z",glowY,.08)+
  path("M75-34 75 0 160-10V-44Z",wood)+rect(92,-30,18,14,glowY,2)+rect(124,-34,18,14,glowY,2)+
  path("M0-170 92-184 174-44 82-30Z",thatch)+path("M0-170 92-184 166-58Q150-48 136-56Q118-46 102-54Q90-44 76-46Z",snowC)+
  path("M0-170-84-30H84Z",thatch)+path("M0-156-64-36H64Z",wood)+
  [[-12,-122],[-30,-92],[6,-92],[-46,-62],[-14,-62],[18,-62]].map(([x,y])=>rect(x,y,22,16,glowY,2)).join("")+
  path("M0-176-90-28-80-24 0-160 80-24 90-28Z",snowC)+
  rect(-76,-36,152,36,"#d9cfc0",2)+rect(-62,-28,34,20,glowY,2)+rect(-14,-28,22,28,"#4a3a46",2)+rect(24,-28,38,20,glowY,2)+
  path("M-45-28v20M43-28v20","none","#c9a560")+flat("M-96 4Q0-14 180-4V8H-96Z",snowC);
const fir=(x,y,s)=>layer(x,y,s,path("M0-90-22-40H22ZM0-70-30-14H30Z","#2d4660")+path("M0-90-10-68Q0-62 10-68ZM-22-40Q0-32 20-42M-28-16Q0-6 28-16","none",snowC)+rect(-4,-14,8,14,bark,1));
const flakes=()=>{let o="";for(let i=0;i<70;i++)o+=`<circle cx="${(i*197+31)%1200}" cy="${(i*89+17)%380+6}" r="${1.2+(i%3)*.7}" fill="${white}" opacity="${.5+(i%4)*.12}"/>`;return o;};

S.add("hero-ja-4",()=>hero([[0,"#121c3a"],[.48,"#22346a"],[.74,"#46578f"],[.9,"#7f86ba"]],
  dots([[70,50],[200,104],[340,44],[470,90],[600,40],[730,84],[860,30],[1000,60],[1140,120],[260,170,1.2]])+star(150,80,1.1)+star(520,130,.7)+star(1080,40,.9)+
  glow(980,96,22,"#f4f1dc")+cloud(160,150,1.2,white,.06)+cloud(640,110,.8,white,.08)+
  path("M340 286 470 176 530 214 650 104 740 186 840 128 960 226 1060 150 1200 236V300H340Z","#6b7cb0")+
  path("M650 104 690 146 670 152 652 140 630 160 612 150 600 150ZM840 128 880 168 860 172 842 160 826 172 808 160ZM1060 150 1098 186 1080 188 1064 178 1048 188 1030 176ZM470 176 500 202 484 204 470 196 456 204 448 196Z",snowC)+
  flat("M650 104 740 186 700 300H660Q690 200 650 104ZM840 128 960 226 920 300H880Q900 200 840 128Z","#55669c",.7)+
  flat("M0 292Q200 274 420 286T820 276T1200 270V400H0Z","#c7d3ea")+
  [520,560,600,800,836,1180,1150,440].map((x,i)=>fir(x,288-(i%3)*4,.5+(i%2)*.12)).join("")+
  path("M0 316Q260 296 520 308T1000 300T1200 296V400H0Z","#dfe7f5")+
  layer(1040,308,.62,gassho())+layer(860,330,.82,gassho())+layer(560,326,.55,gassho())+
  fir(1170,352,.9)+fir(746,360,.7)+
  layer(660,368,1,gassho())+
  path("M0 372Q300 356 600 372T1200 366V400H0Z",snowC)+
  flakes()));
})();
