(()=>{"use strict";
/* Daytime home pictures, two for each language (…-9 a winter day, …-10 any day): original fixed artwork in the
   studio-scenes.js style, so that people who study by day see more than the same one or two. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,butter,ivory,white,rect,circ,path,layer,person}=S.kit;let uid=0;
const hero=(stops,draw)=>{const id="kotoba-day-sky-"+(++uid);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" width="1200" height="400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/><g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${draw}</g></svg>`;};
const flat=(d,f,o)=>`<path d="${d}" fill="${f}"${o?` opacity="${o}"`:""}/>`,line=(d,c=ink,w=2.3,o)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o?` stroke-opacity="${o}"`:""}/>`;
const cloud=(x,y,s,o=.8)=>layer(x,y,s,`<g fill="#fff" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const sun=(x,y,r=26)=>`<circle cx="${x}" cy="${y}" r="${r*2}" fill="#fff3bf" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff0b0"/>`;
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const fall=R(46,i=>`<circle cx="${(i*157+40)%1200}" cy="${(i*83+20)%330}" r="${1.6+i%3*.7}" fill="#fff" opacity=".9"/>`);
/* A fir with snow on it, foot at x, y. */
const fir=(x,y,s,snow=1)=>layer(x,y,s,rect(-4,-14,8,14,"#6e4a3a",1)+[[0,34,40],[26,28,36],[50,21,32]].map(([b,w,h])=>path(`M${-w} ${-12-b}L0 ${-12-b-h}L${w} ${-12-b}Z`,"#3c6f5c")+(snow?flat(`M${-w*.45} ${-12-b-h*.55}L0 ${-12-b-h}L${w*.45} ${-12-b-h*.55}Q0 ${-12-b-h*.35} ${-w*.45} ${-12-b-h*.55}Z`,"#fff"):"")).join(""));
const tree=(x,y,s,c="#6ea873",d="#5b9465")=>layer(x,y,s,path("M-6 0-4-58H4L6 0Z","#7a5644")+circ(0,-92,38,c)+circ(-30,-70,25,d)+circ(30,-70,25,d));
const snowman=(x,y,s,hat="#3a4652",scarf="#d8583f")=>layer(x,y,s,circ(0,-26,28,"#fff")+circ(0,-68,19,"#fff")+rect(-19,-90,38,6,hat,2)+rect(-12,-110,24,21,hat,2)+path("M-17-54Q0-46 17-54V-48Q0-40-17-48Z",scarf)+rect(8,-50,8,22,scarf,2)+circ(-6,-71,1.8,ink)+circ(6,-71,1.8,ink)+path("M0-67 13-63 0-61Z","#f0913c")+circ(0,-34,2.2,ink)+circ(0,-22,2.2,ink)+line("M-26-36-46-54M26-36 46-54","#7a5644",3));
const awning=(x,y,w,a,b)=>{const n=Math.round(w/20);return R(n,i=>path(`M${x+i*w/n} ${y}h${w/n}v24q${-w/n/2} 13 ${-w/n} 0Z`,i%2?a:b));};
const win=(x,y,w,h,c="#cfe4ee")=>rect(x,y,w,h,c,1)+line(`M${x+w/2} ${y}v${h}M${x} ${y+h/2}h${w}`,ink,1.4);

/* ---------- ja-9: an inn with an open-air hot spring, snow, clear day ---------- */
S.add("hero-ja-9",()=>hero([[0,"#8cc0e6"],[.6,"#d6ebf5"],[1,"#eef6fa"]],
 cloud(110,60,1.2)+cloud(470,40,.9)+cloud(900,56,1.1)+
 flat("M0 262 180 128 300 214 430 96 600 238 760 140 930 250 1200 150V320H0Z","#a9c0d8")+flat("M430 96 388 136 416 130 436 148 456 128 482 142Z","#fff")+flat("M180 128 144 156 172 150 190 164 218 156Z","#fff")+flat("M760 140 724 164 752 160 772 172 800 164Z","#fff")+
 flat("M0 276Q300 236 620 266T1200 250V405H0Z","#fff")+line("M0 276Q300 236 620 266T1200 250",ink,2.3)+
 fir(300,300,1.1)+fir(1120,296,1.35)+fir(220,306,.8)+
 /* inn */
 rect(690,196,330,104,"#c49a72",2)+rect(690,196,330,16,"#8a6248",1)+R(5,i=>rect(704+i*62,222,48,56,"#fbeecb",1)+line(`M${728+i*62} 222v56M${704+i*62} 250h48`,"#8a6248",1.6))+rect(690,288,330,12,"#8a6248",1)+
 path("M656 200 742 128H968L1054 200Z","#6a5a5e")+flat("M668 190 742 128H968L1042 190Q960 176 900 184T780 182 668 190Z","#fff")+line("M668 190Q720 176 780 182T900 184 1042 190",ink,1.6)+
 rect(836,232,46,46,"#3d5a80",1)+`<path d="M848 262q-6-9 0-18M859 262q-6-9 0-18M870 262q-6-9 0-18" fill="none" stroke="#fff" stroke-width="2.2"/>`+
 /* spring */
 path("M400 366Q400 316 540 316T684 362Q690 398 540 398T400 366Z","#8fd0d2")+R(11,i=>{const t=i/10*Math.PI;return circ(542-Math.cos(t)*144,360-Math.sin(t)*42,15+i%3*3,["#9aa3a8","#b2babd","#8a949a"][i%3]);})+
 line("M470 300q-12-18 0-36t0-36M540 292q-12-18 0-36t0-36M610 300q-12-18 0-36t0-36","#fff",5,.85)+
 circ(500,346,13,"#f4c9ab")+path("M488 340Q500 324 512 340Z","#5a4650")+rect(490,328,20,6,"#fff",2)+circ(580,350,13,"#f4c9ab")+path("M568 344Q580 328 592 344Z","#3f3a46")+rect(570,332,20,6,"#fff",2)+
 snowman(1080,368,.95,"#3d5a80")+fall));

/* ---------- ja-10: an Okinawan beach ---------- */
const palm=(x,y,s,f=1)=>layer(x,y,s,`<g transform="scale(${f} 1)">`+path("M-7 0Q10-70 34-130L44-126Q22-66 8 0Z","#a87a54")+line("M-1-30 11-27M6-56 19-52M15-84 28-79","#7a5644",1.6)+["M38-130Q-10-170-48-126Q0-146 38-130Z","M38-130Q6-196-40-176Q14-176 38-130Z","M38-130Q60-196 110-172Q62-172 38-130Z","M38-130Q92-164 124-116Q82-142 38-130Z"].map(d=>path(d,"#4f9a68")).join("")+circ(34,-122,7,"#7a5644")+circ(46,-120,7,"#8a6248")+`</g>`);
S.add("hero-ja-10",()=>hero([[0,"#4fb3e0"],[.55,"#b6e4f0"],[.7,"#def4f2"]],
 sun(180,84,28)+cloud(330,70,1.1)+cloud(760,46,1)+cloud(1010,96,.8)+
 flat("M0 214H1200V330H0Z","#2f9fc0")+flat("M0 262H1200V340H0Z","#52c1cc")+flat("M0 300Q300 286 620 306T1200 292V345H0Z","#8fdcd6")+
 path("M500 216Q560 170 640 176T780 216Z","#6fae8a")+line("M60 240h70M260 250h90M420 236h60M860 246h80M1040 238h70","#fff",2,.7)+
 path("M372 250H462L448 270H386Z","#c8553d")+line("M416 250V188")+path("M420 190V242H462Z","#fff")+path("M412 200V242H382Z",butter)+
 path("M0 340Q320 306 660 330T1200 308V405H0Z","#f3deb0")+line("M0 334Q320 300 660 324T1200 302","#fff",5,.9)+
 palm(1010,372,1.3)+palm(1120,366,1.05,-1)+
 line("M800 372V300",ink,3)+path("M738 312Q800 256 862 312Q846 304 831 312Q816 304 800 312Q784 304 769 312Q754 304 738 312Z","#e8604a")+path("M769 312Q776 272 800 262Q824 272 831 312Q816 304 800 312Q784 304 769 312Z","#fff")+
 path("M690 390 716 366H784L758 390Z","#7ab6cf")+line("M702 379H770","#fff",3)+
 layer(560,372,1,path("M0-14 5-4 16-4 7 3 11 14 0 7-11 14-7 3-16-4-5-4Z","#f0913c"))+layer(640,386,1,path("M-13 5Q0-16 13 5Q0 11-13 5Z","#f4a9aa")+line("M0-7V7M-5-5-7 6M5-5 7 6",ink,1.3))+
 layer(330,366,1,`<ellipse cx="0" cy="0" rx="26" ry="16" fill="#6a9a6e" stroke="${ink}"/>`+path("M-12-8-4 0-12 8M12-8 4 0 12 8M-4 0H4","none",ink)+circ(33,-3,8,"#9cc48e")+`<ellipse cx="-16" cy="15" rx="8" ry="4" fill="#9cc48e" stroke="${ink}"/><ellipse cx="16" cy="15" rx="8" ry="4" fill="#9cc48e" stroke="${ink}"/>`+circ(36,-5,1.4,ink))));

/* ---------- ko-9: a ski slope in Gangwon, sunny ---------- */
S.add("hero-ko-9",()=>hero([[0,"#6fb0e4"],[.65,"#cfe7f5"],[1,"#eff7fb"]],
 sun(250,70,24)+cloud(380,60,1)+cloud(760,34,.9)+
 flat("M0 250 220 150 380 230 560 120 760 240 1200 130V330H0Z","#a3bdd8")+flat("M560 120 520 146 548 142 566 158 590 144 612 152Z","#fff")+
 path("M300 405Q520 330 700 210Q800 130 960 118Q1090 116 1200 150V405Z","#fff")+flat("M700 405Q820 320 960 118Q1090 116 1200 150V405Z","#eaf3f9")+
 flat("M0 330Q200 300 420 352L300 405H0Z","#fff")+line("M0 330Q200 300 420 352")+
 fir(90,350,1.1)+fir(170,340,.85)+fir(1140,240,1.05)+fir(1070,214,.8)+fir(1165,330,1.2)+
 /* lift */
 line("M420 172 1010 74",ink,2.3)+line("M560 330V146M546 146H574M860 200V96M846 96H874","#5a6570",5)+
 [[480,162],[660,132],[770,114],[945,85]].map(([x,y],i)=>line(`M${x} ${y}v26`)+rect(x-17,y+44,34,7,["#d8583f","#3d6f9e"][i%2],3)+line(`M${x-15} ${y+26}h30v20`)+(i%2?"":circ(x-6,y+27,6,"#f4c9ab")+rect(x-12,y+32,12,13,"#e8a33d",3))).join("")+
 /* skiers */
 layer(800,300,1,line("M-34 18 30 2","#d8583f",4)+person(0,-14,.42,"#3d6f9e")+line("M16-16 34 6M-14-14-26 14","#5a6570",2.4))+layer(960,250,.8,line("M-34 18 30 2","#3d6f9e",4)+person(0,-14,.42,"#e8a33d")+line("M16-16 34 6M-14-14-26 14","#5a6570",2.4))+
 line("M640 330Q720 300 776 316M700 356Q820 320 936 266","#bcd3e2",3)+
 snowman(420,390,1,"#3d6f9e","#3f8a6a")+
 /* lodge */
 rect(180,306,120,58,"#b98058",2)+path("M164 310 240 256 316 310Z","#6e4a3a")+flat("M176 302 240 256 304 302Q262 292 240 296T176 302Z","#fff")+win(196,322,30,24,"#fbe3a0")+rect(250,320,28,44,"#7a5644",1)));

/* ---------- ko-10: a traditional market ---------- */
const crate=(x,y,w,c,n,r=8)=>R(n,i=>circ(x+r+3+i*(w-2*r-6)/(n-1),y-4,r,c))+R(n-1,i=>circ(x+r+8+i*(w-2*r-6)/(n-1),y-14,r,c))+rect(x,y-2,w,22,"#c99a6a",2)+line(`M${x} ${y+9}h${w}`,"#8a6248",1.4);
const cabbage=(x,y)=>circ(x,y,12,"#8fc06a")+circ(x,y-2,7,"#d6ebae")+line(`M${x} ${y+9}V${y-7}`,"#fff",1.6);
const fish=(x,y)=>path(`M${x-18} ${y}Q${x-4} ${y-11} ${x+12} ${y}L${x+20} ${y-7}V${y+7}L${x+12} ${y}Q${x-4} ${y+11} ${x-18} ${y}Z`,"#8fb0c6")+circ(x-9,y-2,1.5,ink);
S.add("hero-ko-10",()=>hero([[0,"#8fcdea"],[.6,"#dff1f2"],[1,"#fdf3dc"]],
 cloud(90,50,1.1)+cloud(520,34,1)+cloud(980,48,.9)+
 rect(0,150,190,190,"#e3cfae",1)+rect(190,120,170,220,"#d9b48c",1)+rect(1010,130,190,210,"#dcc7a6",1)+win(30,176,44,40)+win(110,176,44,40)+win(214,146,42,42)+win(290,146,42,42)+win(1034,156,44,42)+win(1120,156,44,42)+
 rect(360,170,650,170,"#efe0c2",1)+path("M340 176 390 118H980L1030 176Z","#4a5270")+line(R(38,i=>`M${396+i*15.4} 122 ${372+i*16.6} 172`),"#fff",1.1,.25)+
 rect(590,130,200,34,"#f6ecd2",3)+`<text x="690" y="155" text-anchor="middle" font-family="Pretendard Variable, sans-serif" font-size="23" font-weight="800" fill="#b4452f" stroke="none">전통 시장</text>`+
 R(4,i=>rect(376+i*158,206,140,96,["#f8efdb","#e9dcc0"][i%2],1))+
 awning(370,196,150,"#d8583f","#fff")+awning(530,196,150,"#3f8a6a","#fff")+awning(690,196,150,"#3d6f9e","#fff")+awning(850,196,150,"#e8a33d","#fff")+
 flat("M0 340H1200V405H0Z","#d9c3a0")+line("M0 340H1200")+line("M120 372h90M420 384h120M760 376h90M1000 388h110","#b89c74",2)+
 crate(380,306,60,"#d8432f",4)+crate(446,306,66,"#f0913c",4)+
 R(3,i=>cabbage(556+i*40,296))+rect(538,306,132,22,"#c99a6a",2)+line("M538 317h132","#8a6248",1.4)+
 rect(698,298,134,30,"#eef4f7",2)+fish(724,308)+fish(770,310)+fish(812,307)+
 rect(860,300,130,28,"#c99a6a",2)+R(4,i=>`<ellipse cx="${878+i*31}" cy="296" rx="13" ry="8" fill="${["#fff","#f4a9aa","#a9cf9a","#fff"][i]}" stroke="${ink}"/>`)+
 person(470,262,.42,"#8fc06a")+person(765,262,.42,"#e8a33d")+person(300,322,.62,"#3d6f9e")+person(646,330,.6,"#f4a9aa")+rect(674,350,22,18,"#c99a6a",3)+line("M677 350q8-14 16 0")));

/* ---------- en-9: a Vermont village in the snow ---------- */
S.add("hero-en-9",()=>hero([[0,"#86bde4"],[.6,"#d9ecf6"],[1,"#f1f7fa"]],
 cloud(80,60,1.2)+cloud(620,36,1)+cloud(1010,70,.9)+
 flat("M0 240Q180 150 360 214T700 190T1000 206T1200 170V320H0Z","#9fb7cf")+flat("M0 270Q240 210 480 254T900 240T1200 236V330H0Z","#dbe8f0")+
 path("M0 304Q300 262 640 292T1200 276V405H0Z","#fff")+
 /* church */
 rect(620,206,96,92,"#fff",1)+path("M610 210 668 164 726 210Z","#5b6b80")+rect(648,138,40,60,"#fff",1)+path("M642 140 668 66 694 140Z","#5b6b80")+line("M668 66V48M661 55h14")+circ(668,166,9,"#fbe3a0")+rect(656,262,24,36,"#8a5a44",10)+win(630,228,17,26,"#fbe3a0")+win(689,228,17,26,"#fbe3a0")+
 /* barn */
 rect(860,224,170,92,"#b8412f",1)+path("M846 228 880 176 945 146 1010 176 1044 228Z","#6a4a4a")+flat("M852 218 880 176 945 146 1010 176 1038 218Q990 206 945 212T852 218Z","#fff")+rect(918,250,54,66,"#d8583f",1)+line("M918 250 972 316M972 250 918 316","#fff",3)+rect(918,250,54,66,"none",1)+win(932,186,26,24,"#fbe3a0")+
 line(R(9,i=>`M${1060+i*18} 330V298`)+"M1052 306H1200M1052 318H1200","#7a5644",3.4)+
 fir(520,310,1.2)+fir(470,318,.85)+fir(800,310,.95)+fir(120,330,1.3)+fir(210,336,1)+
 snowman(400,382,1.15)+
 /* sled */
 layer(720,372,1,person(-4,-34,.44,"#3f8a6a")+rect(-34,-8,68,8,"#d8583f",3)+line("M-38 8H34Q50 8 50-6M-22 0V8M20 0V8","#7a5644",3.4))+layer(300,356,1,"")+line("M560 396Q640 380 676 380M760 380Q860 376 960 392","#cfe0ea",3)+fall));

/* ---------- en-10: a park on a sunny day ---------- */
const duck=(x,y,f=1)=>layer(x,y,1,`<g transform="scale(${f} 1)">`+path("M-22 0Q-16 12 4 12T24 0L12 2Q2-8-8 0Z","#fff")+circ(-16,-10,8,"#3f7a5e")+path("M-24-10-34-7-24-5Z","#f0913c")+circ(-18,-12,1.4,ink)+`</g>`);
S.add("hero-en-10",()=>hero([[0,"#7cc4ea"],[.6,"#cdeaf2"],[1,"#f6f6df"]],
 sun(150,78,26)+cloud(290,60,1.1)+cloud(640,36,1)+cloud(980,64,1.1)+
 R(9,i=>rect(30+i*58,190-(i*37)%50,44,90+(i*37)%50,["#b9c9d8","#a9bccf"][i%2],1))+
 flat("M0 254Q300 226 620 250T1200 236V405H0Z","#8cc47e")+line("M0 254Q300 226 620 250T1200 236")+flat("M0 300Q400 270 760 300T1200 284V405H0Z","#a3d28c")+
 tree(560,284,1.35)+tree(1100,280,1.6,"#7db57c","#66a06c")+tree(90,300,1.1)+tree(980,272,1)+
 /* pond */
 path("M130 366Q150 318 330 318T520 360Q510 398 320 398T130 366Z","#7cc6dc")+line("M200 350h50M380 372h60M300 338h40","#fff",2,.7)+duck(270,358)+duck(400,346,-1)+
 /* bench */
 rect(640,300,130,9,"#b98058",3)+rect(640,316,130,9,"#b98058",3)+rect(632,336,146,10,"#c99a6a",3)+line("M650 346V368M760 346V368M650 300V340M760 300V340",ink,4)+
 person(705,312,.5,"#d8583f")+
 /* bicycle */
 layer(880,340,1,circ(-34,0,23,"none")+circ(34,0,23,"none")+line("M-34 0-12-34H22L0 0H-34M-12-34 0 0M22-34 34 0M-18-40H-4M22-34 18-48H32","#3d6f9e",4))+
 /* dog and ball */
 layer(590,372,1,rect(-24,-22,44,20,"#d9a66a",9)+line("M-18-4V8M-8-4V8M8-4V8M16-4V8",ink,4)+circ(24,-26,12,"#d9a66a")+path("M18-36 12-24 22-28Z","#a87a48")+circ(28,-28,1.6,ink)+circ(35,-23,2.4,ink)+line("M-24-18-36-30",ink,4))+circ(500,380,0,"none")+circ(654,384,9,"#e8604a")+
 /* picnic */
 path("M900 392 950 366H1090L1050 396Z","#e8604a")+line("M925 379H1070M960 366 930 392M1000 366 975 394M1040 366 1015 395","#fff",2.4)+rect(980,352,42,26,"#c99a6a",4)+line("M984 352Q1001 326 1018 352M980 363h42","#7a5644",2.4)));

/* ---------- zh-9: Harbin, ice buildings on a winter day ---------- */
const ice=(x,y,w,h,c="#a9dcee")=>rect(x,y-h,w,h,c,1)+line(R(Math.floor(h/18),i=>`M${x} ${y-12-i*18}h${w}`)+R(Math.floor(w/26),i=>`M${x+18+i*26} ${y-h}V${y}`),"#fff",1.3,.7)+flat(`M${x+3} ${y-h+3}h${w*.22}V${y-3}h${-w*.22}Z`,"#fff",.35);
S.add("hero-zh-9",()=>hero([[0,"#6fb4e2"],[.6,"#d3eaf6"],[1,"#f0f8fc"]],
 cloud(90,64,1.2)+cloud(420,40,.9)+cloud(1000,50,1)+
 flat("M0 262Q280 226 600 256T1200 240V405H0Z","#dcebf4")+
 fir(140,320,1.15)+fir(230,326,.85)+fir(1140,310,1.2)+
 /* castle of ice */
 ice(610,316,300,84)+ice(640,232,60,54,"#b9e4f2")+ice(820,232,60,54,"#b9e4f2")+ice(716,232,88,88,"#9fd4ea")+
 path("M632 178 670 118 708 178Z","#7cc0de")+path("M812 178 850 118 888 178Z","#7cc0de")+path("M706 144 760 62 814 144Z","#7cc0de")+line("M760 62V38")+path("M760 38 788 46 760 54Z","#d8432f")+
 path("M730 316V270Q760 236 790 270V316Z","#5aa6cc")+R(5,i=>rect(612+i*62,222,26,12,"#c9ebf6",1))+rect(650,190,40,14,"#e9f7fc",1)+rect(830,190,40,14,"#e9f7fc",1)+
 path("M0 330Q320 296 640 316T1200 306V405H0Z","#fff")+
 /* lanterns on a line */
 line("M330 120Q440 176 560 132")+[[380,143],[446,155],[512,146]].map(([x,y])=>line(`M${x} ${y}v8`)+`<ellipse cx="${x}" cy="${y+22}" rx="16" ry="14" fill="#d8432f" stroke="${ink}"/>`+rect(x-8,y+6,16,4,butter,1)+rect(x-8,y+34,16,4,butter,1)+line(`M${x} ${y+38}v9`,"#e0a53a",3)).join("")+line("M330 330V112M560 320V126","#7a5644",5)+
 snowman(440,384,1.1,"#3a4652","#d8432f")+person(960,326,.66,"#d8432f")+person(1010,336,.54,"#e8a33d")+
 /* sugar-coated haws */
 layer(1046,350,1,line("M0 14V-52","#c99a6a",3)+R(4,i=>circ(0,-46+i*15,8,"#d8322c")+`<circle cx="-3" cy="${-49+i*15}" r="2" fill="#fff" opacity=".8"/>`))+fall));

/* ---------- zh-10: a Beijing hutong in the morning ---------- */
S.add("hero-zh-10",()=>hero([[0,"#8fcbe8"],[.6,"#dcf0f2"],[1,"#fdf4df"]],
 sun(130,74,24)+cloud(250,54,1)+cloud(620,30,.9)+cloud(1000,50,1)+
 tree(470,250,1.9,"#79b07a","#669c6c")+tree(960,250,1.6)+
 rect(0,196,1200,150,"#a9a8a4",1)+line(R(7,i=>`M0 ${214+i*19}H1200`)+R(48,i=>`M${i*50+(i%2)*25} ${196+(i%7)*19}v19`),"#8d8c88",1.2,.6)+
 path("M-10 200 6 172H1194L1210 200Z","#5b6068")+line(R(60,i=>`M${10+i*20} 175 ${4+i*20.4} 197`),"#fff",1.2,.25)+
 /* gate */
 path("M610 178 640 128H820L850 178Z","#4c525c")+line(R(9,i=>`M${648+i*21} 132 ${636+i*23.5} 174`),"#fff",1.2,.3)+rect(630,178,200,168,"#8f8e8a",1)+rect(656,186,148,14,"#2f7a68",1)+rect(660,204,140,142,"#b8322a",1)+line("M730 204V346")+R(3,i=>R(2,j=>circ(678+i*18,228+j*20,3,butter)+circ(746+i*18,228+j*20,3,butter)))+circ(716,286,6,butter)+circ(744,286,6,butter)+
 rect(640,346,180,12,"#c8c4ba",1)+
 [[622,214],[838,214]].map(([x,y])=>line(`M${x} ${y-16}v8`)+`<ellipse cx="${x}" cy="${y+6}" rx="16" ry="15" fill="#d8432f" stroke="${ink}"/>`+rect(x-8,y-12,16,4,butter,1)+rect(x-8,y+19,16,4,butter,1)+line(`M${x} ${y+23}v10`,"#e0a53a",3)).join("")+
 win(140,238,70,56,"#cfe4ee")+win(260,238,70,56,"#cfe4ee")+
 flat("M0 346H1200V405H0Z","#d8d0c0")+line("M0 346H640M820 346H1200")+line("M80 376h110M480 386h140M880 380h120","#bab09c",2)+
 /* bicycle */
 layer(470,346,1.1,circ(-34,0,23,"none")+circ(34,0,23,"none")+line("M-34 0-12-34H22L0 0H-34M-12-34 0 0M22-34 34 0M-18-40H-4M22-34 18-48H32","#3f8a6a",4)+rect(26,-54,20,14,"#c99a6a",2))+
 /* bun stall */
 rect(930,300,170,58,"#c99a6a",2)+line("M930 328h170","#8a6248",1.6)+line("M944 300V236M1086 300V236",ink,4)+awning(926,222,178,"#d8583f","#fff")+rect(956,280,56,20,"#e6c48e",3)+rect(956,264,56,18,"#e6c48e",3)+R(3,i=>circ(1034+i*20,292,9,"#fff"))+line("M970 256q-7-9 0-18t0-16M996 256q-7-9 0-18t0-16","#fff",4,.9)+person(1040,264,.42,"#fff")+
 /* cat */
 layer(300,170,1,`<ellipse cx="0" cy="-10" rx="20" ry="12" fill="#e8a33d" stroke="${ink}"/>`+circ(20,-20,10,"#e8a33d")+path("M13-27 14-38 21-30ZM22-30 29-37 29-26Z","#e8a33d")+circ(23,-21,1.4,ink)+line("M-18-12Q-40-14-36-34","#e8a33d",5)+line("M-18-12Q-40-14-36-34",ink,1.2))+
 person(870,342,.56,"#3d6f9e")));
})();
