(()=>{"use strict";
/* Level pictures for the roadmap cards and textbook covers: one landmark per level, from gentle to grand.
   ids: level-ja-N5…N1, level-ko-1…6, level-en-A1…C1, level-zh-1…6. Drawn in a 400×300 (4:3) frame that is
   cropped to fill its box, so every subject sits in the middle band (y ≈ 70–230). No outlines, no text.
   Each render gets its own gradient ids, so the same picture can appear twice on one page. */
const S=globalThis.KotobaScene;if(!S?.add)return;
let uid=0,D=[],P="",N=0,M={};
const f=v=>Math.round(v*10)/10,F=Math.round;
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const id=()=>P+(N++);
const o=v=>v==null?"":` opacity="${v}"`;
const st=a=>a.map(([k,c,x])=>`<stop offset="${k}" stop-color="${c}"${x==null?"":` stop-opacity="${x}"`}/>`).join("");
/* Gradients: vertical (or horizontal) linear, and a soft radial glow. */
const def=(k,m)=>M[k]||(M[k]=(i=>(D.push(m(i)),`url(#${i})`))(id()));
const lin=(a,h)=>def(a+h,i=>`<linearGradient id="${i}"${h?' x2="1"':' x2="0" y2="1"'}>${st(a)}</linearGradient>`);
const rad=a=>def("r"+a,i=>`<radialGradient id="${i}">${st(a)}</radialGradient>`);
const pic=draw=>{const keep=[D,P,N,M];D=[];M={};P="klv"+(++uid)+"-";N=0;const body=draw();
 const out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%"><defs>${D.join("")}<filter id="${P}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.55"/></filter></defs>${body}<rect width="400" height="300" filter="url(#${P}n)" opacity=".14"/></svg>`;
 [D,P,N,M]=keep;return out;};
/* Shapes. */
const pa=(d,c,a)=>`<path d="${d}" fill="${c}"${o(a)}/>`;
const re=(x,y,w,h,c,a)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"${o(a)}/>`;
const ci=(x,y,r,c,a)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"${o(a)}/>`;
const el=(x,y,rx,ry,c,a)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}"${o(a)}/>`;
const ln=(d,c,w,a)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${a==null?"":` stroke-opacity="${a}"`}/>`;
const grp=(m,a,t)=>`<g${t?` transform="${t}"`:""}${o(a)}>${m}</g>`;
/* Sky, light and air. */
const sky=a=>re(0,0,400,300,lin(a));
const glow=(x,y,r,c,a=.75)=>ci(x,y,r,rad([[0,c,a],[.35,c,a*.4],[1,c,0]]));
const disc=(x,y,r,c,halo)=>glow(x,y,r*(halo||4),c)+ci(x,y,r,c);
const mist=(y,h,c,a=.6)=>re(-5,y,410,h,lin([[0,c,0],[.5,c,a],[1,c,0]]));
const stars=(seed,n,ymax,c="#fff")=>{const r=rng(seed),p=[[],[]];for(let i=0;i<n;i++)p[i%2].push([r()*400,r()*ymax,.5+r()*.7]);return pa(blobs(p[0]),c,.5)+pa(blobs(p[1]),c,.85);};
const cloud=(x,y,s,c,a)=>grp(`<rect x="0" y="9" width="70" height="12" rx="6"/><circle cx="22" cy="10" r="9"/><circle cx="38" cy="7" r="11"/><circle cx="53" cy="12" r="7"/>`,a,`translate(${x} ${y}) scale(${s})`).replace("<g",`<g fill="${c}"`);
const birds=(a,c,w=1)=>ln(a.map(([x,y,s])=>`M${x-4*s} ${y-2*s}q${2*s} 0 ${4*s} ${2*s}q${2*s}-${2*s} ${4*s}-${2*s}`).join(""),c,w);
/* Ground: a smooth line through points, closed to the bottom; a noisy ridge for mountains and hills. */
const smooth=(p,b=300)=>{let d=`M${p[0][0]} ${b}L${p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length-1;i++)d+=`Q${F(p[i][0])} ${F(p[i][1])} ${F((p[i][0]+p[i+1][0])/2)} ${F((p[i][1]+p[i+1][1])/2)}`;const L=p[p.length-1];return d+`L${L[0]} ${L[1]}V${b}Z`;};
const ridge=(y,amp,seed,step=26,c,a,b=300)=>{const r=rng(seed),p=[];for(let x=-12;x<420+step;x+=step)p.push([x,F(y-amp*r())]);return pa(smooth(p,b),c,a);};
const hill=(p,c,a,b)=>pa(smooth(p,b),c,a);
/* Water: a body, broken light streaks, and a mirror image of a group drawn above the waterline. */
const streaks=(seed,n,x0,x1,y0,y1,c,a=.5)=>{const r=rng(seed);let d="";for(let i=0;i<n;i++){const y=y0+(y1-y0)*r(),x=x0+(x1-x0)*r(),w=4+(y-y0)/(y1-y0||1)*16*r()+3;d+=`M${F(x)} ${F(y)}h${F(w)}`;}return ln(d,c,1.1,a);};
const mirror=(ref,y,a=.35)=>`<use href="#${ref}" transform="matrix(1 0 0 -1 0 ${2*y})"${o(a)}/>`;
const keep=(ref,m)=>`<g id="${ref}">${m}</g>`;
/* Trees: clusters of circles in three tones (shadow, body, light) so a crown reads as one volume. */
const blobs=p=>p.map(([x,y,r])=>{const R=r<4?f(r):F(r);return`M${F(x-R)} ${F(y)}a${R} ${R} 0 1 0 ${f(2*R)} 0a${R} ${R} 0 1 0-${f(2*R)} 0`;}).join("");
const foliage=(seed,x,y,rx,ry,n,r0,c)=>{const r=rng(seed),p=[];for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r());p.push([x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,r0*(.7+r()*.5)]);}
 return pa(blobs(p),c[0])+pa(blobs(p.map(([a,b,q])=>[a-q*.16,b-q*.2,q*.84])),c[1])+(c[2]?pa(blobs(p.filter(([a,b])=>b<y-ry*.2).map(([a,b,q])=>[a-q*.28,b-q*.34,q*.56])),c[2],.8):"");};
const trunk=(x,y,h,w,c="#5a4538")=>pa(`M${F(x-w)} ${y}Q${F(x-w*.4)} ${F(y-h*.5)} ${F(x-w*.3)} ${F(y-h)}H${F(x+w*.3)}Q${F(x+w*.4)} ${F(y-h*.5)} ${F(x+w)} ${y}Z`,c);
const tree=(x,y,r,c,seed=1)=>trunk(x,y+r*1.1,r*1.3,r*.14)+foliage(seed,x,y,r*.75,r*.55,7,r*.5,c);
const cone=(x,y,h,c,w=.3)=>pa(`M${f(x)} ${f(y-h)}L${f(x+h*w)} ${f(y)}H${f(x-h*w)}Z`,c);
const petals=(seed,n,x0,x1,y0,y1,c)=>{const r=rng(seed);let d="";for(let i=0;i<n;i++){const x=F(x0+(x1-x0)*r()),y=F(y0+(y1-y0)*r());d+=`M${x} ${y}q2-2 4 0q-2 2-4 0Z`;}return pa(d,c,.85);};
/* Weeping willow: strands hang from an arched crown. */
const willow=(x,y,h,c,seed,w=h*.8)=>{const r=rng(seed);let d1="",d2="";for(let i=0;i<22;i++){const t=-1+2*i/21+(r()-.5)*.08,sx=x+t*w/2,sy=y-h+t*t*h*.3,L=h*(.45+.3*(1-t*t)+.12*r()),b=t*6;
  d1+=`M${F(sx)} ${F(sy)}q${F(b)} ${F(L*.5)} ${F(b*.6+t*3)} ${F(L)}`;if(i%2)d2+=`M${F(sx-1)} ${F(sy+2)}q${F(b)} ${F(L*.4)} ${F(b*.5)} ${F(L*.8)}`;}
 return ln(`M${x} ${y}q-4-${F(h*.4)} 0-${F(h*.82)}M${x} ${F(y-h*.55)}q${F(w*.2)}-${F(h*.1)} ${F(w*.3)}-${F(h*.3)}M${x} ${F(y-h*.5)}q-${F(w*.2)}-${F(h*.1)}-${F(w*.32)}-${F(h*.26)}`,"#4a3d33",3)+
  ln(d1,c[0],2.6)+ln(d2,c[1],1.6);};
/* A bank of cloud tops: puffs over a flat base, shadowed underneath. */
const cloudbank=(seed,x0,x1,y,h,r0,c)=>{const r=rng(seed),p=[];for(let x=x0;x<x1;x+=r0*(.9+r()*.5))p.push([x,y+(r()-.5)*h*.5,r0*(.7+r()*.7)]);
 return pa(blobs(p)+`M${x0} ${y}v${h}h${x1-x0}v${-h}Z`,lin([[0,c[1]],[.4,c[1]],[1,c[0]]]));};
/* Rectangles as path data, for batching many shapes of one colour. */
const box=(x,y,w,h)=>`M${F(x)} ${F(y)}h${f(w)}v${f(h)}h${-f(w)}Z`;
/* Dots of several colours, one path per colour. */
const dots=(seed,n,x,y,rx,ry,r0,cols)=>{const r=rng(seed),p=cols.map(()=>[]);for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r());p[i%cols.length].push([x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,r0*(.6+r()*.6)]);}return p.map((q,i)=>pa(blobs(q),cols[i])).join("");};
/* East-Asian roof: eaves at yb with upturned tips, ridge at yb-h. */
const roof=(cx,yb,w,h,c,up=.32)=>{const L=cx-w/2,R=cx+w/2,t=h*up;return pa(`M${f(L)} ${f(yb-t)}Q${f(L+w*.1)} ${f(yb)} ${f(L+w*.26)} ${f(yb)}H${f(R-w*.26)}Q${f(R-w*.1)} ${f(yb)} ${f(R)} ${f(yb-t)}Q${f(R-w*.2)} ${f(yb-h*.5)} ${f(R-w*.31)} ${f(yb-h)}H${f(L+w*.31)}Q${f(L+w*.2)} ${f(yb-h*.5)} ${f(L)} ${f(yb-t)}Z`,c);};
/* Lit windows scattered over a box, as one path. */
const lights=(seed,x,y,w,h,k,c,s=1.6,a)=>{const r=rng(seed);let d="";for(let j=y+3;j<y+h-2;j+=s*2.4)for(let i=x+2;i<x+w-2;i+=s*2.2)if(r()<k)d+=box(i,j,s,s);return d?pa(d,c,a):"";};
/* A city skyline as one path of blocks. */
const blocks=(seed,x0,x1,b,h0,h1,c,a)=>{const r=rng(seed);let d="",x=x0;while(x<x1){const w=8+r()*16,h=h0+(h1-h0)*r()*r();d+=`M${F(x)} ${b}V${F(b-h)}h${F(w)}V${b}Z`;x+=w-1;}return pa(d,c,a);};

/* ===================== Japan (JLPT) ===================== */
const PINK=["#e49ab0","#f4c1ce","#fde5eb"],SPRING=["#6f9a68","#8fb67f","#b5d29c"],DEEP=["#2f5640","#40694d","#5e8a64"];
/* N5: a spring village by the river, a red bridge, cherry trees in bloom. */
const minka=(x,y,w)=>pa(box(x,y,w,w*.42),"#eee4d2")+pa(box(x+w*.62,y,w*.38,w*.42),"#d9ccb6")+pa(`M${F(x-w*.12)} ${y}L${F(x+w*.2)} ${F(y-w*.36)}H${F(x+w*.8)}L${F(x+w*1.12)} ${y}Z`,"#56607a")+pa(box(x+w*.3,y+w*.16,w*.16,w*.26),"#6b5546");
const sakura=(x,y,r,seed)=>trunk(x,300,300-y,r*.13,"#6a4a46")+ln(`M${x} ${F(y+r*.6)}l${F(-r*.5)}-${F(r*.4)}M${x} ${F(y+r*.4)}l${F(r*.55)}-${F(r*.35)}`,"#6a4a46",r*.08)+foliage(seed,x,y,r,r*.62,12,r*.4,PINK);
S.add("level-ja-N5",()=>pic(()=>sky([[0,"#a6cbe6"],[.5,"#efdfe6"],[1,"#fbecd9"]])+glow(250,92,100,"#fff6dc",.9)+
 cloud(150,52,.9,"#fff",.6)+cloud(290,38,.6,"#fff",.5)+
 ridge(150,40,11,30,"#b9c6de")+ridge(170,32,5,34,"#9fb5cc")+mist(140,50,"#f6eef0",.7)+
 hill([[-10,190],[80,176],[170,188],[260,174],[410,186]],"#a9c891")+hill([[-10,206],[120,196],[230,204],[410,194]],"#bcd79b")+
 ln("M166 196v-17M178 196v-17","#d24a35",2.2)+ln("M162 180h20M164 184h16","#d24a35",2)+minka(112,180,24)+minka(150,174,20)+minka(244,170,22)+minka(282,178,20)+foliage(3,206,182,12,5,5,6,SPRING)+foliage(4,322,176,12,5,5,7,SPRING)+foliage(5,96,182,10,5,4,6,SPRING)+
 pa("M196 206Q176 226 204 244T178 300H262Q236 266 258 242T216 206Z",lin([[0,"#c6e3ee"],[1,"#8fc3da"]]))+streaks(4,12,190,250,214,296,"#fff",.6)+
 ln("M176 252Q220 230 264 252","#d55a42",4)+ln("M178 246Q220 224 262 246","#e8806a",1.4)+ln("M186 250v-6M198 244v-7M210 241v-8M222 241v-8M234 243v-7M246 246v-6","#d55a42",1.4)+
 pa("M-10 300V262Q60 246 150 262T180 300Z","#93bf7e")+pa("M250 300Q262 264 330 256T410 252V300Z","#93bf7e")+
 sakura(34,118,62,7)+sakura(372,128,54,21)+dots(40,16,40,262,44,8,4,["#f7d3dc","#fff","#d6e6a8"])+dots(41,16,350,266,44,8,4,["#f7d3dc","#fff","#d6e6a8"])+
 petals(9,26,60,360,60,260,"#f1a9bd")));

/* N4: a Kyoto lane of wooden machiya rising to the Yasaka pagoda. */
const pagoda=(cx,b,n,w0,h,wood,tile,gold)=>{let s="";const step=h/(n+1.4);for(let i=0;i<n;i++){const y=b-i*step,w=w0*(1-i*.1);s+=re(cx-w*.28,y-step*.62,w*.56,step*.62,wood)+roof(cx,y-step*.5,w,step*.42,tile,.42);}
 const t=b-n*step;return s+ln(`M${cx} ${F(t)}V${F(t-step*1.4)}`,gold,2)+[0,1,2,3,4].map(k=>el(cx,t-step*.2-k*step*.2,2.8-k*.3,1,gold)).join("");};
/* One side of the lane in perspective toward (206,196); s runs 1 (near) to 0 (far). */
const lane=(side,cuts)=>{const X=s=>206+side*s*(side<0?206:194),T=s=>196-100*s,B=s=>196+104*s;let o="";
 cuts.forEach((s0,i)=>{const s1=cuts[i+1];if(s1==null)return;const q=(a,b,ya,yb)=>`M${F(X(a))} ${F(ya(a))}L${F(X(b))} ${F(ya(b))}L${F(X(b))} ${F(yb(b))}L${F(X(a))} ${F(yb(a))}Z`,
  u=s=>T(s)+(B(s)-T(s))*.36,m=s=>T(s)+(B(s)-T(s))*.44;
  const a=s0+(s1-s0)*.22,b=s0+(s1-s0)*.78,h=k=>s=>T(s)+(B(s)-T(s))*k;
  o+=pa(q(s0,s1,T,B),i%2?"#734c35":"#80573c")+pa(q(s0,s1,T,u),i%2?"#5b3b2b":"#c9b291")+pa(q(a,b,h(.09),h(.25)),i%2?"#d8c3a0":"#6a4a36")+pa(q(s0,s1,u,m),"#3b3d48")+pa(q(s0,s1,s=>T(s)-14*s,T),"#2f313c")+ln(`M${F(X(s1))} ${F(T(s1)-14*s1)}V${F(B(s1))}`,"#2a2622",1.4*s1+.4);
  let d="";for(let k=1;k<7;k++){const t=s0+(s1-s0)*k/7;d+=`M${F(X(t))} ${F(m(t)+2*t)}V${F(B(t)-3*t)}`;}o+=ln(d,"#4e3323",1.1);
  const lt=s0+(s1-s0)*.18;o+=glow(X(lt),m(lt)+12*lt,20*lt,"#ffc76a",.9)+el(X(lt),m(lt)+12*lt,3.4*lt+.6,4.6*lt+.8,"#fff1c8");});return o;};
S.add("level-ja-N4",()=>pic(()=>sky([[0,"#86a8cb"],[.5,"#f1cdb2"],[1,"#f5b07c"]])+glow(232,112,110,"#ffe1a6",.9)+
 ridge(168,30,3,34,"#a99ab1",.8)+ridge(186,20,8,30,"#827f9b")+mist(160,40,"#f7d6bf",.7)+
 pagoda(206,198,5,58,150,"#7d4e35","#3a3d4c","#e6b35a")+foliage(6,170,188,16,7,6,7,["#3f5a4c","#556f5c"])+foliage(8,246,186,16,7,6,7,["#3f5a4c","#556f5c"])+
 re(0,194,400,106,lin([[0,"#c9b29a"],[1,"#a08672"]]))+ln("M200 204h12M194 212h24M186 223h40M174 240h64M156 264h100M130 296h152","#8c7362",1.2,.9)+ln("M206 200L120 300M206 200L292 300","#e1cdb6",1,.5)+
 lane(-1,[1,.62,.38,.2,.08])+lane(1,[1,.6,.36,.18,.07])+
 re(0,250,400,50,lin([[0,"#2a1b18",0],[1,"#2a1b18",.3]]))+petals(5,10,40,360,40,150,"#f0a476")));

/* N3: the golden pavilion on its pond among autumn maples. */
const goldPav=g=>re(160,172,80,26,"#efe3c8")+ln("M166 176v20M178 176v20M190 176v20M210 176v20M222 176v20M234 176v20","#6b5540",1.6)+re(158,190,84,3,"#7a6248")+
 roof(200,174,104,10,"#3c3732",.5)+re(166,150,68,22,g)+ln("M174 154v16M186 154v16M214 154v16M226 154v16","#a67624",1.4)+re(164,166,72,3,"#b78a2e")+
 roof(200,152,98,11,"#3c3732",.5)+re(181,128,38,22,g)+ln("M191 132v16M209 132v16","#a67624",1.4)+
 roof(200,130,66,24,"#3c3732",.3)+pa("M200 96l-3 8h6Z",g)+re(198.6,103,2.8,4,g);
const MAPLE=["#a93a28","#dc5c33","#f39b48"],MAPLE2=["#b5482c","#e8823b","#f6c25a"];
S.add("level-ja-N3",()=>pic(()=>sky([[0,"#94bddc"],[.62,"#ece3cd"],[1,"#f4d3a6"]])+glow(300,80,90,"#fff3d6",.8)+
 ridge(150,40,6,30,"#97a6b2")+ridge(176,26,12,28,"#5f7559")+foliage(15,200,178,230,8,22,10,MAPLE2)+
 keep(P+"k",goldPav(lin([[0,"#f6d784"],[1,"#c98d2b"]]))+foliage(16,124,190,18,6,6,8,DEEP)+foliage(17,284,190,20,6,7,8,DEEP))+
 re(0,198,400,102,lin([[0,"#a5c4cc"],[1,"#5f8592"]]))+mirror(P+"k",198,.45)+re(0,198,400,102,"#5f8592",.22)+streaks(8,22,40,360,204,290,"#eef5f0",.5)+
 ln("M110 199h40M262 200h44","#4c5d45",3)+ln("M146 199h108","#e9d9b4",1,.6)+
 trunk(28,300,150,9,"#4d3a34")+foliage(2,30,140,60,40,13,22,MAPLE.slice(0,2))+foliage(12,24,120,40,22,5,16,MAPLE.slice(1))+trunk(380,300,140,8,"#4d3a34")+foliage(9,378,150,56,38,12,21,MAPLE2.slice(0,2))+foliage(19,372,130,36,20,5,15,MAPLE2.slice(1))+
 petals(3,16,80,330,214,292,"#e0663a")));

/* N2: Himeji castle, the white heron, under a clear sky. */
const keepT=(cx,b,w,h,c)=>re(cx-w/2,b-h,w,h,c)+re(cx+w/2-w*.22,b-h,w*.22,h,"#dfe0e0")+pa([...Array(Math.max(1,F(w/14)))].map((_,i,a)=>box(cx-w/2+w*(i+.5)/a.length-1.5,b-h*.62,3,h*.34)).join(""),"#58626e");
const gable=(cx,yb,w,h,c,edge)=>pa(`M${f(cx-w/2)} ${yb}L${cx} ${f(yb-h)}L${f(cx+w/2)} ${yb}Z`,edge)+pa(`M${f(cx-w/2+3)} ${yb}L${cx} ${f(yb-h+3)}L${f(cx+w/2-3)} ${yb}Z`,c);
S.add("level-ja-N2",()=>pic(()=>{const wall="#f8f6f0",tile="#5c6672",edge="#c9ccd0";return sky([[0,"#5b9dd6"],[.6,"#a9d0ea"],[1,"#eef3ea"]])+glow(80,70,90,"#fff",.6)+
 cloud(30,72,1.1,"#fff",.85)+cloud(292,52,.9,"#fff",.8)+cloud(326,106,.5,"#fff",.6)+
 ridge(198,26,14,30,"#a7bfd0")+
 pa("M120 226Q146 214 150 190H250Q254 214 280 226Z","#bdb29e")+pa("M200 190H250Q254 214 280 226H200Z","#a99d88")+ln("M136 214h128M145 203h110M150 196h100","#958871",1,.6)+
 keepT(112,206,40,22,wall)+roof(112,186,52,12,tile,.5)+gable(112,181,18,9,wall,edge)+
 keepT(290,206,40,22,wall)+roof(290,186,52,12,tile,.5)+gable(290,181,18,9,wall,edge)+
 keepT(200,192,96,24,wall)+roof(200,170,118,14,tile,.45)+gable(170,163,26,13,wall,edge)+gable(230,163,26,13,wall,edge)+
 keepT(200,160,80,20,wall)+roof(200,142,100,13,tile,.45)+gable(200,136,34,15,wall,edge)+
 keepT(200,132,66,18,wall)+roof(200,116,84,12,tile,.45)+pa("M178 111q22-13 44 0Z",wall)+
 keepT(200,108,52,16,wall)+roof(200,94,70,12,tile,.45)+gable(186,89,16,8,wall,edge)+gable(214,89,16,8,wall,edge)+
 keepT(200,86,40,14,wall)+roof(200,74,58,16,tile,.4)+gable(200,68,20,9,wall,edge)+ln("M186 59h28","#c9a24a",2)+
 foliage(21,72,226,52,12,10,14,DEEP)+foliage(22,330,226,52,12,10,14,DEEP)+foliage(23,160,238,26,6,5,9,DEEP)+foliage(24,240,238,26,6,5,9,DEEP)+
 re(0,244,400,56,lin([[0,"#78a9c4"],[1,"#4f7f9b"]]))+streaks(6,16,20,380,250,296,"#e3f0f4",.55)+
 pa("M-10 300V284Q120 274 200 282T410 280V300Z","#5c8a5a")+dots(25,16,200,286,190,6,3,["#f4c6d0","#fff"]);}));

/* N1: Tokyo at night, the tower glowing above the bay. */
const tokyoTower=g=>pa("M176 218Q192 150 197 96L198 44H202L203 96Q208 150 224 218H214Q206 170 200 132Q194 170 186 218Z",g)+
 ln("M186 196L214 172M214 196L186 172M190 172L210 150M210 172L190 150M193 150L207 128M207 150L193 128","#ffd2a8",.8,.7)+
 re(186,124,28,8,"#fff1dc")+re(188,126,24,3,"#ff9c5a")+re(193,88,14,5,"#fff1dc")+re(180,180,40,4,"#fff1dc",.9)+ln("M200 44V30","#fff",1.2);
S.add("level-ja-N1",()=>pic(()=>sky([[0,"#0c1333"],[.5,"#27306a"],[.82,"#7a4f88"],[1,"#e2877a"]])+stars(4,24,150)+disc(330,60,13,"#fff4d8",4)+
 blocks(2,-10,410,216,20,70,"#2c3368")+lights(31,0,150,400,66,.025,"#ffd98a",1.6,.6)+
 glow(200,130,110,"#ff8a4a",.45)+keep(P+"t",tokyoTower(lin([[0,"#ff9a52"],[1,"#e85a2e"]])))+
 blocks(9,-10,150,222,24,90,"#181e45")+blocks(13,250,410,222,24,96,"#181e45")+lights(7,0,130,150,92,.04,"#ffe3a0",1.8)+lights(8,250,126,150,96,.04,"#ffe3a0",1.8)+
 ln("M0 214Q90 206 150 212","#9fb8ff",1.2,.5)+
 re(0,222,400,78,lin([[0,"#1d2456"],[1,"#0b1030"]]))+mirror(P+"t",222,.4)+
 streaks(3,30,10,390,226,296,"#ffc98a",.45)+streaks(5,14,180,220,226,296,"#ffb36a",.8)));

/* ===================== Korea (TOPIK) ===================== */
const giwa=(x,y,w,c="#4b5466")=>re(x+w*.1,y,w*.8,w*.34,"#f3ece0")+ln(`M${F(x+w*.1)} ${F(y+w*.17)}h${F(w*.8)}M${F(x+w*.36)} ${y}v${F(w*.34)}M${F(x+w*.64)} ${y}v${F(w*.34)}`,"#8a5f44",1.4)+roof(x+w/2,y+2,w*1.08,w*.3,c,.38);
const choga=(x,y,w)=>re(x+w*.12,y,w*.76,w*.32,"#efe5d2")+re(x+w*.42,y+w*.1,w*.16,w*.22,"#7b5a43")+pa(`M${F(x)} ${F(y+2)}Q${F(x+w*.06)} ${F(y-w*.34)} ${F(x+w/2)} ${F(y-w*.36)}T${F(x+w)} ${F(y+2)}Z`,"#c6a066");
/* 1급: a hanok village by the river in spring. */
S.add("level-ko-1",()=>pic(()=>sky([[0,"#a9d1ec"],[.6,"#eef3e3"],[1,"#f8efd8"]])+glow(120,80,90,"#fffbe6",.8)+cloud(250,50,.9,"#fff",.7)+
 ridge(140,44,17,34,"#a8bfd0")+ridge(166,34,23,30,"#86a99a")+mist(150,40,"#f4f6ec",.7)+
 hill([[-10,196],[100,184],[220,192],[320,180],[410,188]],"#9fc48c")+dots(51,24,200,184,190,8,4,["#f4d24a","#f19bb4","#7fae72"])+
 [[70,186,30,0],[118,190,34,1],[176,186,40,1],[234,192,32,0],[284,186,38,1],[330,192,28,0]].map(([x,y,w,g])=>g?giwa(x,y,w):choga(x,y+4,w)).join("")+
 ln("M40 214H360","#d6c8b0",3)+
 pa("M-10 240Q110 226 220 236T410 230V300H-10Z",lin([[0,"#a8d4e0"],[1,"#7fb6c9"]]))+streaks(12,18,10,390,240,296,"#fff",.6)+
 pa("M-10 300V270Q60 258 120 270T190 300Z","#86b277")+pa("M260 300Q300 262 410 258V300Z","#86b277")+
 trunk(30,300,170,7,"#6a4a46")+foliage(31,34,134,46,30,14,16,PINK)+trunk(372,300,120,6)+foliage(32,370,170,34,26,11,14,SPRING)+
 dots(61,20,330,264,52,10,5,["#f4d24a","#f6e07a","#e98fae"])+dots(62,14,60,274,50,8,5,["#f4d24a","#f19bb4"])+petals(14,14,40,360,90,240,"#f4b3c6")));

/* 2급: Gyeonghoeru pavilion on its pond below Bugaksan. */
const pavKO=()=>re(96,178,208,6,"#8d8476")+pa([...Array(14)].map((_,i)=>box(104+i*14.6,184,4.4,26)).join(""),"#d3ccbc")+re(110,162,180,16,"#b34a3a")+ln("M116 166v10M140 166v10M164 166v10M188 166v10M212 166v10M236 166v10M260 166v10M284 166v10","#7a2f27",2)+
 re(108,158,184,5,"#3e8a74")+roof(200,160,262,34,"#3f4757",.3)+pa("M150 126L200 104L250 126Z","#3f4757")+pa("M186 126L200 112L214 126Z","#9c4a3c")+ln("M146 127H254","#e9e2d4",1.6)+ln("M134 141Q200 132 266 141","#5a6274",1,.8);
S.add("level-ko-2",()=>pic(()=>sky([[0,"#6faadb"],[.65,"#cfe6ef"],[1,"#f0f3e2"]])+glow(320,70,80,"#fff",.7)+cloud(40,60,1,"#fff",.8)+cloud(300,96,.6,"#fff",.6)+
 pa("M120 200Q180 150 214 104Q226 92 238 100Q270 130 340 200Z","#8aa4a6")+pa("M214 104Q226 92 238 100L246 120L228 112Z","#c8d1cf")+ridge(188,24,19,30,"#6f9184")+
 keep(P+"g",pavKO()+foliage(33,64,178,30,12,9,11,SPRING)+foliage(34,338,180,28,12,8,11,SPRING))+
 re(0,210,400,90,lin([[0,"#9cc7d5"],[1,"#5e95ad"]]))+mirror(P+"g",210,.45)+re(0,210,400,90,"#5e95ad",.2)+streaks(17,22,20,380,216,296,"#fff",.55)+ln("M0 210H400","#b9b2a2",2.4)+
 willow(30,214,110,["#6f9c4c","#a8c873"],3)+willow(374,216,96,["#6f9c4c","#a8c873"],5)+el(300,272,26,4,"#6c9e5c")+el(110,286,30,4,"#6c9e5c")));

/* 3급: Seongsan Ilchulbong, the tuff cone, at sunrise. */
S.add("level-ko-3",()=>pic(()=>sky([[0,"#3c4f88"],[.42,"#c88aa3"],[.7,"#f7b67c"],[1,"#fde2aa"]])+stars(8,12,70)+disc(300,178,16,"#fff1c4",6)+cloud(40,90,.8,"#f5c0b0",.5)+cloud(250,60,.6,"#f5c0b0",.4)+
 pa("M60 196Q96 190 118 176Q138 120 156 104L166 98L172 104L180 96L188 102L198 94L206 100L216 94L224 101L236 99L244 106Q266 140 286 196Z","#3f4c57")+
 pa("M156 104L166 98L172 104L180 96L188 102L198 94L206 100L216 94L224 101L236 99L244 106Q240 113 200 113Q164 113 156 104Z","#2e3842")+
 ln("M170 116Q166 150 160 190M196 116V190M224 116Q232 150 238 190","#556470",1.4,.6)+
 pa("M60 196Q96 190 118 176Q126 150 138 132Q160 160 150 196Z","#5f7a5f")+pa("M244 106Q266 140 286 196H254Q264 150 244 106Z","#6d6470",.55)+
 re(0,195,400,105,lin([[0,"#f4b07e"],[.3,"#b77d8e"],[1,"#33416f"]]))+streaks(4,26,255,345,198,290,"#ffe2a8",.8)+streaks(9,18,10,390,200,290,"#fde6c2",.35)+
 pa("M-10 300V252Q40 238 90 250T150 300Z","#2a2d38")+pa("M230 300Q260 258 320 254T410 246V300Z","#2a2d38")+ln("M20 262l20 8M60 256l16 12M290 268l24-8M340 262l30 4","#4a4e5c",1.4)+
 pa("M-10 300V274Q50 262 120 282L130 300Z","#4f7552")+pa("M300 300Q340 280 410 282V300Z","#4f7552")+
 birds([[90,70,1],[104,78,.8],[330,110,.7]],"#2e3550",1.2)));

/* 4급: Gamcheon village, colour boxes stacked on the hill above Busan harbour. */
S.add("level-ko-4",()=>pic(()=>{const r=rng(29),cols=["#f2a7a0","#f6d27a","#8fc9c4","#a9c4ea","#f4c1d6","#c8e0a8","#fbf3e4","#f3b884"],body=cols.map(()=>""),sh=[""],rf=[""],bl=[""],wn=[""];
 for(let row=0;row<6;row++){const y=150+row*26;let x=-14+row%2*14;while(x<410){const w=26+r()*16,hh=18+r()*9,top=y-hh+Math.pow((x+w/2-200)/200,2)*30,k=Math.floor(r()*8);
  body[k]+=box(x,top,w,hh+30);sh[0]+=box(x+w-5,top,5,hh+30);(r()<.35?bl:rf)[0]+=box(x-1,top-3,w+1,4);if(w>30)wn[0]+=box(x+w*.4,top+hh*.32,4,5);x+=w-1;}}
 return sky([[0,"#86c2e8"],[.62,"#e3eff0"],[1,"#f5eedf"]])+glow(80,60,80,"#fff",.7)+cloud(260,44,.9,"#fff",.75)+
 ridge(110,26,7,34,"#a8bccb")+re(0,116,400,30,lin([[0,"#6aa7cf"],[1,"#8fc0db"]]))+streaks(5,12,10,390,120,142,"#fff",.6)+
 ln("M300 112v-16M296 98h18M338 112v-12M334 102h14","#6d7f92",1.4)+re(290,109,70,4,"#7e8ea0")+el(96,128,14,2.4,"#fff",.9)+
 hill([[-10,146],[80,128],[200,118],[320,128],[410,146]],"#7fa66c")+foliage(35,200,124,190,6,16,8,["#5f8a55","#7aa66a"])+
 body.map((d,i)=>pa(d,cols[i])).join("")+pa(sh[0],"#000",.1)+pa(rf[0],"#8b8f99")+pa(bl[0],"#4f8cc9")+pa(wn[0],"#4b5a6e")+
 re(0,250,400,50,lin([[0,"#000",0],[1,"#3b2d2a",.25]]))+birds([[150,70,1],[166,64,.8]],"#5a6b80",1.2);}));

/* 5급: Seoul at dusk, Lotte World Tower over the Han River. */
const lotte=g=>pa("M203 40Q206 46 207 60Q214 150 224 214H188Q196 150 201 60Q201 46 203 40Z",g)+pa("M204 40Q207 46 208 60Q214 150 224 214H208Q207 150 205 60Z","#fff",.18)+ln("M204 40V214","#e8edff",.6,.6)+ln("M200 66h8M199 84h10","#fff",.8,.7);
S.add("level-ko-5",()=>pic(()=>sky([[0,"#2a3270"],[.45,"#6c5aa0"],[.76,"#e5898f"],[1,"#f9c48c"]])+stars(12,16,90)+glow(206,190,140,"#ffb98a",.55)+
 ridge(206,30,31,40,"#6a5a8e",.7)+blocks(21,-10,410,214,10,40,"#4a3f78")+lights(41,0,174,400,40,.04,"#ffe2a6",1.5,.7)+
 keep(P+"l",lotte(lin([[0,"#e6ebfa"],[.6,"#98a6d2"],[1,"#5a6698"]],1)))+
 blocks(23,-10,170,218,16,56,"#2a2556")+blocks(27,236,410,218,16,60,"#2a2556")+lights(5,0,162,170,56,.08,"#ffd98c",1.5)+lights(6,236,158,170,60,.08,"#ffd98c",1.5)+
 re(0,218,400,82,lin([[0,"#5a4a86"],[1,"#1c1d4a"]]))+mirror(P+"l",218,.3)+
 re(-5,228,410,4,"#2b2754")+ln("M0 228H400","#ffcf8a",1,.8)+ln([...Array(12)].map((_,i)=>`M${i*36+10} 232v10`).join(""),"#2b2754",3)+
 streaks(13,30,10,390,244,296,"#ffcf8a",.45)+streaks(14,10,190,220,234,296,"#e9eeff",.5)));

/* 6급: Suwon Hwaseong at twilight, Banghwasuryujeong above its pond. */
const crenel=(x0,x1,y0,y1,c)=>{let d=`M${x0} ${y0+10}`;const n=F((x1-x0)/9);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;d+=`L${F(x)} ${F(y+2)}v-6h5v6`;}return pa(d+`L${x1} ${y1+14}L${x0} ${y0+14}Z`,c);};
const bangHwa=()=>re(140,168,70,18,"#3b2e3a")+glow(175,176,28,"#ffc66e",.7)+re(146,170,58,12,"#ffcf7a",.75)+ln("M146 168v18M158 168v18M170 168v18M182 168v18M194 168v18M204 168v18","#8d2f2a",2)+
 roof(175,170,96,18,"#2c3447",.4)+roof(158,153,46,14,"#2c3447",.4)+roof(196,152,40,14,"#2c3447",.4)+roof(176,140,32,12,"#2c3447",.4)+ln("M144 186h62","#c6a072",1.2,.8);
S.add("level-ko-6",()=>pic(()=>sky([[0,"#141c44"],[.5,"#36407a"],[.78,"#a3658a"],[1,"#f1a46e"]])+stars(16,34,140)+
 pa("M330 50a16 16 0 1 0 12 28a13 13 0 1 1-12-28Z","#fff1c8")+glow(334,64,40,"#fff1c8",.4)+
 ridge(170,34,41,40,"#3e3d6e")+hill([[-10,206],[60,200],[160,190],[260,150],[330,118],[410,112]],"#2e2f58")+
 crenel(-10,140,196,186,"#a29a9a")+crenel(206,330,184,122,"#a29a9a")+crenel(330,410,120,116,"#a29a9a")+
 ln("M-10 208L140 199M206 197L330 136L410 132","#ffcf7a",1.2,.8)+
 roof(322,104,34,10,"#262d40",.4)+re(312,104,20,8,"#ffcf7a",.7)+
 keep(P+"b",re(136,184,78,18,"#8f8686")+bangHwa())+
 re(0,212,400,88,lin([[0,"#4b4a7c"],[1,"#141b3c"]]))+mirror(P+"b",212,.45)+streaks(22,26,10,390,216,296,"#ffcf7a",.4)+
 willow(56,222,104,["#3d5a52","#5d7f6c"],9)+willow(370,222,92,["#3d5a52","#5d7f6c"],13)));

/* ===================== English (CEFR) ===================== */
/* A1: honey-stone Cotswold cottages beside a stream. */
const cottage=(x,y,w,h,k)=>re(x,y,w,h,"#e6c890")+re(x+w-6,y,6,h,"#cba66c")+pa(`M${x-2} ${y}L${F(x+w*.5)} ${F(y-h*.8)}L${x+w+2} ${y}Z`,k%2?"#80746b":"#8c7f72")+re(x+w*.68,y-h*.72,5,h*.4,"#c09d69")+
 pa(box(x+w*.2,y+h*.3,6,7)+box(x+w*.58,y+h*.3,6,7),"#4f5260")+(k%3?re(x+w*.4,y+h*.58,6,h*.42,"#5f7a69"):pa(`M${F(x+w*.3)} ${F(y-h*.1)}L${F(x+w*.5)} ${F(y-h*.42)}L${F(x+w*.7)} ${F(y-h*.1)}Z`,"#e6c890"));
S.add("level-en-A1",()=>pic(()=>sky([[0,"#a6cbe8"],[.6,"#e9f0ea"],[1,"#f6efd6"]])+glow(300,70,90,"#fff7da",.8)+cloud(40,50,1,"#fff",.75)+cloud(250,40,.7,"#fff",.6)+
 hill([[-10,156],[90,136],[200,150],[300,132],[410,146]],"#a9c78e")+ln("M30 148Q90 138 160 150M220 146Q300 134 380 142M60 158L90 174M300 146L330 168","#6f9161",1.5,.7)+
 hill([[-10,182],[110,168],[250,178],[410,166]],"#98bd7e")+foliage(36,62,158,20,10,7,10,SPRING)+foliage(37,344,154,22,10,7,10,SPRING)+
 [86,124,160,196,232,268,304].map((x,i)=>cottage(x,176+(i%2)*2,36,28,i)).join("")+
 pa("M-10 204H410V300H-10Z","#8db86f")+
 pa("M-10 222Q100 214 200 226T410 220V262Q300 250 200 262T-10 258Z",lin([[0,"#b8dce6"],[1,"#86bccd"]]))+streaks(18,16,10,390,226,256,"#fff",.6)+
 pa("M156 230Q190 206 224 230V238H156Z","#d8bd8c")+pa("M170 238Q190 222 210 238Z","#6fa3b4")+ln("M156 230Q190 206 224 230","#c3a676",1.2)+
 dots(71,18,64,212,60,6,4,["#f2b8c6","#f6e7a0","#fff"])+dots(72,18,330,214,60,6,4,["#c9a6e0","#f6e7a0","#fff"])+
 pa("M-10 300V276Q80 266 160 280T260 300Z","#7aa85e")+ln("M120 274v-12M126 274l3-12M300 280v-12M306 280l-2-13","#5b7f45",1.4)+
 trunk(26,300,70,6)+foliage(38,26,232,34,26,9,17,DEEP)+trunk(378,300,70,6)+foliage(39,378,228,34,26,9,17,DEEP)));

/* A2: King's College Chapel above the Cam, a punt on the river. */
const chapel=()=>{let s=re(110,128,180,68,"#ead6ac")+re(110,128,180,8,"#d4bd92"),w="",b="";
 for(let i=0;i<8;i++){const x=120+i*21;w+=`M${x} 184V146q6-10 12 0V184Z`;if(i)b+=box(x-4,122,4,74)+`M${x-4} 122l2-8 2 8Z`;}
 s+=pa(w,"#7d8aa0")+ln([...Array(8)].map((_,i)=>`M${126+i*21} 142V184`).join(""),"#ead6ac",1)+pa(b,"#d9c398");
 [[106,82],[286,82]].forEach(([x,y])=>{s+=re(x,y+14,10,100,"#e2cc9e")+pa(`M${x} ${y+14}L${x+5} ${y}L${x+10} ${y+14}Z`,"#e2cc9e")+re(x+7,y+14,3,100,"#c8b086");});return s;};
S.add("level-en-A2",()=>pic(()=>sky([[0,"#8db6d8"],[.58,"#f0dcc2"],[1,"#f4c79a"]])+glow(330,110,100,"#ffe6b0",.85)+cloud(60,60,.9,"#fff",.6)+
 foliage(41,62,160,26,14,9,12,["#6f8a66","#8aa57c"])+foliage(42,340,158,28,14,9,12,["#6f8a66","#8aa57c"])+keep(P+"c",chapel())+
 pa("M-10 196H410V218H-10Z","#9fc27a")+ln("M0 204H400","#b6d38f",2,.6)+
 re(0,218,400,82,lin([[0,"#6f9a90"],[1,"#3f6a6a"]]))+mirror(P+"c",218,.35)+streaks(25,20,20,380,224,294,"#f8e7c4",.5)+
 pa("M156 254H244L238 260H162Z","#4d3a30")+ln("M228 254L240 222","#2e2a2c",1.2)+pa("M226 254v-11h4v11Z","#2e2a2c")+ci(228,240,2.4,"#2e2a2c")+
 willow(40,226,130,["#7f9e4e","#b5cf7a"],7)+willow(366,226,112,["#7f9e4e","#b5cf7a"],11)+pa("M-10 300V278Q100 268 200 286V300Z","#557a4e")));

/* B1: Eilean Donan castle on its loch among the Highland hills. */
const arches=(x0,x1,yt,yb,n,c)=>{const s=(x1-x0)/n,p=s*.28;let d=`M${x0} ${yb}V${yt}H${x1}V${yb}`;for(let i=n-1;i>=0;i--){const xr=x0+(i+1)*s-p/2,xl=x0+i*s+p/2;d+=`H${f(xr)}A${f((xr-xl)/2)} ${f((yb-yt)*.7)} 0 0 0 ${f(xl)} ${yb}`;}return pa(d+"Z",c);};
const donan=()=>re(196,150,44,46,"#8c7f78")+re(226,150,14,46,"#6f6570")+crenel(194,242,144,144,"#8c7f78")+re(180,166,18,30,"#9a8b80")+crenel(178,198,160,160,"#9a8b80")+re(238,170,26,26,"#7c7076")+
 pa(box(206,160,4,7)+box(216,160,4,7)+box(186,174,3,6)+box(212,178,4,7),"#ffd28a")+pa("M168 200Q200 186 276 196L282 204H162Z","#4b4f45")+arches(96,170,192,202,4,"#8c7f78");
S.add("level-en-B1",()=>pic(()=>sky([[0,"#56689a"],[.5,"#b6a6c2"],[.8,"#f0c39c"],[1,"#f6dbb5"]])+glow(300,160,110,"#ffd9a8",.8)+cloud(40,70,1.1,"#f3d8d4",.45)+
 pa("M-10 200L40 120L90 150L150 96L220 170L260 140L320 80L410 160V200Z","#7a7aa2")+pa("M150 96L220 170L190 200H150Z","#69698f",.6)+pa("M150 96L172 120L160 118L150 130L140 114Z","#e9e4ef",.7)+pa("M320 80L344 104L330 100L318 112L306 98Z","#e9e4ef",.7)+
 mist(140,50,"#e6cfd2",.6)+ridge(196,26,9,30,"#555a80")+
 keep(P+"d",grp(donan(),null,"translate(-66 -60) scale(1.3)")+cone(70,196,22,"#2f3b45")+cone(80,198,16,"#2f3b45")+cone(330,196,20,"#2f3b45")+cone(342,198,14,"#2f3b45"))+
 re(0,200,400,100,lin([[0,"#c9a9b6"],[.4,"#7f7ba0"],[1,"#3b4268"]]))+mirror(P+"d",200,.45)+mist(194,20,"#f2dccc",.5)+streaks(33,22,10,390,206,294,"#ffe2bc",.45)+
 pa("M-10 300V262Q70 252 140 270T210 300Z","#343b4c")+pa("M280 300Q330 260 410 258V300Z","#343b4c")+birds([[120,90,1],[136,84,.7]],"#3d4062",1.2)));

/* B2: the Victorian Palm House at Kew over its pond. */
const palm=()=>{const glass=lin([[0,"#f2faf8"],[1,"#a9d2cf"]]);let s=pa("M64 204V170Q64 150 106 148H150V204Z",glass)+pa("M336 204V170Q336 150 294 148H250V204Z",glass)+pa("M146 204V150Q146 104 200 100Q254 104 254 150V204Z",glass),d="";
 for(let i=0;i<7;i++)d+=`M${F(154+i*15.3)} 204V150`;for(let i=0;i<5;i++)d+=`M${74+i*16} 204V158M${326-i*16} 204V158`;
 return s+ln(d,"#fff",1.1)+ln("M150 150Q150 108 200 104Q250 108 250 150M64 170Q66 154 106 152H150M336 170Q334 154 294 152H250M64 182H336M146 162H254","#fff",1.6)+re(60,202,280,4,"#e9ece6")+re(196,94,8,8,"#fff");};
S.add("level-en-B2",()=>pic(()=>sky([[0,"#74b0de"],[.6,"#cfe5ee"],[1,"#eef3e4"]])+glow(310,60,80,"#fff",.8)+cloud(30,50,1,"#fff",.85)+cloud(270,70,.6,"#fff",.7)+
 trunk(34,206,50,4)+foliage(43,34,154,26,24,10,13,DEEP)+trunk(370,206,50,4)+foliage(44,370,156,24,24,10,12,DEEP)+cone(56,206,64,"#3e6a4a",.2)+cone(348,206,60,"#3e6a4a",.2)+
 keep(P+"h",palm())+pa("M-10 206H410V300H-10Z","#8fbf6e")+
 pa("M60 222H340Q356 242 340 262H60Q44 242 60 222Z",lin([[0,"#a9d3e0"],[1,"#78acc2"]]))+grp(mirror(P+"h",222,.4),null)+streaks(37,12,70,330,226,258,"#fff",.6)+
 pa("M-10 222H58Q44 242 58 262H342Q356 242 342 222H410V300H-10Z","#8fbf6e")+re(0,266,400,5,"#e8ddc4")+dots(81,24,90,284,80,8,5,["#e0566a","#f49ab0","#fff"])+dots(82,24,310,284,80,8,5,["#e8a03c","#f4d26a","#fff"])));

/* C1: Tower Bridge at twilight. */
const tbTower=x=>re(x-14,96,28,108,"#c9b9a6")+re(x+6,96,8,108,"#9d8f8a")+pa(`M${x-16} 96L${x} 62L${x+16} 96Z`,"#5d6a86")+re(x-18,94,36,4,"#d8c9b6")+
 [-14,14].map(d=>re(x+d-2,72,4,24,"#c9b9a6")+pa(`M${x+d-3} 74l3-10 3 10Z`,"#5d6a86")).join("")+pa(box(x-6,110,4,10)+box(x+2,110,4,10)+box(x-6,136,4,10)+box(x+2,136,4,10),"#ffd690")+re(x-16,190,32,16,"#8d8080");
S.add("level-en-C1",()=>pic(()=>sky([[0,"#1d2350"],[.48,"#4b4a86"],[.78,"#d47f86"],[1,"#f6b27a"]])+stars(25,26,110)+glow(200,190,130,"#ffb784",.5)+
 blocks(51,-10,410,206,8,34,"#4b4579")+pa("M330 206L346 86L352 206Z","#5f5b92")+lights(52,0,176,400,30,.04,"#ffd99a",1.4,.6)+
 keep(P+"b",tbTower(150)+tbTower(250)+re(164,100,72,5,"#5b84b8")+re(164,112,72,5,"#5b84b8")+ln("M168 102h64M168 114h64","#cfe0f4",.8)+re(164,176,72,6,"#5b84b8")+
 ln("M136 100Q90 150 20 178M264 100Q310 150 380 178","#6f93c4",3)+ln("M20 182H136M264 182H380","#4a5578",5)+ln("M0 182h136M264 182h136","#ffd690",1,.8))+
 re(0,206,400,94,lin([[0,"#5a4c84"],[1,"#18193f"]]))+mirror(P+"b",206,.4)+streaks(54,30,10,390,212,296,"#ffcf9a",.45)));

/* C2: a snowy summit above the clouds at sunrise, a flag on the top. */
S.add("level-en-C2",()=>pic(()=>sky([[0,"#22376e"],[.4,"#6f7fb8"],[.68,"#f2b79c"],[1,"#fbe3c0"]])+stars(61,18,70)+disc(282,150,15,"#fff3d2",7)+
 pa("M-10 230L52 158L92 190L128 150L170 206V300H-10Z","#8f94c0",.75)+pa("M250 220L306 162L340 188L372 152L410 190V300H240Z","#8f94c0",.75)+
 pa("M70 300L196 82L330 300Z",lin([[0,"#8b97c4"],[1,"#4d5a92"]]))+pa("M196 82L330 300H214L206 214L222 168L204 132Z","#3d4a80",.55)+
 pa("M196 82L156 151L170 146L176 164L190 142L202 168L214 146L226 160L236 147Z","#fff")+pa("M196 82L236 147L226 160L214 146L206 156L202 120Z","#c9d3ee")+
 ln("M196 84V56","#4a3d33",2)+pa("M197 56L220 63L197 71Z","#d9573f")+
 cloudbank(62,-20,420,226,80,20,["#e7c8c6","#fff4ea"])+cloudbank(63,-20,420,256,60,26,["#f0d6cc","#fffaf3"])+birds([[112,96,1.5],[130,88,1.2],[94,86,1]],"#3a4676",1.3)));

/* ===================== Chinese (HSK) ===================== */
const karst=(x,b,w,h,c)=>pa(`M${F(x-w/2)} ${b}C${F(x-w/2)} ${F(b-h*.75)} ${F(x-w*.28)} ${F(b-h)} ${x} ${F(b-h)}C${F(x+w*.3)} ${F(b-h)} ${F(x+w/2)} ${F(b-h*.7)} ${F(x+w/2)} ${b}Z`,c);
/* HSK1: Li River karst peaks at Guilin, a bamboo raft at dawn. */
S.add("level-zh-1",()=>pic(()=>sky([[0,"#b4d6d6"],[.6,"#eef0e2"],[1,"#f8e9d0"]])+disc(250,96,14,"#fff8e2",5)+
 karst(60,180,70,100,"#bed3cf")+karst(130,180,50,120,"#bed3cf")+karst(300,180,60,110,"#bed3cf")+karst(360,180,50,90,"#bed3cf")+mist(150,40,"#f2f2e6",.8)+
 keep(P+"m",karst(100,200,60,80,"#8db2a6")+karst(170,200,44,96,"#8db2a6")+karst(236,200,54,70,"#8db2a6")+karst(320,200,70,104,"#8db2a6")+mist(176,30,"#eef0e2",.7)+
 karst(20,210,80,150,"#4f7e6c")+karst(390,210,80,140,"#4f7e6c")+karst(60,210,50,96,"#5c8a76")+foliage(45,30,206,40,4,8,6,["#3f6b5a","#527f68"])+foliage(46,380,206,40,4,8,6,["#3f6b5a","#527f68"]))+
 re(0,208,400,92,lin([[0,"#c9e0d8"],[1,"#8fb9ad"]]))+mirror(P+"m",208,.35)+streaks(43,18,40,360,214,296,"#fff",.6)+
 pa("M176 246H232L228 250H180Z","#4a4035")+pa("M218 246V234h3V246Z","#2f2b28")+pa("M213 234h13l-6.5-5Z","#2f2b28")+ln("M200 246l-14-26","#2f2b28",1)+ci(194,242,2.4,"#2f2b28")+ln("M210 254h-26","#fff",1,.6)+
 birds([[120,70,1],[136,80,.7]],"#5d7f78",1.1)));

/* HSK2: West Lake, Leifeng pagoda on its hill, willows and lotus. */
const zhPagoda=(cx,b,n,w0,h)=>{let s="";const step=h/(n+1);for(let i=0;i<n;i++){const y=b-i*step,w=w0*(1-i*.1);s+=re(cx-w*.32,y-step*.7,w*.64,step*.7,"#c4573f")+re(cx-w*.32,y-step*.7,w*.64,2.5,"#e8c27a")+roof(cx,y-step*.55,w,step*.4,"#3b3b48",.5);}
 const t=b-n*step;return s+ln(`M${cx} ${F(t)}V${F(t-step)}`,"#d9a53c",2.2);};
S.add("level-zh-2",()=>pic(()=>sky([[0,"#97b4d8"],[.5,"#f2d5d2"],[1,"#f8d6a6"]])+disc(290,140,15,"#fff0cf",5)+
 ridge(178,22,61,34,"#a9b3cb")+hill([[-10,200],[80,182],[150,168],[210,178],[270,196],[410,200]],"#7f9a8e")+foliage(47,150,176,60,8,12,8,["#6d8a7c","#86a291"])+
 keep(P+"w",zhPagoda(150,172,5,40,96)+pa("M244 200Q266 186 288 200H282Q266 192 250 200Z","#ece4d4")+mist(188,16,"#f6e2d6",.6))+
 re(0,200,400,100,lin([[0,"#e9d1c9"],[.5,"#a8b6c6"],[1,"#6f88a2"]]))+mirror(P+"w",200,.4)+streaks(47,22,10,390,206,296,"#fff4e0",.55)+
 pa("M-10 300V226Q40 214 90 230Q70 270 110 300Z","#56704a")+willow(40,228,150,["#6f9c4c","#a8c873"],21,140)+
 el(300,262,20,5,"#5f8a58")+el(340,276,24,6,"#4f7a4c")+el(258,284,22,5,"#5f8a58")+el(370,250,16,4,"#5f8a58")+pa("M336 262q-6-10 0-18q6 8 0 18Z","#f29ab4")+pa("M336 262q-12-4-10-12q8 2 10 12Zm0 0q12-4 10-12q-8 2-10 12Z","#f7b6c8")));

/* HSK3: Huangshan granite peaks above a sea of clouds, a pine on the cliff. */
const peak=(x,b,w,h,c,seed)=>{const r=rng(seed);let d=`M${F(x-w/2)} ${b}`;for(let i=1;i<5;i++){const t=i/5,yy=b-h*(Math.sin(t*3.14)*.7+.3*r());d+=`L${F(x-w/2+w*t-3)} ${F(yy+6)}L${F(x-w/2+w*t)} ${F(yy)}`;}return pa(d+`L${F(x+w/2)} ${b}Z`,c);};
const pine=(x,y,s)=>grp(ln("M0 0q10-30 4-58q-2-14 10-26","#3b302c",5)+ln("M6-40q-20-6-34-2M10-60q16-4 30 0M12-80q-12-6-24-4","#3b302c",2.4)+
 pa(blobs([[-30,-46,7],[-20,-47,8],[-10,-45,6],[24,-64,7],[34,-66,8],[44,-63,6],[0,-86,6],[10,-88,8],[20,-85,6],[-16,-72,5],[-6,-73,6]])+"M-38-46h34v5h-34ZM18-64h34v5h-34ZM-6-86h32v5h-32Z","#2f4a3c")+
 pa(blobs([[-24,-49,5],[-14,-50,5],[30,-68,5],[40,-66,4],[6,-90,5],[16,-89,4],[-10,-75,4]]),"#4f7058"),null,`translate(${x} ${y}) scale(${s})`);
S.add("level-zh-3",()=>pic(()=>sky([[0,"#6f86b7"],[.45,"#d7a6b0"],[.75,"#f8c88f"],[1,"#fde7b9"]])+disc(270,150,14,"#fff1cc",7)+
 peak(120,196,90,110,"#a49cb6",3)+peak(222,196,70,146,"#9e97b2",5)+peak(312,196,90,100,"#a49cb6",8)+mist(150,60,"#fbe1cc",.7)+
 peak(170,212,60,120,"#6a6688",11)+peak(262,212,80,96,"#6a6688",13)+ln("M164 120l-4 80M176 110l2 90M256 130l-3 70M270 124v80","#8c88a8",1.2,.6)+
 cloudbank(4,-20,420,196,30,16,["#e7cbd8","#fff7f0"])+
 pa("M-10 300V110Q30 120 50 160L70 170Q80 220 110 230L130 300Z","#43425a")+pa("M290 300L310 220Q330 190 350 200L370 150Q390 130 410 140V300Z","#4a4862")+ln("M10 150l20 60M40 180l14 50M350 210l-6 50M380 170l-4 60","#5d5b78",1.4,.8)+
 cloudbank(7,-20,420,250,60,22,["#e9d2de","#fffaf5"])+pine(40,140,.9)+birds([[160,90,1],[176,96,.7]],"#6b6688",1.1)));

/* HSK4: a pavilion among tall bamboo in morning light. */
const bamboo=(seed,n,x0,x1,w,c,nd,a)=>{const r=rng(seed);let s="",d="";for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),lean=(r()-.5)*14;s+=`M${F(x)} 310L${F(x+lean)} -10`;for(let y=F(20+r()*30);y<300;y+=44)d+=`M${F(x+lean*(1-y/300)-w/2)} ${y}h${w}`;}return ln(s,c,w,a)+ln(d,nd,1.4,a);};
const leaves=(seed,n,x0,x1,y0,y1,c,a)=>{const r=rng(seed);let d="";for(let i=0;i<n;i++){const x=F(x0+(x1-x0)*r()),y=F(y0+(y1-y0)*r()),k=r()<.5?-1:1;d+=`M${x} ${y}q${8*k}-3 ${16*k} 3q${-8*k} 1 ${-16*k}-3Z`;}return pa(d,c,a);};
S.add("level-zh-4",()=>pic(()=>sky([[0,"#eef3d8"],[.6,"#d6e8c2"],[1,"#b9d6a6"]])+glow(220,80,160,"#fffbe6",.9)+
 bamboo(3,18,-10,410,4,"#b9d3a0","#a5c28d",.8)+mist(150,80,"#eef4dc",.7)+bamboo(5,10,-10,410,6,"#8fb878","#7aa466",.9)+
 pa("M150 -10L240 -10L300 300H120Z","#fffde8",.22)+
 pa("M60 230Q200 214 340 230V300H60Z","#a7c88a")+pa("M184 300L192 236H210L220 300Z","#d9cfb2")+ln("M188 260h36M186 280h40","#c2b694",1.2)+
 re(176,210,52,6,"#b8ad96")+ln("M182 184v28M196 184v28M208 184v28M222 184v28","#a8443a",2.6)+ln("M180 200h44","#a8443a",1.4)+roof(202,188,78,30,"#3e4a44",.38)+pa("M202 150l-3 8h6Z","#c99a3a")+
 bamboo(9,6,-20,120,9,"#4f7f4c","#3a6538")+bamboo(11,6,290,420,9,"#4f7f4c","#3a6538")+leaves(13,26,-10,130,10,200,"#5e9152")+leaves(15,26,280,410,10,200,"#5e9152")+leaves(17,22,0,400,0,60,"#79a865",.8)));

/* HSK5: rice terraces at sunset with mushroom-roofed houses on the ridge. */
S.add("level-zh-5",()=>pic(()=>{let t="";const r=rng(5),cols=["#f6b989","#e99b8f","#f8cf9c","#d98a98"];for(let i=0;i<10;i++){const y=184+i*12+i*i*.6,a=8+i*1.6,p=[];for(let x=-20;x<=440;x+=40)p.push([x,F(y+a*Math.sin(x/60+i*.7)+r()*3)]);
  t+=hill(p,"#5a6a45")+hill(p.map(([x,y])=>[x,y+1.6+i*.12]),cols[i%4]);}
 return sky([[0,"#3d4a86"],[.4,"#b26f90"],[.7,"#f39a6c"],[1,"#fbd39a"]])+stars(9,10,60)+disc(200,140,18,"#ffe8b0",6)+
 ridge(160,36,71,34,"#8c5f86")+ridge(176,26,73,30,"#6c4c70")+mist(160,30,"#f7b08a",.6)+
 hill([[-10,186],[100,176],[200,182],[300,172],[410,180]],"#4f3d50")+foliage(48,80,178,60,5,10,6,["#3e3546","#54485a"])+foliage(49,330,174,60,5,10,6,["#3e3546","#54485a"])+t+
 [[118,172],[136,176],[296,166],[316,170]].map(([x,y])=>re(x-5,y,10,8,"#e8d0b0")+pa(`M${x-10} ${y+1}Q${x-8} ${y-12} ${x} ${y-12}Q${x+8} ${y-12} ${x+10} ${y+1}Z`,"#7a5e4a")).join("")+
 birds([[150,100,1],[166,92,.8]],"#5d4060",1.2);}));

/* HSK6: the Forbidden City corner tower over its moat at twilight. */
const jiaolou=()=>{const gold=lin([[0,"#f4c85a"],[1,"#c2852a"]]),red="#b3382e";return crenel(-10,410,170,170,"#8a4a4c")+re(-10,184,420,30,"#743d45")+re(-10,184,420,3,"#a8605a")+re(-10,206,420,8,"#5e3442")+
 re(150,150,100,22,red)+ln("M160 154v18M176 154v18M192 154v18M208 154v18M224 154v18M240 154v18","#7e2520",1.6)+re(158,156,84,6,"#ffcf7a",.55)+
 roof(200,154,156,18,gold,.45)+re(164,126,72,16,red)+re(170,130,60,4,"#ffcf7a",.5)+
 roof(200,130,124,16,gold,.45)+gable(200,122,40,18,red,"#e8b347")+gable(156,126,26,12,red,"#e8b347")+gable(244,126,26,12,red,"#e8b347")+
 roof(200,108,88,20,gold,.4)+gable(200,98,26,14,red,"#e8b347")+pa("M186 86h28l-14-6Z",gold)+ci(200,78,2.4,"#f4c85a");};
S.add("level-zh-6",()=>pic(()=>sky([[0,"#121a40"],[.5,"#2d3876"],[.8,"#7d5d93"],[1,"#e69a72"]])+stars(31,40,130)+
 disc(320,56,11,"#fff2d4",4)+glow(200,140,120,"#ffbe7a",.45)+
 keep(P+"j",jiaolou())+
 re(0,214,400,86,lin([[0,"#3a3a6e"],[1,"#111538"]]))+mirror(P+"j",214,.45)+streaks(61,26,10,390,220,296,"#ffcf7a",.4)+
 willow(34,226,110,["#33485a","#4d6478"],4)+willow(366,226,104,["#33485a","#4d6478"],8)));
})();
