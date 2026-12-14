(()=>{"use strict";
/* Extra Korean hero banners: Bukchon hanok alley, Busan Gwangan bridge night, Jeju spring. Same flat-ink style as scenes-heroes.js. */
const S=globalThis.KotobaScene;if(!S?.kit)return;
const {ink,butter,ivory,lilac,mint,rose,white,rect,circ,path,layer,star}=S.kit;
const slate="#3d4766",stoneC="#b8ab94",paper="#ffd98a",wallC="#eadcbf",yellow="#f2c94c",basalt="#5a5f6c";
let uid=0;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${body}</svg>`;
const G=s=>`<g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const hero=(stops,draw)=>{const id="kotoba-hero-ko2-sky-"+(++uid);
  return svg(1200,400,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`+G(draw));};
const flat=(d,fill,op)=>`<path d="${d}" fill="${fill}"${op?` opacity="${op}"`:""}/>`;
const line=(d,c,w,op)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${op?` stroke-opacity="${op}"`:""}/>`;
const dots=a=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="${ivory}" opacity=".7"/>`).join("");
const glow=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r*2.1}" fill="${c}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${c}" opacity=".18"/>`+circ(x,y,r,c,"none");
const cloud=(x,y,s,c,o)=>layer(x,y,s,`<g fill="${c}" opacity="${o}"><rect x="0" y="10" width="120" height="22" rx="11"/><circle cx="38" cy="13" r="16"/><circle cx="66" cy="9" r="20"/><circle cx="92" cy="17" r="13"/></g>`);
const roof=(cx,yb,w,h,fill,tiles)=>{const L=cx-w/2,R=cx+w/2;let o=path(`M${L} ${yb-h*.34}Q${L+w*.08} ${yb} ${L+w*.2} ${yb}H${R-w*.2}Q${R-w*.08} ${yb} ${R} ${yb-h*.34}Q${R-w*.14} ${yb-h*.46} ${R-w*.25} ${yb-h}H${L+w*.25}Q${L+w*.14} ${yb-h*.46} ${L} ${yb-h*.34}Z`,fill);
  if(tiles){let d="";for(let x=L+w*.23;x<R-w*.22;x+=tiles)d+=`M${x.toFixed(1)} ${yb-2}V${yb-h+3}`;o+=line(d,white,1.3,.22);}return o;};
const ridge=(cx,y,w)=>line(`M${cx-w/2-4} ${y+4}Q${cx-w/2} ${y-1} ${cx-w/2+8} ${y-1}H${cx+w/2-8}Q${cx+w/2} ${y-1} ${cx+w/2+4} ${y+4}`,ink,5);
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");

/* ---------- hero-ko-2: Bukchon hanok alley at dusk ---------- */
const house=(cx,yb,w)=>{const a=w*.38;
  return rect(cx-a,yb-48,a*2,48,wallC,2)+rect(cx-a,yb-16,a*2,16,stoneC,2)+line(`M${cx-a+8} ${yb-8}h${a*.5}m8 0h${a*.5}m8 0h${a*.5}m8 0h${a*.3}`,ink,1.2,.3)+
    rect(cx-a*.8,yb-42,a*.64,22,paper,2)+rect(cx+a*.16,yb-42,a*.64,22,paper,2)+
    line(`M${cx-a*.48} ${yb-42}v22M${cx+a*.48} ${yb-42}v22M${cx-a*.8} ${yb-31}h${a*.64}M${cx+a*.16} ${yb-31}h${a*.64}`,"#a0703f",1.3)+
    path(`M${cx-a} ${yb-16}V${yb-48}M${cx} ${yb-16}V${yb-48}M${cx+a} ${yb-16}V${yb-48}`,"none","#6e4a3a")+
    roof(cx,yb-44,w,32,slate,8)+ridge(cx,yb-76,w*.5);};
const gy=x=>300-(x-430)*.13;
const skyline=()=>flat("M380 262V212h34v-40h30v50h26v-70h40v86h22v-34h36v18h28v-62h34v80h30v-46h26v30h40v-96h34v104h26v-38h34v-54h30v76h28v-30h40v-78h26v48h36v-22h30v68h40V262Z","#6f6f9e",.5)+
  dots([[456,160,1.2],[512,190,1.2],[664,178,1.2],[808,140,1.2],[878,170,1.2],[1004,150,1.2],[1094,180,1.2],[1150,200,1.2]]);
S.add("hero-ko-2",()=>hero([[0,"#1b2546"],[.36,"#3b3f72"],[.56,"#8a6a96"],[.72,"#eaa07e"]],
  dots([[80,60],[210,118],[340,64],[500,96],[640,52],[780,92],[1150,44],[300,190,1.2]])+star(150,100,1)+star(980,70,.8)+star(560,140,.6)+
  glow(1060,86,16,"#fff1c8")+cloud(120,170,1.1,white,.08)+cloud(700,110,.8,white,.1)+
  skyline()+
  flat("M0 318Q260 306 420 302L1200 196V400H0Z","#2e3558")+
  [1150,1010,870,730,590,460].map(x=>house(x,gy(x),170)).join("")+
  [1220,1080,940,800,660,520].map(x=>house(x,gy(x)+58,190)).join("")+
  path(`M400 ${gy(400)+58}L1200 ${gy(1200)+58}V${gy(1200)+86}L400 ${gy(400)+86}Z`,"#a99a8a")+
  line(R(26,i=>{const x=420+i*31;return `M${x} ${(gy(x)+60).toFixed(1)}l-3 24`;}),ink,1.2,.3)+
  [600,860,1120].map(x=>{const y=gy(x)+78;return path(`M${x} ${y}V${y-40}`,"none",ink)+glow(x,y-46,9,paper)+rect(x-6,y-53,12,14,paper,3);}).join("")+
  path(`M380 ${gy(380)+86}L1200 ${gy(1200)+86}V${gy(1200)+122}L380 ${gy(380)+122}Z`,stoneC)+
  line(R(16,i=>{const x=400+i*52;return `M${x} ${(gy(x)+98).toFixed(1)}h24M${x+26} ${(gy(x)+110).toFixed(1)}h24`;}),ink,1.2,.3)+
  path(`M372 ${gy(372)+92}L1208 ${gy(1208)+82}V${gy(1208)+72}L372 ${gy(372)+82}Z`,slate)+
  line(R(28,i=>{const x=380+i*30;return `M${x} ${(gy(x)+88).toFixed(1)}l2-8`;}),white,1.2,.25)+
  flat(`M380 ${gy(380)+123}L1200 ${gy(1200)+123}V400H380Z`,"#2a3152")+
  [1170,990,820].map(x=>house(x,gy(x)+200,200)).join("")+
  path("M0 372Q200 362 380 374V400H0Z","#232a47")));

/* ---------- hero-ko-3: Busan, Gwangan bridge at night ---------- */
const cab=(x0,y0,cx,cy,x1,y1,t)=>[(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1,(1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1];
const span=(a,lt)=>{let h="",l="";for(let i=1;i<20;i++){const[x,y]=cab(...a,i/20);if(y<255)h+=`M${x.toFixed(1)} ${y.toFixed(1)}V258`;
  l+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${lt[i%3]}"/>`;}
  return line(h,"#c9cbe6",1.2,.6)+line(`M${a[0]} ${a[1]}Q${a[2]} ${a[3]} ${a[4]} ${a[5]}`,ink,3.4)+l;};
const pylon=x=>path(`M${x-9} 330 ${x-6} 150H${x+6}L${x+9} 330Z`,"#d9dcef")+rect(x-11,170,22,6,"#d9dcef",2)+rect(x-11,214,22,6,"#d9dcef",2)+circ(x,146,3,rose);
const towers=()=>{let o="";for(const[x,w,h]of[[880,34,150],[920,30,112],[985,40,184],[1032,30,128],[1070,44,214],[1120,34,168],[1160,40,200],[1196,30,140]]){
  o+=rect(x,262-h,w,h+8,"#38427a",3);for(let y=262-h+12;y<255;y+=16)for(let k=7;k<w-6;k+=10)if((x+y+k)%3)o+=`<rect x="${x+k}" y="${y}" width="4" height="6" fill="${butter}" opacity=".7"/>`;}return o;};
S.add("hero-ko-3",()=>hero([[0,"#111a3a"],[.45,"#222f66"],[.64,"#3f4a86"],[.7,"#8e6f9c"]],
  dots([[70,60],[200,120],[330,58],[470,100],[600,46],[720,120],[860,52],[1150,40],[260,190,1.2]])+star(140,96,1.1)+star(420,150,.7)+star(760,70,.8)+
  glow(760,84,24,"#fff1c8")+cloud(110,170,1.2,white,.07)+cloud(1080,140,.7,white,.1)+
  flat("M0 262Q120 220 240 232T460 210Q560 200 640 230T840 222V262Z","#2c3566")+
  towers()+
  flat("M0 262H1200V400H0Z","#1b2852")+
  line(R(7,i=>`M${720+i*4} ${284+i*8}h${80-i*8}`),"#fff1c8",3,.5)+
  line("M380 298h60M520 310h50M700 296h70M860 318h40M240 304h40M1080 350h50",white,2,.15)+
  pylon(620)+pylon(900)+
  span([300,258,470,248,620,150],[butter,lilac,mint])+span([620,150,760,290,900,150],[butter,lilac,mint])+span([900,150,1060,250,1220,256],[butter,lilac,mint])+
  rect(290,254,940,8,"#e4e6f4",2)+rect(290,266,940,7,"#c9cbe6",2)+
  R(10,i=>rect(330+i*90,273,8,32,"#8f93b8",1))+
  line(R(9,i=>`M${340+i*100} ${300+(i%2)*6}h24`),butter,2.4,.45)+line(R(6,i=>`M${620+i*0} ${300+i*10}v6M900 ${300+i*10}v6`),"#d9dcef",3,.3)+
  path("M0 400V346Q300 330 600 340T1200 326V400Z","#c7a483")+
  line("M0 346Q300 330 600 340T1200 326",white,4,.55)+line("M40 366q20-6 40 0M700 360q24-6 48 0M1000 352q20-6 40 0",ink,1.4,.25)+
  layer(1000,368,1,path("M0 0V-44","none",ink)+path("M-34-38Q0-62 34-38Z",rose)+path("M-12-41Q0-58 12-41",lilac,"none"))+
  layer(560,372,1,path("M-14 0V-40","none",ink)+path("M-30-34Q-14-54 2-34Z",mint))));

/* ---------- hero-ko-4: Jeju spring, Hallasan, canola, stone walls, dol hareubang ---------- */
const wall=pts=>{let o="";for(let s=0;s<pts.length-1;s++){const[x0,y0]=pts[s],[x1,y1]=pts[s+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0)/13);
  for(let i=0;i<n;i++)for(const k of[0,1]){const t=(i+k*.5)/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t-k*6.5;o+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(4.4+((i+k)%3)*.9)*(1-k*.2)}" ry="${3.6+(i%2)*.7}" fill="${basalt}" stroke="${ink}" stroke-width="1"/>`;}}return o;};
const canola=(x0,x1,y0,y1,n)=>R(n,i=>{const x=x0+((i*137)%(x1-x0)),y=y0+((i*61)%(y1-y0));return `<circle cx="${x}" cy="${y}" r="${2+(i%3)}" fill="#ffe680" opacity=".85"/>`;});
const hareubang=()=>{const g="#767b86";
  return rect(-30,-10,60,12,"#5a5e68",4)+path("M-25-10V-62Q-26-72-20-74H20Q26-72 25-62V-10Z",g)+
    path("M-22-70Q-27-104 0-106Q27-104 22-70Z",g)+path("M-25-98Q-26-128 0-130Q26-128 25-98Q0-92-25-98Z",g)+path("M-25-98Q0-104 25-98","none",ink)+
    circ(-9,-88,6,"#8a8e98")+circ(9,-88,6,"#8a8e98")+circ(-9,-88,1.8,ink,"none")+circ(9,-88,1.8,ink,"none")+
    path("M-5-84Q-9-72 0-70Q9-72 5-84",g)+path("M-7-64Q0-61 7-64","none",ink)+
    path("M-25-52Q-8-36 12-46","none",ink)+path("M25-38Q8-22-12-28","none",ink)+
    R(14,i=>`<circle cx="${-18+(i*13)%36}" cy="${-20-(i*23)%96}" r="1.3" fill="${ink}" opacity=".3"/>`);};
S.add("hero-ko-4",()=>hero([[0,"#26375d"],[.4,"#476796"],[.62,"#9ca6c6"],[.78,"#f2c391"]],
  dots([[80,60],[220,110],[360,56],[520,92],[700,48],[1160,52]])+star(150,96,1)+star(640,120,.7)+star(1000,64,.8)+
  glow(1120,120,20,"#ffe7b0")+cloud(140,150,1.1,white,.1)+cloud(520,120,.9,white,.14)+cloud(1020,170,.7,white,.16)+
  flat("M0 262H700V400H0Z","#3f6f99")+line("M60 284h70M220 300h90M120 330h60M360 290h60M300 352h80",white,2,.2)+
    path("M470 300Q640 236 740 188Q796 160 836 152L862 150Q878 160 900 160Q922 160 938 150L964 152Q1004 160 1060 188Q1160 236 1320 300Z","#5d8592")+
  flat("M938 150 964 152Q1004 160 1060 188Q1160 236 1320 300H1040Q1000 220 938 150Z","#4b7080",.8)+
  path("M836 152 862 150Q878 160 900 160Q922 160 938 150L964 152Q972 160 950 166Q900 174 850 166Q828 160 836 152Z","#9cbcb4")+
  line("M780 190Q770 220 790 250M880 180 870 236M990 190Q1010 220 1000 260",ink,1.6,.3)+
  path("M640 300Q690 262 740 300ZM1060 296Q1110 250 1170 296Z","#557f6c")+
  path("M396 400Q410 330 470 308Q600 284 760 292T1200 280V400Z","#4f8a5c")+line("M392 396Q406 330 466 306",white,3,.4)+flat("M780 300Q900 290 1000 298L960 318Q860 322 790 318Z","#62a06a")+
  path("M470 400Q560 326 760 324T1200 316V400Z",yellow)+canola(500,1200,330,398,110)+line("M520 380q30-18 60-20m80 30q40-24 90-26m200 26q50-22 120-24","#d9a830",2,.6)+
  path("M640 400Q760 360 1200 352V400Z","#f7d660")+canola(700,1200,364,398,40)+
  wall([[470,328],[600,318],[760,322],[960,316],[1200,312]])+wall([[640,372],[800,356],[1000,350],[1200,346]])+
  wall([[760,322],[820,340]])+wall([[1200,280],[1000,296],[800,300]])+
  layer(700,374,1.08,hareubang())+
  ""));
})();
