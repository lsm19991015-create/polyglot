(()=>{"use strict";
/* More Korean hero banners: Gyeongbokgung autumn, Namsan/Han River summer day, Boseong tea fields morning, Seorak temple in snow. Flat-ink style as scenes-hero-ko.js. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,butter,ivory,lilac,mint,rose,white,rect,circ,path,layer,star,person}=S.kit;
const slate="#3d4766",stoneC="#b8ab94",wallC="#eadcbf",red="#c8553d",tile="#4a5270";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-kob-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
/* curved eave roof: cx, base y, width, height */
const eave=(cx,yb,w,h,fill,top)=>{const L=cx-w/2,Rr=cx+w/2,t=top||w*.22;
  return path(`M${L-6} ${yb-h*.3}Q${L+w*.06} ${yb+2} ${L+w*.18} ${yb}H${Rr-w*.18}Q${Rr-w*.06} ${yb+2} ${Rr+6} ${yb-h*.3}Q${Rr-w*.1} ${yb-h*.5} ${cx+t} ${yb-h}H${cx-t}Q${L+w*.1} ${yb-h*.5} ${L-6} ${yb-h*.3}Z`,fill)+
   line(R(Math.floor(w/16),i=>{const x=L+w*.16+i*16;return x<Rr-w*.14?`M${x} ${yb-3}V${yb-h*.6}`:"";}),white,1.2,.2);};
const colonnade=(x,yb,w,h,n)=>rect(x,yb-h,w,h,wallC,2)+R(n+1,i=>rect(x+i*w/n-3,yb-h,6,h,red,1))+R(n,i=>rect(x+i*w/n+8,yb-h+12,w/n-16,h-22,"#7a5a3e",1)+line(`M${x+i*w/n+w/n/2} ${yb-h+12}v${h-22}`,ink,1,.4));
const ginkgo=(x,y,s,c1,c2)=>layer(x,y,s,path("M-5 0 -4-60H4L5 0Z","#6e4a3a")+circ(0,-92,44,c1)+circ(-34,-72,28,c2)+circ(34,-72,28,c2)+circ(0,-112,30,c2)+
  R(10,i=>`<path d="M${-40+(i*29)%80} ${-120+(i*37)%70}l5 8 5-8Z" fill="${white}" opacity=".35" stroke="none"/>`));

/* ---------- hero-ko-5: Gyeongbokgung throne hall with autumn ginkgo, clear afternoon ---------- */
const leaves=a=>a.map(([x,y,r])=>`<path d="M${x} ${y}q4-9 8 0-4 4-8 0Z" fill="#f2c94c" stroke="none" transform="rotate(${r} ${x} ${y})"/>`).join("");
S.add("hero-ko-5",()=>hero([[0,"#6fa8d8"],[.5,"#b5d6ea"],[.78,"#f6e3b8"]],
  cloud(100,70,1.2,white,.55)+cloud(430,130,.8,white,.5)+cloud(760,50,1,white,.6)+
  flat("M0 250Q120 150 270 210T520 190Q640 140 780 210T1200 170V300H0Z","#7b8fb4",.75)+
  flat("M560 250Q700 120 860 190Q1000 110 1200 200V300H560Z","#6a7ea6",.7)+
  flat("M0 290H1200V400H0Z","#d9c9a4")+
  /* platform tiers */
  rect(640,298,500,22,"#d7d0c0",3)+rect(620,318,540,22,"#cfc7b4",3)+
  line(R(24,i=>`M${650+i*21} 298v22`),ink,1,.25)+line(R(26,i=>`M${630+i*21} 318v22`),ink,1,.25)+
  /* main hall */
  colonnade(700,298,380,72,6)+eave(890,226,440,30,tile,150)+
  colonnade(740,196,300,50,5)+eave(890,148,360,50,tile,60)+
  line("M690 224Q710 230 726 222M1054 224Q1070 230 1090 222",ink,2)+
  rect(884,100,12,6,"#e0b84a",2)+path("M820 104H960","none",ink)+
  /* stairs */
  path("M850 340H930L944 392H836Z","#e6dfcf")+line("M860 340 850 392M900 340V392M920 340 930 392",ink,1.2,.4)+
  /* ginkgo trees */
  ginkgo(1150,340,1.25,"#f2c94c","#e9a93a")+ginkgo(610,340,1.1,"#f4d25a","#e9a93a")+ginkgo(1020,392,.8,"#f2c94c","#f0b840")+
  leaves([[760,372,20],[820,384,-30],[980,376,40],[700,390,10],[1080,382,-20],[900,396,60],[640,372,-40]])+
  flat("M0 392Q200 384 460 394V400H0Z","#c9b88e")+
  ""));

/* ---------- hero-ko-6: Namsan hill, tower and Han River in summer daylight ---------- */
const bld=(x,w,h,c)=>rect(x,300-h,w,h+6,c,2)+R(Math.floor(h/18),j=>R(Math.floor((w-8)/12),i=>`<rect x="${x+6+i*12}" y="${300-h+8+j*18}" width="6" height="8" fill="#e9f3ff" opacity=".75" stroke="none"/>`));
const tower=()=>path("M-6 0 -3-120H3L6 0Z","#e6e3dc")+rect(-20,-170,40,14,"#e6e3dc",5)+rect(-16,-158,32,40,"#f2d28b",6)+rect(-30,-130,60,10,"#e6e3dc",4)+path("M-3-170 0-230 3-170Z","#e6e3dc")+
  line("M-14-150h28M-14-140h28",ink,1.2,.4);
const bridge=y=>{const x0=40,x1=680,W=x1-x0;return rect(x0,y,W,8,"#d9dcef",2)+R(9,i=>rect(x0+30+i*70,y+8,8,32,"#9aa3c4",1))+line(`M${x0} ${y}Q${x0+W/2} ${y-120} ${x1} ${y}`,ink,2.6)+
  line(R(15,i=>{const x=x0+22+i*40,t=(x-x0)/W;return `M${x} ${y}V${(y-480*t*(1-t)*.5).toFixed(1)}`;}),"#c9cbe6",1.2,.8);};
S.add("hero-ko-6",()=>hero([[0,"#4a9ee0"],[.5,"#9cd2f0"],[.74,"#dff0e8"]],
  glow(180,76,26,"#fff4c0")+cloud(300,60,1.1,white,.8)+cloud(600,120,.8,white,.7)+cloud(980,50,1.1,white,.8)+
  flat("M0 300V230Q200 200 380 240T700 220V300Z","#9bb4c9",.7)+
  bld(420,40,70,"#a3b6cc")+bld(468,36,100,"#b4c3d8")+bld(512,50,60,"#a3b6cc")+bld(570,34,90,"#b4c3d8")+
  /* Namsan hill */
  flat("M640 300Q700 230 790 170Q880 130 990 150Q1090 170 1200 230V300Z","#4f9a5e")+
  flat("M640 300Q700 250 780 214Q860 190 920 210Q870 250 800 300Z","#3f8a52",.6)+
  R(12,i=>layer(730+i*42,262+(i%4)*14,1,circ(0,0,13+(i%3)*2,i%2?"#3f8a52":"#5aa86a")))+
  layer(960,152,.55,tower())+
  /* river & shore */
  flat("M0 300H1200V400H0Z","#5bb0e0")+line("M60 330h80M300 350h110M520 322h70M700 366h120M900 330h90M1050 380h80",white,2.2,.5)+
  bridge(300)+
  flat("M0 380Q300 372 640 384T1200 372V400H0Z","#8cc07a")+
  layer(1090,386,1,path("M0 0V-30","none",ink)+path("M-28-30Q0-58 28-30Z",rose)+line("M-10-38Q0-50 10-38",white,1.5))+
  R(8,i=>layer(80+i*100,392,.8,path("M0 0V-18","none","#6e4a3a")+circ(0,-30,14,i%2?"#3f8a52":"#5aa86a")))+
  ""));

/* ---------- hero-ko-7: Boseong tea terraces on a misty summer morning ---------- */
const terrace=(y,amp,col,hi)=>{const d=`M0 ${y}Q300 ${y-amp} 640 ${y}T1200 ${y-amp*.4}V400H0Z`;return flat(d,col)+line(`M0 ${y}Q300 ${y-amp} 640 ${y}T1200 ${y-amp*.4}`,hi,2.6,.8);};
const rows=(y,amp,n,c)=>R(n,i=>{const k=i/n;return line(`M${i*1200/n-40} ${y+16}Q${300+i*60} ${y-amp+16+(i%3)*2} ${700+i*30} ${y+16}`,c,1.2,.35);});
S.add("hero-ko-7",()=>hero([[0,"#8fd0c8"],[.45,"#d6efd0"],[.72,"#fbefc0"]],
  glow(900,110,30,"#fff6c8")+cloud(160,80,1.1,white,.6)+cloud(500,50,.9,white,.5)+cloud(1020,60,.7,white,.6)+
  flat("M0 220Q150 130 300 200T580 170Q760 100 940 190T1200 150V300H0Z","#8fb7a8",.75)+
  flat("M0 250Q200 190 420 240T820 220Q1020 180 1200 230V300H0Z","#6fa592",.8)+
  flat("M0 270H1200V300H0Z","#ffffff",.35)+
  terrace(272,26,"#6cb85c","#b9e08a")+
  terrace(312,32,"#4fa04e","#a6d57c")+
  terrace(352,38,"#3f8a46","#8ec770")+
  R(6,i=>line(`M${i*210-30} ${290+(i%2)*4}q120-30 260 0`,"#2e6e3c",1.4,.4))+
  R(5,i=>line(`M${i*260-60} ${330+(i%2)*3}q150-34 320 0`,"#2e6e3c",1.4,.4))+
  R(5,i=>line(`M${i*260-60} ${372+(i%2)*3}q150-38 320 0`,"#2e6e3c",1.4,.4))+
  /* cedar trees on ridge */
  R(9,i=>{const x=640+i*62,y=262+((i*17)%14)+(i>5?-8:0),s=1+(i%3)*.15;return layer(x,y,s,path("M-3 0V-12","none","#6e4a3a")+path("M-14-10 0-58 14-10Z","#2f6e46")+path("M-11-30 0-70 11-30Z","#357a4e"));})+
  /* path and farmers' hut */
  path("M880 400Q900 352 960 322Q1010 300 1060 290L1074 296Q1030 312 990 336Q950 366 960 400Z","#d9c08c")+
  rect(1050,232,70,46,wallC,2)+eave(1085,236,96,26,"#a5685a",24)+rect(1072,248,22,30,"#7a5a3e",2)+
  person(884,300,.7,"#f4c9ab")+
  ""));

/* ---------- hero-ko-8: Seorak mountain temple in snow, evening ---------- */
const flake=n=>R(n,i=>`<circle cx="${(i*97)%1200}" cy="${(i*53)%380}" r="${1.4+(i%3)*.7}" fill="${white}" opacity=".85" stroke="none"/>`);
const pagoda=()=>R(3,i=>{const y=-i*42,w=64-i*14;return rect(-w/2+8,y-34,w-16,34,wallC,2)+eave(0,y-30,w+40,18,tile,12)+path(`M${-w/2-14} ${y-36}Q0 ${y-48} ${w/2+14} ${y-36}Q0 ${y-42} ${-w/2-14} ${y-36}Z`,white,"none");})+path("M0-136V-176","none",ink)+circ(0,-164,5,butter);
S.add("hero-ko-8",()=>hero([[0,"#2a3a68"],[.45,"#6a78a8"],[.7,"#e8b8a0"],[.85,"#f6d9b0"]],
  dots([[80,50],[220,100],[420,60],[640,40]])+star(160,80,1)+star(520,110,.7)+
  flat("M0 260 120 150 200 210 300 110 420 230 520 170 640 250V300H0Z","#7a82ae",.75)+
  /* main peak, snow capped */
  flat("M560 300 760 110 840 170 940 70 1100 210 1200 140V300Z","#8a90b8")+
  flat("M940 70 905 108 930 100 950 132 975 102 1000 124 985 98 1030 150 1100 210 1010 190 970 110Z",white,.9)+
  flat("M760 110 735 142 760 134 782 160 800 136 820 150 840 170Z",white,.9)+
  line("M860 190 900 240M1010 190 1050 250",ink,1.4,.25)+
  flat("M600 300Q760 240 920 284T1200 270V400H600Z","#e9eef6")+
  flat("M0 330Q300 300 600 330T1200 316V400H0Z","#f4f6fb")+
  R(10,i=>layer(640+i*54,300+((i*13)%20)-(i>5?20:0),1,path("M-3 0V-10","none","#6e4a3a")+path("M-12-8 0-48 12-8Z","#2a5a50")+path("M-12-26 0-48 12-26Z",white,"none")))+
  /* temple hall */
  rect(720,300,320,18,"#d7d0c0",3)+colonnade(750,300,260,50,5)+
  eave(880,252,320,34,tile,70)+path("M726 232Q880 214 1034 232Q1000 226 880 218Q760 226 726 232Z",white,"none")+
  line("M736 244Q748 248 760 242M1000 244Q1012 248 1024 242",white,3,.6)+
  /* lanterns */
  R(4,i=>layer(790+i*66,282,1,path("M0 0V8","none",ink)+rect(-6,8,12,16,"#ff9a5c",4)+glow(0,16,6,"#ffb878")))+
  layer(1130,350,1,pagoda())+
  /* snowy ground + path */
  path("M820 318H940L990 400H760Z","#dfe5f0")+line("M850 320 820 400M910 320 940 400",ink,1,.25)+
  person(850,312,.75,"#e8736b")+
  flake(70)+
  ""));
})();
