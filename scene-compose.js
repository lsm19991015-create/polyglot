(function () {
'use strict';
/* PolyglotCompose: builds one situation picture from a small JSON spec (560x230 frame) in a quiet editorial
   style: a graded, muted palette per place, thin outlines tinted from each shape's own colour, soft ambient
   shadows, gradient walls/skies and floors, and light that follows the hour (see frameSvg / grader).
   Only fixed artist-authored markup and numbers enter the SVG: spec strings are looked up in the
   catalogues below and never copied into the output.  Same spec -> identical SVG. */
const ink='#38475a',mint='#8bcfbe',rose='#f4a9aa',blue='#adc8ee',butter='#f9d78d',ivory='#fffaf0',lilac='#c6b9e9',white='#fff',
  red='#e27c7c',tan='#e8c391',wood='#b98d67',slate='#56687a',glass='#e4f1fa',leaf='#6fbf95',grey='#d6dce4',navy='#4c5c7c',
  peach='#f8c9a4',orange='#f0a35e',brown='#a3785e',cream='#f4e6c8',dgrey='#8e9aac',pink='#f7c9d8',sand='#f1dfb4',dark='#2f3b4b',sea='#8fc3e3';
const n=v=>Math.round(v*10)/10;
const hex=h=>{if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16));};
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
/* Line work: no single heavy ink.  A filled shape gets an outline tinted from its own fill (a deeper shade of it);
   open strokes (details, creases, features) use a soft slate.  Width is set once on the frame. */
const LINE='#434c5e',EDGE=new Map();
const edge=(f,s)=>{if(s!==ink)return s;if(typeof f!=='string'||f[0]!=='#')return LINE;
  let v=EDGE.get(f);if(!v){v=mix(f.slice(0,7),'#1e2534',.56);EDGE.set(f,v);}return v;};
const sa=(f,s)=>s==='none'?'':` stroke="${edge(f,s)}"`;
/* large panels (counters, cabinets, boards, sofas) get a soft top-to-bottom falloff so they read as volumes */
const rect=(x,y,w,h,f=ivory,r=7,s=ink)=>{const g=`x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r?` rx="${r}"`:''}`;
  return `<rect ${g} fill="${f}"${sa(f,s)}/>`+(w>=48&&h>=34&&f[0]==='#'?`<rect ${g} fill="${U('d')}"/>`:'');};
const circ=(x,y,r,f=ivory,s=ink)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${sa(f,s)}/>`;
const ell=(x,y,rx,ry,f=ivory,s=ink)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}"${sa(f,s)}/>`;
const path=(d,f='none',s=ink)=>`<path d="${d}" fill="${f}"${sa(f,s)}/>`;
const W=(d,w,c=ink)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const dash=(d,c=LINE,w=1.8,a='5 6')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${a}"/>`;
const layer=(x,y,s,m)=>`<g transform="translate(${n(x)} ${n(y)})${s!==1?` scale(${+(+s).toFixed(3)})`:''}">${m}</g>`;
const rot=(a,cx,cy,m)=>`<g transform="rotate(${n(a)} ${n(cx)} ${n(cy)})">${m}</g>`;
const mirror=m=>`<g transform="scale(-1 1)">${m}</g>`;
/* paint servers live in each picture's own <defs>; "@@" becomes that picture's id prefix (see frame()) */
const U=k=>`url(#@@${k})`;
/* soft contact / ambient-occlusion shadow (radial falloff) */
const ground=(x,y,w,h=9)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w*1.06)}" ry="${n(h*1.35)}" fill="${U('o')}"/>`;
/* tonal shading and light, no outline */
const A8=o=>Math.round(o*255).toString(16).padStart(2,'0');
const shade=(d,o=.13,c='#1b2231')=>`<path d="${d}" fill="${c.length<5?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c}${A8(o)}"/>`;
const glint=(d,o=.4,w=2.2)=>`<path d="${d}" fill="none" stroke="#ffffff${A8(o)}" stroke-width="${w}"/>`;
const glow=(x,y,rx,ry,k='r')=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${U(k)}"/>`;
const fade=(a,m)=>`<g opacity="${a}">${m}</g>`;
const lines=(x,y,ws,gap=9,c=ink)=>path(ws.map((w,i)=>`M${n(x)} ${n(y+i*gap)}h${w}`).join(''),'none',c);
const rep=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('');
const star=(x,y,s=1,c=butter)=>layer(x,y,s,path('M0-8q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Z',c,'none'));

/* ---- time of day ---- */
const TIMES=['day','evening','night'];
/* tint a fill for the time of day (outdoor art, walls) */
const tone=(c,t,k=1)=>t===2?mix(c,'#3b4868',.34*k):t===1?mix(c,'#f2ae86',.14*k):c;
/* indoor walls: lamp-lit at night (soft lavender), warm in the evening */
const toneIn=(c,t)=>t===2?mix(c,'#9597c8',.36):t===1?mix(c,'#f6d2b4',.08):c;
const gIn=t=>[glass,'#f9cdaa','#46557c'][t];      // window glass seen from inside
const gOut=t=>[glass,'#fde4bd','#fbe09a'][t];     // building windows seen from outside (lit at night)
const skyOut=(t,day)=>[day,'#fbd6bd','#34425f'][t];
const moon=(x,y,r)=>glow(x,y,r*3,r*3,'m')+circ(x,y,r,'#f5e9c4','none')+circ(x-r*.3,y-r*.2,r*.22,'#e3d4a6','none')+circ(x+r*.35,y+r*.3,r*.16,'#e3d4a6','none');
/* window from inside: glass with a soft reflection, a small sky motif that changes with time, a sill,
   and the light it throws into the room (day: cool white, evening: warm) */
const win=(x,y,w,h,t,bars=true)=>{
  const g=gIn(t);let m=(t<2?`<path d="M${n(x+4)} ${n(y+h)}L${n(x+w-4)} ${n(y+h)}L${n(x+w+64)} 206L${n(x+58)} 206Z" fill="${U('b')}"/>`:'')+rect(x,y,w,h,g,6);
  if(t===0)m+=path(`M${n(x+w*.62)} ${n(y+h*.3)}q0-7 7-7 3-5 9-2 7 0 6 7Z`,white,'none');
  else if(t===1)m+=glow(x+w*.25,y+h*.8,Math.min(w,h)*.42,Math.min(w,h)*.3,'sun')+circ(x+w*.25,y+h*.8,Math.min(w,h)*.12,'#f6c48f','none');
  else m+=moon(x+w*.72,y+h*.26,Math.min(w,h)*.09)+star(x+w*.3,y+h*.22,.4,'#fbe7a6')+star(x+w*.2,y+h*.7,.3,'#fbe7a6');
  m+=shade(`M${n(x+w*.18)} ${n(y)}h${n(w*.16)}L${n(x+w*.02)} ${n(y+h*.55)}V${n(y+h*.3)}Z`,t===2?.06:.28,'#fff')+shade(`M${n(x+w*.44)} ${n(y)}h${n(w*.06)}L${n(x+w*.1)} ${n(y+h*.8)}V${n(y+h*.66)}Z`,t===2?.04:.2,'#fff');
  if(bars)m+=path(`M${n(x+w/2)} ${y}v${h}M${x} ${n(y+h/2)}h${w}`,'none','#8b95a4');
  return m+rect(x,y,w,h,'none',6,'#7e8798')+rect(x-4,y+h-1,w+8,5,'#f3eee6',2);
};
const sunAt=(x,y,r=17)=>path(rep(8,i=>{const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return `M${n(x+c*(r+6))} ${n(y+s*(r+6))}L${n(x+c*(r+13))} ${n(y+s*(r+13))}`;}),'none','#e6b75a')+circ(x,y,r,butter);
/* sky ornaments outdoors: a soft sun with a halo / a low glowing sun / a full moon and faint stars */
const celestial=(t,x,y)=>t===0?glow(x,y,60,60,'sun')+circ(x,y,14,'#fbe7b4','none'):t===1?glow(x,y+18,90,70,'sun')+circ(x,y+18,17,'#fbd3a0','none'):
  moon(x,y,12)+star(x-90,y+10,.55,'#fbe7a6')+star(x+40,y+34,.4,'#fbe7a6')+star(x-200,y-4,.5,'#fbe7a6')+star(x-300,y+20,.35,'#fbe7a6')+star(x-250,y+46,.3,'#fbe7a6');
const cloud=(x,y,s=1)=>layer(x,y,s,'<path d="M0 0q0-12 13-11 4-11 17-8 9-6 16 4 11 0 10 15Z" fill="#ffffffcc"/>');

/* ================= PEOPLE =================
   A person is drawn in local units (head centre 0,0, head radius 22, feet at y 93), facing right,
   exactly like KotobaScene.kit.person; places put it at a spot with a scale of about .7.
   LOOKS (index: who) -- pick by index in spec.people[].look:
    0 young woman, long brown hair, light skin, rose top        1 young man, short black hair, medium skin, blue top
    2 woman, black bob, light-medium skin, mint top             3 man, curly black hair, dark skin, butter top
    4 woman, chestnut ponytail, tan skin, lilac top             5 man, beard + glasses, brown skin, green sweater
    6 office man: dark suit, tie, side-part hair, light skin    7 office woman: navy suit, bun, medium skin
    8 STAFF: shop/cafe/station-shop clerk, mint apron, tan skin  9 DOCTOR: white coat, stethoscope, glasses, grey hair
   10 UNIFORM staff: navy uniform + peaked cap (station, airline, police, hotel bell, guard)
   11 child boy, short hair, butter tee                       12 child girl, pigtails, rose dress, dark skin
   13 older woman, grey bun, glasses, lilac cardigan          14 older man, bald with grey fringe, glasses, beige cardigan
   15 student in school blazer with ribbon, black hair        16 woman in blue headscarf, medium-brown skin
   17 young man in cap and mint hoodie, dark-brown skin       18 CHEF / cook: white hat and jacket
   19 NURSE / clinic staff: light-blue scrubs, bun            20 woman, red curly hair, fair skin, blue top
   21 manager: grey hair, suit with butter tie, glasses       22 HOTEL / bank / office-counter staff: vest + scarf, bob hair
   23 teen girl, long black hair, butter hoodie, medium skin
   24 baby  25 construction worker  26 police  27 firefighter  28 farmer  29 delivery rider  30 lab scientist  31 swimmer
   32 pilot  33 waiter  34 cleaner  35 hanbok  36 kimono  37 man, winter coat  38 woman, winter coat  39 office worker, loose tie
   40 pregnant woman  41 teacher
   Looks marked STAFF/DOCTOR/UNIFORM/CHEF/NURSE/HOTEL prefer the place's staff spots (behind counters). */
const SKIN=['#fbe0cc','#f4c9ab','#e4b08c','#c98f69','#a06d4f','#7a5340'];
const HC={blk:'#3f3a46',brn:'#725b66',dbr:'#5c4549',chs:'#a0654a',bld:'#e7c27a',red:'#c96f4f',gry:'#bcc0cb',wht:'#e6e6ee'};
const LOOKS=[
 {d:'young woman, long brown hair',h:'long',hc:HC.brn,sk:1,top:rose},
 {d:'young man, short black hair',h:'short',hc:HC.blk,sk:2,top:blue},
 {d:'woman, black bob',h:'bob',hc:HC.blk,sk:1,top:mint},
 {d:'man, curly hair, dark skin',h:'curly',hc:HC.blk,sk:5,top:butter},
 {d:'woman, ponytail, tan skin',h:'pony',hc:HC.chs,sk:3,top:lilac},
 {d:'man, beard and glasses, brown skin',h:'side',hc:HC.dbr,sk:4,top:leaf,beard:1,gl:1},
 {d:'office man in suit',h:'side',hc:HC.blk,sk:1,top:slate,o:'suit',tie:rose},
 {d:'office woman in suit',h:'bun',hc:HC.dbr,sk:2,top:navy,o:'suit',tie:null},
 {d:'shop / cafe staff with apron',h:'pony',hc:HC.brn,sk:3,top:white,o:'apron',ap:mint,staff:1},
 {d:'doctor in white coat',h:'side',hc:HC.gry,sk:1,top:white,o:'coat',inner:blue,gl:1,staff:1,steth:1},
 {d:'uniformed staff with cap',h:'cap2',hc:HC.blk,sk:2,top:navy,o:'uniform',staff:1},
 {d:'child (boy)',h:'short',hc:HC.chs,sk:1,top:butter,kid:1},
 {d:'child (girl)',h:'tails',hc:HC.blk,sk:5,top:rose,kid:1,skirt:rose},
 {d:'older woman',h:'bun',hc:HC.gry,sk:0,top:lilac,o:'cardigan',gl:1,old:1},
 {d:'older man',h:'bald',hc:HC.gry,sk:4,top:tan,o:'cardigan',gl:1,old:1},
 {d:'student in school blazer',h:'short',hc:HC.blk,sk:1,top:navy,o:'blazer'},
 {d:'woman in headscarf',h:'scarf',hc:blue,sk:3,top:rose},
 {d:'young man, cap and hoodie',h:'cap',hc:HC.blk,sk:5,top:mint,o:'hoodie',capc:rose},
 {d:'chef / cook',h:'chef',hc:HC.blk,sk:2,top:white,o:'chef',staff:1},
 {d:'nurse / clinic staff',h:'bun',hc:HC.brn,sk:1,top:'#bfe0ea',o:'scrubs',staff:1},
 {d:'woman, red curly hair',h:'curly',hc:HC.red,sk:0,top:blue},
 {d:'manager, grey hair, suit',h:'side',hc:HC.gry,sk:2,top:'#6b7a8f',o:'suit',tie:butter,gl:1,old:1},
 {d:'counter staff with vest and scarf',h:'bob',hc:HC.dbr,sk:1,top:white,o:'vest',vest:navy,scarf:rose,staff:1},
 {d:'teen girl, long black hair, hoodie',h:'long',hc:HC.blk,sk:2,top:butter,o:'hoodie'},
 {d:'baby / toddler',h:'baby',hc:HC.chs,sk:1,top:'#f6e3ae',o:'bib',kid:1,baby:1},
 {d:'construction worker, hard hat and safety vest',h:'hardhat',h2:'short',hc:HC.blk,sk:3,top:'#6f8096',o:'hivis'},
 {d:'police officer',h:'police',h2:'short',hc:HC.blk,sk:2,top:'#a9c4e2',o:'police'},
 {d:'firefighter',h:'firehat',h2:'short',hc:HC.dbr,sk:4,top:'#4b4f5c',o:'fire'},
 {d:'farmer, straw hat and dungarees',h:'straw',h2:'side',hc:HC.gry,sk:3,top:'#d98a7a',o:'farmer'},
 {d:'delivery rider with helmet',h:'helmet',h2:'short',hc:HC.blk,sk:1,top:'#4fae9a',o:'rider'},
 {d:'lab scientist, white coat, goggles',h:'goggles',h2:'bun',hc:HC.blk,sk:4,top:white,o:'lab',inner:lilac},
 {d:'swimmer, cap and swimsuit',h:'swimcap',h2:'bun',hc:HC.dbr,sk:1,top:'#4a7fb5',o:'swim',bare:1},
 {d:'pilot',h:'pilot',h2:'side',hc:HC.dbr,sk:1,top:white,o:'pilot'},
 {d:'waiter, dark vest and bow tie',h:'side',hc:HC.dbr,sk:3,top:white,o:'waiter'},
 {d:'cleaner, head cloth and rubber gloves',h:'bandana',h2:'bun',hc:HC.brn,sk:2,top:'#7fb6c4',o:'cleaner',glove:'#f4cf5e'},
 {d:'woman in hanbok',h:'binyeo',hc:HC.blk,sk:1,top:'#f6e6c4',o:'hanbok',gown:'#d9707f',wide:1},
 {d:'woman in kimono',h:'kanzashi',hc:HC.blk,sk:0,top:'#8f9fd6',o:'kimono',gown:'#8f9fd6',wide:1},
 {d:'man in winter coat and scarf',h:'short',hc:HC.dbr,sk:2,top:'#8a6a52',o:'wcoat',long:1,scarf:red},
 {d:'woman in winter coat and knitted hat',h:'beanie',h2:'long',hc:HC.chs,sk:1,top:'#c7566b',o:'wcoat',long:1,scarf:ivory,glove:'#6f86b8'},
 {d:'office worker in shirt sleeves, loosened tie',h:'side',hc:HC.blk,sk:2,top:'#dbe7f3',o:'shirt',tie:'#c9545c'},
 {d:'pregnant woman',h:'long',hc:HC.dbr,sk:2,top:'#b7d3a8',o:'belly'},
 {d:'teacher, glasses and cardigan',h:'bob',hc:HC.chs,sk:1,top:'#5f9c86',o:'cardigan',gl:1}
];
const skinOf=L=>SKIN[L.sk];
/* trousers: a quiet, tailored range instead of one ink colour */
['#3c4558','#2f3644','#4d5f7d','#3a3f4c','#5d5149','#4f5a48','#2e3340','#323b52','#4a4f5c','#5b6070','#2f3a55','#56677f','#4c3f44',
 '#7d7466','#8a7d69','#2f3644','#5a5450','#3b4352','#3f4552','#7b97ad','#4d5f7d','#3a3f4c','#3a4257','#46536b',
 '#f6e3ae','#55606f','#2c3a5c','#4b4f5c','#5b7fae','#3a4354','#56607a','#4a7fb5','#2b3040','#2a2d38','#5d8fa0','#d9707f','#8f9fd6','#3d434f','#4a4350','#39435a','#5b6a86','#6d6152'].forEach((c,i)=>{LOOKS[i].pt=c;});

function curlyCap(){
  const R=25,pts=[];for(let i=0;i<=8;i++){const a=Math.PI*(1.06+.88*i/8);pts.push([n(Math.cos(a)*R),n(Math.sin(a)*R-1)]);}
  let d=`M${pts[0][0]} ${pts[0][1]+8}L${pts[0][0]} ${pts[0][1]}`;
  for(let i=1;i<pts.length;i++)d+=`A6.6 6.6 0 0 1 ${pts[i][0]} ${pts[i][1]}`;
  return d+`L${pts[8][0]} ${pts[8][1]+8}Q12-12-4-9-16-4-24 8Z`;
}
const CURLY=curlyCap();
/* returns [behind-the-head, in-front-of-head] hair markup */
function hair(L){
  const c=L.hc;
  switch(L.h){
    case 'long':return [path('M-25-4q-7 26-3 38q8 3 15 0 3-9 1-18h24q-2 9 1 18 7 3 15 0 4-12-3-38Z',c),path('M-23 6q-3-29 23-29t23 29q-6-13-21-16-15 4-25 16Z',c)];
    case 'bob':return [path('M-26 0q-3 18 2 26 7 2 13-1 0-5-2-10h26q-2 5-2 10 6 3 13 1 5-8 2-26Z',c),path('M-23 3q-2-26 23-26t23 26q-6-9-23-11t-23 11Z',c)];
    case 'bun':return [circ(2,-24,9,c),path('M-22 1q-1-23 22-23t22 23q-8-12-22-13-14 1-22 13Z',c)];
    case 'pony':return [path('M-16-16q-24-2-23 22 1 14 9 24-3-18 9-32Z',c)+circ(-17,-13,4,rose),path('M-22 1q-1-23 22-23t22 23q-11-6-18-16-9 11-26 16Z',c)];
    case 'tails':return [path('M-22-4q-16 0-12 16 4 8 10 6-6-8 2-14Z',c)+path('M22-4q16 0 12 16-4 8-10 6 6-8-2-14Z',c),path('M-22 2q-1-24 22-24t22 24q-8-10-22-12-14 2-22 12Z',c)+circ(-21,-5,3,butter)+circ(21,-5,3,butter)];
    case 'curly':return ['',path(CURLY,c)];
    case 'bald':return [path('M-25 12q-4-12 1-24h48q5 12 1 24Z',c),path('M-7-14q7-4 14 0','none','#ffffff88')];
    case 'cap':return ['',path('M-22 2v-6q4 2 6 8Z',c)+path('M-23-3q0-21 23-21t23 21Z',L.capc||rose)+path('M14-5h17q6 0 4 5H12Z',L.capc||rose)+circ(0,-23,2.5,L.capc||rose)];
    case 'cap2':return ['',path('M-22 3v-8h6q-2 6 0 10Z',c)+path('M-21-6q-3-13 6-17 15-6 30 0 9 4 6 17Z',navy)+rect(-22,-9,44,6,dark,2)+path('M-14-3q15 6 31 0v-3H-14Z',dark)+circ(0,-15,3.2,butter)];
    case 'chef':return ['',path('M-20 0v-6q5 4 6 8Z',c)+path('M-19-8v-10q-11-5-5-17 7-8 15-3 6-9 17-3 12 0 9 12 9 6 0 13v8Z',white)+rect(-20,-12,40,9,white,3)];
    case 'scarf':return ['',''];
    case 'baby':return ['',path('M-8-20q2-8 9-8 7 1 5 7-2 4-6 2','none',c)+W('M-9-19q8-5 18 0',4,c)];
    case 'hardhat':return ['',SIDEB(c)+layer(0,-4,1,path('M-22-6q0-21 22-21t22 21Z','#f6c544')+path('M-5-27q5-3 10 0v20H-5Z','#fbdc86')+path('M-27-8q27-6 54 0 2 4-2 5-25-5-50 0-4-1-2-5Z','#f6c544'))];
    case 'police':return ['',SIDEB(c)+layer(0,-4,1,path('M-21-8q-9-9 0-15 21-9 42 0 9 6 0 15Z','#33466f')+rect(-21,-11,42,6,'#1f2a44',2)+path('M-15-4q15 7 30 0l-2-3h-26Z','#1b2233')+star(0,-17,.85,'#f3cf62'))];
    case 'firehat':return ['',SIDEB(c)+layer(0,-3.5,1,path('M-21-6q-1-22 21-22t21 22Z','#d9534c')+path('M-3-31q3-2 6 0l1 24h-8Z','#f1c653')+path('M-30-3q8-7 30-7t30 7q-14-2-30-2t-30 2Z','#d9534c')+path('M-7-19h14v6q-1 5-7 7-6-2-7-7Z','#f1c653'))];
    case 'straw':return ['',SIDEB(c)+layer(0,-5,1,ell(0,-9,35,7,'#ecd08c')+path('M-18-10q1-18 18-18t18 18q-18 5-36 0Z','#ecd08c')+path('M-18.5-13q18 6 37 0l-.3 4q-18 5-36.4 0Z','#a5674c')+path('M-27-7q6 3 12 3m30 0q7 0 13-3','none','#b8954f'))];
    case 'helmet':return [path('M-25 10q-4-38 25-38t25 38Z','#e9edf2'),path('M-25 9q-4-37 25-37t25 37h-5q1-18-7-20-13-3-26 0-8 2-7 20Z','#e9edf2')+path('M-3-28h6v17h-6Z','#4fae9a')+path('M-19-9q19-7 38 0l3-6q-22-9-44 0Z','#8fb9d8')+W('M-17 16q17 14 34 0',2.4,'#3a4354')];
    case 'goggles':return [circ(2,-24,9,c),path('M-22 1q-1-23 22-23t22 23q-8-12-22-13-14 1-22 13Z',c)+W('M-21-9q21-6 42 0',3,'#55606f')+rect(-15,-18,30,11,'#cfe9f5',5)+glint('M-9-15l-3 5m9-5-3 5',.8,2)];
    case 'swimcap':return ['',path('M-22-2q-1-24 22-24t22 24q-22-9-44 0Z','#d9534c')+glint('M-14-15q7-7 16-6',.5,2.6)+W('M-21-8q21-8 42 0',2.6,'#33466f')+rect(-14,-16,12,8,'#9fd4ea',4)+rect(2,-16,12,8,'#9fd4ea',4)];
    case 'pilot':return ['',SIDEB(c)+layer(0,-4,1,path('M-20-9q-10-8 1-14 19-9 38 0 11 6 1 14Z',white)+rect(-20,-12,40,7,'#20263a',2)+path('M-15-5q15 7 30 0l-2-3h-26Z','#151a28')+path('M-9-14q5-4 9 0 4-4 9 0-5 3-9 2-4 1-9-2Z','#f1c653'))];
    case 'bandana':return [path('M16-10q12 0 14 10-6 1-10-3-1 6-7 6Z','#f08f7e')+path('M-22 0q-3 8 1 12l5-4Z',c),path('M-22 1q-1-23 22-23t22 23q-8-10-22-12-14 2-22 12Z',c)+path('M-22-3q-2-22 22-22t22 22q-10-10-22-10t-22 10Z','#f08f7e')+circ(-9,-17,1.6,white,'none')+circ(0,-20,1.6,white,'none')+circ(9,-17,1.6,white,'none')];
    case 'binyeo':return [circ(2,16,10,c)+path('M-22 0q-3 12 6 18h32q9-6 6-18Z',c)+W('M-19 19h42',3.6,'#d8a640')+circ(24,19,3.2,'#6fbf95'),path('M-23 3q-1-26 23-26t23 26q-4-13-22-21-19 8-24 21Z',c)+path('M0-22v5','none','#ffffff55')+circ(0,-18,3,'#d9707f')];
    case 'kanzashi':return [circ(0,-25,11,c)+path('M-22-2q-3 12 4 17l4-14Z',c)+path('M22-2q3 12-4 17l-4-14Z',c),path('M-23 2q-1-25 23-25t23 25q-6-12-23-13-17 1-23 13Z',c)+rep(5,i=>{const a=i*1.2566;return circ(17+Math.cos(a)*4.4,-18+Math.sin(a)*4.4,3.4,'#f7b9c8');})+circ(17,-18,2.4,'#f3cf62','none')+path('M20-12v8m4-10v8','none','#d9707f')];
    case 'beanie':return [path('M-24-4q-7 26-3 38q8 3 14 0 3-9 1-18h24q-2 9 1 18 7 3 14 0 4-12-3-38Z',c),path('M-23 2q0-9 5-13h36q5 4 5 13-6-7-23-8-17 1-23 8Z',c)+layer(0,-5,1,circ(0,-29,6.5,ivory)+path('M-23-7q0-20 23-20t23 20Z','#6f86b8')+rect(-24,-12,48,9,'#93a7d3',4)+path('M-14-11v7m7-7v7m7-7v7m7-7v7m7-7v7','none','#6f86b8'))];
    default:return ['',path('M-22 1v-9q0-16 20-18 20-2 24 19-17-3-23-10-7 15-21 18Z',c)];
  }
}
/* short hair at the temples below a hat */
const SIDEB=c=>path('M-22 3v-10h6q-2 6 0 11Z',c)+path('M22 3v-10h-6q2 6 0 11Z',c);
const SCARF='M-28 8q-3-35 28-35t28 35q0 20-11 30h-34q-11-10-11-30ZM-17 4a17 19 0 1 0 34 0a17 19 0 1 0-34 0Z';
const TORSO='M-28.5 71-31 50c0-20 12-30 32-30s32 10 32 30l-2.5 21Z';
function torso(L,lineL,lineR){
  let m=path(L.long?'M-33 84-31 50c0-20 12-30 32-30s32 10 32 30l2 34Z':L.o==='belly'?'M-28.5 71-31 50c0-20 12-30 32-30 14 0 22 5 27 14 6 9 17 12 17 25 0 8-5 12-12 12Z':TORSO,L.top);
  switch(L.o){
    case 'suit':m+=path('M-10 21 0 46 10 21',white)+(L.tie?path('M-3 24h6l-1 4 3 14-5 5-5-5 3-14Z',L.tie):'')+path('M-11 22-17 44l9 3M11 22l6 22-9 3');break;
    case 'apron':m+=path('M-18 40h36v31h-36Z',L.ap)+path('M-15 40-9 22m24 18-6-18')+path('M-8 52h16v9h-16Z');break;
    case 'coat':m+=path('M-10 21 0 42 10 21',L.inner)+path('M0 42v29M-11 22-15 46l9 2M11 22l4 24-9 2')+path('M14 54h11v9H14Z');break;
    case 'uniform':m+=path('M-9 21 0 32 9 21',white)+circ(0,40,2,butter)+circ(0,51,2,butter)+circ(0,62,2,butter)+path('M-24 30h9m24 0h9','none',butter);break;
    case 'blazer':m+=path('M-10 21 0 40 10 21',white)+path('M-7 30l7 4 7-4v8l-7-4-7 4Z',red)+path('M-11 22-15 46m26-24 4 24');break;
    case 'hoodie':m+=path('M-20 25q20 16 40 0')+path('M-5 31v10m10-10v10')+path('M-14 56h28v12h-28Z');break;
    case 'cardigan':m+=path('M-10 21 0 38 10 21',white)+path('M0 38v33')+circ(-5,46,1.6,ink,'none')+circ(-5,57,1.6,ink,'none');break;
    case 'chef':m+=path('M-9 21 0 34 9 21')+circ(-6,42,2,ink,'none')+circ(6,42,2,ink,'none')+circ(-6,54,2,ink,'none')+circ(6,54,2,ink,'none');break;
    case 'scrubs':m+=path('M-9 21 0 33 9 21')+path('M10 48h12v9H10Z');break;
    case 'bib':m+=path('M-14 21q14 9 28 0 5 20-14 21-19-1-14-21Z',white)+path('M0 37q-5-4-3-6 2-1 3 1 1-2 3-1 2 2-3 6Z',red,'none')+path('M-29 60h58','none','#d9bd74');break;
    case 'hivis':m+=path('M-17 23 0 44 17 23 25 28 26 71H-26V28Z','#f08a3c')+W('M-25.5 58h51',6,'#f6f1b8')+W('M-17 26v28M17 26v28',5,'#f6f1b8')+path('M0 44v27','none','#8d4a1c');break;
    case 'police':m+=path('M-9 21 0 30 9 21')+path('M-3 28h6l-1 4 3 18-5 5-5-5 3-18Z','#2c3a5c')+path('M-24 28l9-4m30 0 9 4','none','#2c3a5c')+star(15,42,.9,'#f3cf62')+path('M-20 41h11v10H-20Z')+rect(-29,63,59,8,'#1f2a44',2)+rect(-4,63,9,8,'#f3cf62',1);break;
    case 'fire':m+=path('M0 24v47','none','#f1c653')+W('M-29.5 60h60',7,'#f1c653')+W('M-29.5 60h60',2.4,'#f4f6f8')+W('M-28 38h56',6,'#f1c653')+W('M-28 38h56',2,'#f4f6f8')+path('M-11 21q11 12 22 0l2 6q-13 11-26 0Z','#6a4b46');break;
    case 'farmer':m+=path('M-25 34h50M-30 46h12m36 0h12M-16 25v10m32-10v10','none','#a85f52')+path('M-15 40h30v31h-30Z','#5b7fae')+path('M-28 60h13v11h-14Zm43 0h13l1 11h-14Z','#5b7fae')+W('M-13 41-17 24M13 41l4-17',5,'#5b7fae')+circ(-12,43,2,butter)+circ(12,43,2,butter)+path('M-7 48h14v10H-7Z')+path('M-14 20q14 11 28 0l3 7-6 16-6-2 2-11q-7 4-14 1Z',white);break;
    case 'rider':m+=path('M0 26v45')+path('M-31 48q31 8 62 0v8q-31 8-62 0Z','#e9edf2')+path('M-11 21q11 9 22 0l1 6q-12 8-24 0Z','#3a4354')+W('M-26 24 -9 71',4,'#3a4354');break;
    case 'lab':m+=path('M-10 21 0 42 10 21',L.inner)+path('M0 42v29M-11 22-15 46l9 2M11 22l4 24-9 2')+path('M12 53h13v11H12Z')+W('M16 53v-7',3,'#e27c7c')+W('M21 53v-6',3,'#5b9bd0')+circ(-4,54,1.4,ink,'none')+circ(-4,63,1.4,ink,'none');break;
    case 'swim':m+=path('M-11 20q11 13 22 0','none',white)+W('M-30 44h60',5,white)+W('M-30 44h60',2,'#d9534c');break;
    case 'pilot':m+=path('M-9 21 0 30 9 21')+path('M-3 28h6l-1 4 3 20-5 5-5-5 3-20Z','#20263a')+[-1,1].map(k=>W(`M${k*17} 25l${k*9} 6`,7,'#20263a')+W(`M${k*19} 24.500l${k*3} 6m${k*1} -4l${k*3} 6`,1.700,'#f1c653')).join('')+path('M11 42q4-3 7 0 3-3 7 0-4 3-7 2-3 1-7-2Z','#f1c653')+path('M-22 42h12v11h-12Z')+rect(-29,64,59,7,'#20263a',2);break;
    case 'waiter':m+=path('M-20 24 0 54 20 24 27 30 27 71H-26V30Z','#2f323e')+circ(0,60,1.7,'#cfd5df','none')+circ(0,67,1.7,'#cfd5df','none')+path('M0 29-9 24v10Zm0 0 9-5v10Z','#c04a52')+circ(0,29,2.6,'#c04a52');break;
    case 'cleaner':m+=path('M-9 21 0 31 9 21',white)+path('M-19 42h38v29h-38Z','#f3efe4')+path('M-19 42-14 24m33 18-5-18')+path('M-9 53h18v11H-9Z');break;
    case 'hanbok':m+=path('M-29 47q29 7 58 0l1 24h-60Z',L.gown)+path('M-18 54v16m9-15v16m9-16v16m9-16v16m9-17v16','none','#a94f5e')+path('M-11 20 3 40M11 20 1 34','none')+W('M-11 20 3 39M11 20 2 33',4.6,white)+path('M2 38q-9-3-8 3 3 4 8-1Zm0 1q-7 9-4 27h7q-4-15 1-26Zm2 0q4 9 11 18l5-4Q12 45 6 37Z','#7a5fa8');break;
    case 'kimono':m+=[[-21,40],[22,37],[-23,66],[21,67]].map(p=>circ(p[0],p[1],3.4,'#f7c9d8','none')+circ(p[0],p[1],1.2,'#f3cf62','none')).join('')+path('M-11 20 6 44M11 20-4 41','none')+W('M-11 20 5 43M11 20 1 34',4.4,white)+rect(-29,46,58,15,'#e39a6b',2)+W('M-28 53.500h56',3,'#b8424f')+circ(0,53.500,2.600,'#f3cf62');break;
    case 'wcoat':m+=path(L.long?'M3 38v46':'M3 38v33')+circ(-6,50,2.4,dark)+circ(-6,62,2.4,dark)+(L.long?circ(-6,74,2.4,dark):'')+path('M14 60h11m-49 0h11')+path('M8 28h12l3 27H11Z',L.scarf)+path('M12 50v5m4-5v5m4-5v5')+path('M-18 18q18 12 36 0 5 7 1 12-19 12-38 0-4-5 1-12Z',L.scarf);break;
    case 'shirt':m+=path('M-10 21 0 36 10 21',skinOf(L))+path('M-11 21-14 31-4 30M11 21l3 10-10-1',white)+path('M0 36v35')+rot(7,0,36,path('M-4 35h8l-1.500 5 3 18-5.500 6-5.500-6 3-18Z',L.tie))+path('M13 41h11v10H13Z');break;
    case 'belly':m+=path('M-10 20q10 13 20 0',skinOf(L))+shade('M-12 73q-6-6-6-14 8 10 26 9 20-1 31-12-1 13-10 17Z',.13)+path('M-17 44q9-9 24-8','none','#7d9a6e')+glint('M29 45q6 5 6 12',.45,2.6);lineR=0;break;
    case 'vest':m+=path('M-16 24 0 52 16 24 26 30 26 71H-26V30Z',L.vest)+path('M-9 21q9 10 18 0l3 6-12 6-12-6Z',L.scarf);break;
  }
  if(L.steth)m+=path('M-9 23q-6 22 6 26m12-26q6 22-6 26M-3 49q3 6 6 0','none',dgrey)+circ(0,52,3,dgrey);
  m+=shade('M-28.5 71-31 50c0-13 6-23 16-28-7 10-9 25-8 49Z',.12)+(L.long?'':shade('M-29 66h59.6l-.6 5h-58.4Z',.1))+glint('M8 25q14 3 19 16',.3,2);
  if(lineL)m+=path('M-20 48v20');
  if(lineR)m+=path('M19 48v19');
  return m;
}
const LEGS='M-20 64V87l-9 6h19l1.5-29ZM7.5 64l1.5 29h19l-9-6V64Z';
const SHOE='#2a2f3b';
const shoes=(a,b)=>path(`M${a} 87.5q-10 2-10 5.5h18v-5.5Z`,SHOE)+path(`M${b} 87.5v5.5h18q0-3.5-10-5.5Z`,SHOE);
/* leg and foot parts for the newer poses and looks */
const legCol=L=>L.skirt||L.bare?mix(SKIN[L.sk],'#3a3540',L.bare?0:.25):L.pt;
const limb=(d,c,w=10.4)=>W(d,w+3,edge(c,ink))+W(d,w,c);
const shoeAt=(x,y,a=0,L={})=>layer(x,y,1,rot(a,0,0,path('M-7-6.5h9q8 1.500 9 7h-18Z',L.bare?SKIN[L.sk]:L.baby?white:SHOE)));
const gownLegs=(L,k=0)=>shoeAt(-13+k,92,0,L)+shoeAt(9+k,92,0,L)+(L.o==='hanbok'?path('M-29 62h58q8 14 10 27-39 6-78 0 2-13 10-27Z',L.gown)+path('M-16 66q-5 11-7 23m13-22q-2 11-3 23m13-23v23m10-23q2 11 3 23m6-24q4 11 7 22','none','#a94f5e'):
  path('M-28 62h56l-2 27q-26 4-52 0Z',L.gown)+path('M8 64q-1 14-6 26','none')+[[-15,76],[15,80],[-4,84]].map(p=>circ(p[0],p[1],3.4,'#f7c9d8','none')+circ(p[0],p[1],1.2,'#f3cf62','none')).join(''));
const bareLegs=L=>limb('M-14 66V88',SKIN[L.sk],9)+limb('M14 66V88',SKIN[L.sk],9)+shoeAt(-15,92,0,L)+shoeAt(14,92,0,L)+path('M-27 62h54l1 12H3l-3-5-3 5h-25Z',L.pt);
const legsStand=L=>L.baby?path('M-24 62h48l-1 22q-10 6-19 0l-4-8-4 8q-9 6-19 0Z',L.pt)+shoeAt(-13,92.5,0,L)+shoeAt(12,92.5,0,L):L.gown?gownLegs(L):L.bare?bareLegs(L):(L.skirt?path('M-28 62h56l7 17h-70Z',L.skirt)+shade('M-28 62h56l2 5h-60Z',.14)+path('M-14 77v10l-9 6h16l2-16m10 0 1 16h16l-9-6V77',mix(SKIN[L.sk],'#3a3540',.25))+shoes(-15,13):
  path(LEGS,L.pt)+shoes(-20,9));
const legsSit=L=>L.gown?shoeAt(-13,91,0,L)+shoeAt(11,91,0,L)+path('M-29 60h58q6 12 4 26-33 6-66 0-2-14 4-26Z',L.gown)+path('M-15 70q-3 9-3 17m18-16v18m15-19q3 9 3 17','none',mix(L.gown,'#3a2540',.3)):path('M-20 72v14l-9 5h17l2-19m20 0 1 19h17l-9-5V72',L.skirt?mix(SKIN[L.sk],'#3a3540',.25):L.bare?SKIN[L.sk]:L.pt)+path('M-29 60h58v10q0 7-7 7h-44q-7 0-7-7Z',L.skirt||L.pt)+shade('M-29 70h58q0 7-7 7h-44q-7 0-7-7Z',.16);
const legsWalk=L=>L.gown?gownLegs(L,4):L.bare||L.baby?limb('M-7 62-18 85',legCol(L))+limb('M8 62 19 85',legCol(L))+shoeAt(-19,91,0,L)+shoeAt(21,91,0,L):W('M-7 62-18 86',11.5,L.pt)+W('M8 62 19 86',11.5,L.pt)+path('M-27 84h12q4 0 4 5v2h-17Z',SHOE)+path('M14 84h12q7 1 7 7H13Z',SHOE);
const legsRun=L=>L.bare||L.baby?limb('M-7 60-16 74-33 78',legCol(L))+limb('M8 60 27 70 21 86',legCol(L))+rot(80,-38,78,shoeAt(-38,81,0,L))+shoeAt(23,92,0,L):W('M-7 60-16 74-33 78',10.5,L.pt)+W('M8 60 27 70 21 88',10.5,L.pt)+path('M-38 72q-6 6-2 10l5-1Z',SHOE)+path('M16 86h13q6 1 6 6H15Z',SHOE);
const sleeve=(x1,y1,x2,y2,c,b=0)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,cx=n((x1+x2)/2-dy/l*b),cy=n((y1+y2)/2+dx/l*b),d=`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;return W(d,10.6,edge(c,ink))+W(d,7.6,c);};
/* bent arm along a path (elbows), and wide sleeves */
const sleeveD=(d,c,w=7.6)=>W(d,w+3,edge(c,ink))+W(d,w,c);
const handAt=(x,y,sk)=>circ(x,y,5.2,sk);
/* moods: bold features that still read when the picture is small. mouth: kept by the pose (sing, cough, whisper) */
const TEAR='#8fd0f5',FXC='#7d8da3';
const drop=(x,y,s=1)=>layer(x,y,s,path('M0-7q6 7 4 11-4 4-8 0-2-4 4-11Z',TEAR));
const MOUTH={
  sing:()=>ell(1,13,5.5,6,'#8f3b49')+ell(1,16,3.4,2.4,'#ee9a9c','none'),
  cough:()=>ell(1,12,3,2.6,'#8f3b49'),
  whisper:()=>ell(3,12,2.6,3.2,'#8f3b49'),
  foam:()=>path('M-6 10q7-3 14 0 4 4-1 7-6 3-12 0-5-3-1-7Z',white)
};
function moodFace(L,mood,mouth){/* 'closed': eyes stay shut */
  const sk=skinOf(L),dk=L.sk>=4,e=dk?'#1d1920':'#353d4f',w=2.6,
    bc=L.old||L.hc===HC.gry?(dk?'#d5d8e0':'#858a98'):mix(L.hc==blue?HC.blk:L.hc,dk?'#120f14':'#202020',dk?.75:.4),bl=dk?'#cf6a66':'#f0888f';
  const l=(d,c=e,k=w)=>W(d,k,c),br=d=>W(d,5.6,sk)+W(d,2.7,bc),dots=(x=0,y=0,r=2.3)=>circ(-7.5+x,3+y,r,e,'none')+circ(8+x,3+y,r,e,'none'),
    blush=(a='b0',r=4.4)=>`<ellipse cx="-13.500" cy="9" rx="${r}" ry="${n(r*.62)}" fill="${bl}${a}"/><ellipse cx="14.500" cy="9" rx="${r}" ry="${n(r*.62)}" fill="${bl}${a}"/>`;
  let eyes='',mo='',brow='',fx='';
  switch(mood){
    case 'smile':eyes=dots();brow=br('M-11.500-4.500q4-2.500 7.500-.5M4.500-5q4-2 7.500.5');mo=l('M-8 8.500q8.500 9.500 17 0');fx=blush();break;
    case 'laugh':eyes=l('M-12.500 4.500q5-7.500 9.500 0M3.500 4.500q5-7.500 9.500 0');brow=br('M-12-5.500q4-3 8-1M4.500-6.500q4-2 8 1');
      mo=path('M-9 8q9 2.500 18 0 .5 12-9 12t-9-12Z','#8f3b49')+path('M-7.500 9.200q7.500 1.800 15 0l-.6 3q-6.900 1.600-13.800 0Z',white,'none')+ell(0,17.500,4.500,2,'#ee9a9c','none');fx=blush();break;
    case 'sad':eyes=l('M-13 5q2-4.500 8.500-4.800M13.500 5q-2-4.500-8.500-4.800',e,1.9)+dots(.2,1.800,2.500)+drop(-11.500,12,.55);brow=br('M-13.500-2.500q5-1.500 9-5.500M14-2.500q-5-1.500-9-5.500');mo=l('M-5 15.500q5.500-6 11 0');break;
    case 'cry':eyes=l('M-12 2q4.500 5 8.500.5M4.500 2.500q4 4.500 8.500-.5');brow=br('M-13.500-3-4.500-7.500M14-3 5-7.500');
      mo=path('M-7 18q0-8 7.500-8t7.500 8q-7.500-3-15 0Z','#8f3b49');fx=path('M-12.500 5.500q-7 9-4.500 14 4.500 4 7.500-1 1-6 0-12Z',TEAR)+path('M13.500 5.500q7 9 4.500 14-4.500 4-7.500-1-1-6 0-12Z',TEAR);break;
    case 'angry':fx=blush('90',5.4);eyes=dots(0,1);brow=W('M-14-6-3.500-.5M14.500-6 4-.5',6.4,sk)+W('M-14-6-3.500-.5M14.500-6 4-.5',3.5,bc);
      mo=path('M-7 16.500q0-6.500 7.500-6.500t7.500 6.500Z',white)+l('M-2.500 10.500v6M3.500 10.500v6',e,1.5);
      fx+=layer(26,-24,1.15,W('M-6-2q4 0 4-5M2-7q0 5 5 5M7 2q-5 0-5 5M-2 7q0-5-4-5',3,'#d9453f'));break;
    case 'surprised':eyes=circ(-7.5,2.500,5,white)+circ(8,2.500,5,white)+circ(-7.5,2.500,2.200,e,'none')+circ(8,2.500,2.200,e,'none');brow=br('M-12.500-7.500q4.500-4 8.500-1M4.500-8.500q4.500-3 8.500 1');
      mo=ell(.5,14,4.200,5.400,'#8f3b49');fx=W('M-19-30l-5-7M0-34v-8M19-30l5-7',2.8,FXC);break;
    case 'worried':eyes=dots(0,1);brow=br('M-13.500-3-4-7.500M14-3 4.500-7.500');mo=l('M-7 13.500q2.400-4.500 4.800 0t4.800 0 4.800 0');fx=drop(23,-6,1.250);break;
    case 'cold':eyes=dots(0,1);brow=br('M-13.500-3-4-7.500M14-3 4.500-7.500');mo=path('M-7 10h15v6h-15Z',white)+l('M-7 13h15M-2 10v6M3 10v6',e,1.300);fx=blush('c0',4);break;
    case 'tired':eyes=path('M-12 3.500h9a4.500 4 0 0 1-9 0Z',e,'none')+path('M3.500 3.500h9a4.500 4 0 0 1-9 0Z',e,'none')+l('M-13 3h11M2.500 3h11')+l('M-11 10q3.500 1.800 7 0M4.500 10q3.500 1.800 7 0','#8a6fa0',1.7);brow=br('M-13-3.500q4-1.500 8.500-2.500M13.500-3.500q-4-1.500-8.500-2.500');
      mo=ell(.5,15,3.6,2.2,'#8f3b49');fx=path('M25 14q3-6 8-3 6-3 8 2 5 1 2 5-4 3-8 1-5 3-7-1-5 0-3-4Z','#f4f7fb',FXC);break;
    case 'shy':eyes=dots(1.5,2,2.1)+l('M-11 3.500q1.500-3.500 5-3.500t5 2.500M4.500 3.500q1.500-3.500 5-3.500t5 2.500',e,1.900);brow=br('M-12.500-4-5-6.500M13-4 5.500-6.500');mo=l('M-4 14q2.200 3 4.500.3 2.300 2.700 4.500-.3',e,2.300);
      fx=blush('e0',5.4)+l('M-16.500 11l2-4m1.500 4 2-4M11.500 11l2-4m1.500 4 2-4',dk?'#8f3b3b':'#d9616b',1.500);break;
    default:eyes=dots();brow=br('M-11.500-4.500q4-1.500 7.500 0M4.500-4.500q4-1.500 7.500 0');mo=l('M-5 12q5.500 2 11 0');fx=blush('70',3.6);
  }
  if(mouth==='closed'&&mood!=='cry'&&mood!=='laugh')eyes=l('M-12 2.500q4.300 4 8.600 0M4 2.500q4.300 4 8.600 0');
  if(MOUTH[mouth])mo=MOUTH[mouth]();
  if(L.beard)mo=`<ellipse cx=".5" cy="13.500" rx="10.500" ry="7.500" fill="${mix(sk,'#ffffff',.12)}"/>`+mo;
  return [(L.beard?path('M-19 7q1 17 19 17t19-17q-6 7-19 7t-19-7Z',L.hc):''),brow+eyes+mo+(L.gl?circ(-7.5,3,6.2,'none')+circ(8,3,6.2,'none')+path('M-1.300 2.400q1.500-1 3 0'):'')+fx];
}
function face(L,k,mood,gaze){
  if(mood||gaze||MOUTH[k]){
    let a;if(mood)a=moodFace(L,mood,k);else if(MOUTH[k])a=moodFace(L,'smile',k);
    else{const beard=L.beard?path('M-19 7q1 17 19 17t19-17q-6 7-19 7t-19-7Z',L.hc):'';a=[beard,face(L.beard?Object.assign({},L,{beard:0}):L,k)];}
    return a[0]+(gaze?layer(gaze[0],gaze[1],1,a[1]):a[1]);
  }
  const sk=skinOf(L);let m='';
  if(k==='closed')m+=path('M-11 3q3.5 3 7 0m8 0q3.5 3 7 0');
  else m+=circ(-7,3,1.6,ink,'none')+circ(8,3,1.6,ink,'none');
  if(L.beard)m+=path('M-19 7q1 17 19 17t19-17q-6 7-19 7t-19-7Z',L.hc);
  if(k==='open')m+=path('M-4 9q4.5 7 9 0Z',rose);
  else if(k==='worry')m+=path('M-3 12q4-3 8 0');
  else m+=path('M-3 10q4 3 8-1');
  if(L.gl)m+=circ(-7,3,5.4,'none')+circ(8,3,5.4,'none')+path('M-1.6 2.4q2.1-1.4 4.2 0');
  m+=`<path d="M-12 8h0M13 8h0" stroke="${rose}8c" stroke-width="5"/>`+(L.h==='bald'||L.old?'':path('M-10.5-4.5q3.5-2 7 0M4.5-4.5q3.5-2 7 0','none',mix(L.hc==blue?HC.blk:L.hc,'#202020',.35)));
  return m;
}
function headAll(L,k,mood,gaze){
  const sk=skinOf(L),[hb,hf]=hair(L);
  let m=path('M-8 18v8q8 8 16 0v-8',sk)+shade('M-8 17q8 9 16 0v6q-8 7-16 0Z',.2);
  if(L.h==='scarf')m+=path('M-27 8q-2 22 8 34h38q10-12 8-34Z',L.hc);
  m+=hb+circ(0,0,22,sk)+hf+(/^(long|bob|bun|pony|tails|curly|side)$/.test(L.h)?glint(L.h==='curly'?'M-14-18q8-5 17-4':'M-15-13q7-7 17-6',.32,2.6):'');
  if(L.h==='scarf')m+=`<path d="${SCARF}" fill="${L.hc}" stroke="${ink}" fill-rule="evenodd"/>`;
  return m+face(L,k,mood,gaze);
}
/* pose catalogue. F/B = front/back arm [handX, handY, bend]; facing right.
   hold: where an item sits ('F' hand, 'two' between both hands, 'lap'); sit: needs a seat. */
const POSES={
 stand:{},
 wave:{F:[44,-4,-12],fx:'wave',face:'open'},
 point:{F:[58,27,-3],fx:'finger'},
 hold:{F:[40,48,9],hold:'F',item:1},
 sit:{sit:1,hold:'lap',item:1},
 'sit-eat':{sit:1,hold:'eat',item:1},
 'sit-read':{sit:1,F:[18,46,6],B:[-14,46,-6],hold:'two',def:'book-open',item:1},
 'sit-phone':{sit:1,F:[12,44,7],B:[-8,46,-7],hold:'two',def:'smartphone',item:1,small:1},
 'sit-toast':{sit:1,F:[36,-6,-8],hold:'F',def:'beer',item:1,face:'open'},
 read:{F:[18,48,6],B:[-14,48,-6],hold:'two',def:'book-open',item:1},
 write:{sit:1,hold:'write',def:'pencil',item:1},
 phone:{F:[19,4,-15],hold:'ear',def:'smartphone',item:1},
 bow:{tilt:28,face:'closed'},
 walk:{legs:'walk',F:[26,60,-6],B:[-26,58,6],hold:'walk',item:1},
 run:{legs:'run',tilt:9,F:[32,40,-14],B:[-30,50,12],fx:'speed',face:'open'},
 think:{F:[10,25,20],B:[8,52,-12],fx:'dots'},
 cheer:{F:[40,-14,-6],B:[-40,-14,6],face:'open',fx:'joy'},
 sorry:{F:[7,26,9],B:[-4,26,-9],tilt:10,face:'worry',fx:'sweat'},
 carry:{F:[27,52,6],B:[-24,52,-6],hold:'carry',def:'box',item:1},
 present:{F:[48,2,-14],hold:'stick',fx:'pointer',face:'open',item:1},
 sleep:{sit:1,face:'closed',fx:'zzz',nod:1},
 applaud:{F:[6,38,10],B:[-2,38,-10],fx:'clap',face:'open'},
 toast:{F:[36,-6,-8],hold:'F',def:'beer',item:1,face:'open'},
 /* newer poses, drawn by figureX: hands F/B are [x, y, bend] where they end up in the picture (after dx/dy/tilt);
    far: the back arm reaches forward behind the body; ht head turn; gaze shifts the features; legs from LEGX;
    art returns tools and effects; hd where the head centre is (default 0,0) */
 lie:{x:1,item:1,hd:[-50,70]},
 crouch:{x:1,item:1,hold:'F',legs:'crouch',dy:17,F:[46,64,7],F0:[9,72,12],B:[-8,72,-12],hd:[0,17]},
 kneel:{x:1,item:1,hold:'F',legs:'kneel',dy:12,tilt:6,F:[50,64,8],B:[42,74,6],far:1,hd:[6,13]},
 reach:{x:1,item:1,hold:'F',keep:1,legs:'tiptoe',dy:-3,tilt:4,F:[38,-42,7],ht:6,gaze:[4,-6],hd:[4,-2]},
 push:{x:1,legs:'walk',tilt:12,F:[58,42,9],B:[58,33,6],far:1,ht:-4,gaze:[4,0],hd:[13,1],fx:'effort'},
 pull:{x:1,legs:'brace',tilt:-13,F:[46,48,7],B:[53,44,5],far:1,gaze:[4,0],hd:[-14,2],fx:'effort'},
 lift:{x:1,item:1,keep:1,def:'box',over:1,ht:0,gaze:[0,-4]},
 climb:{x:1,item:1,hold:'F',legs:'climb',F:[39,-14,7],B:[41,22,4],far:1,ht:-6,gaze:[3,-5]},
 swim:{x:1,hd:[24,65]},
 ride:{x:1,legs:'ride',dx:-15,dy:-35,tilt:9,F:[19,35,8],B:[23,33,4],far:1,gaze:[4,0],hd:[-6,-34]},
 drive:{x:1,sit:1,F:[20,50,14],B:[-20,50,-14],art:c=>({over:W('M-21 56a21 21 0 1 0 42 0a21 21 0 1 0-42 0',7.4,edge(slate,ink))+W('M-21 56a21 21 0 1 0 42 0a21 21 0 1 0-42 0',4.6,slate)+W('M-19 57h38M0 57v18',4.4,slate)+circ(0,57,6,dgrey)})},
 type:{x:1,sit:1,gaze:[3,3],art:c=>{const r=c.o.rest!=null?Math.min(c.o.rest,60):60;return {F:[31,r-5,8],B:[17,r-4,-7],over:path(`M46 ${r-3}h5l9-29h-4.500Z`,'#8fa3bb')+rect(6,r-4,45,4.6,grey,2)};}},
 stir:{x:1,gaze:[2,3],art:c=>{/* the pot stands on the counter when there is one */const d=c.o.rest!=null?Math.max(-34,Math.min(0,c.o.rest-73)):0,L1=`M33 ${n(24-d*.45)} 13 62`;return {B:[-15,58+d,-7],F:[33,n(30+d*.55),10],over:layer(0,d,1,W(L1,5,edge(tan,ink))+W(L1,2.8,tan)+path('M-13 54h42v14q0 7-7 7h-28q-7 0-7-7Z',slate)+ell(8,54,22,5,'#e9b15f')+W('M20 48 15 55',2.8,tan)+rect(-24,57,12,5,dark,2)+rect(28,57,12,5,dark,2)+glint('M-7 61v7',.35,2.4)),fx:d<-8?'':layer(2,36,.8,path('M0 0q-4-4 0-8t0-8','none',FXC))};}},
 sweep:{x:1,item:1,tilt:6,ht:4,gaze:[4,3],art:c=>longTool(/mop/.test(c.item)?'mop':/rake/.test(c.item)?'rake':c.it&&!/broom/.test(c.it)?c.it:'broom',13,26,55,80,.12,.55)},
 sing:{x:1,face:'sing',B:[-46,22,-9],F:[27,30,12],ht:-5,art:c=>({over:W('M25 28 16 19',6.4,edge(slate,ink))+W('M25 28 16 19',4,slate)+circ(13.5,17.5,5.2,dgrey),fx:note(48,-14,1.15)+note(66,8,.9)+note(-44,-16,.9)})},
 dance:{x:1,legs:'dance',tilt:-7,F:[44,-18,7],B:[-50,30,-8],ht:6,face:'open',hd:[-7,1],art:c=>({fx:note(66,-10,1)+note(-46,-14,1.1)})},
 stretch:{x:1,tilt:0,ht:7,F:[5,-37,34],B:[-5,-37,-34],face:'closed'},
 jump:{x:1,legs:'jump',dy:-20,F:[42,-34,7],B:[-42,-34,-7],face:'open',hd:[0,-20],art:c=>({fx:path('M-20 84v8M0 80v11M20 84v8','none',FXC)})},
 fall:{x:1,legs:'fall',dx:-12,dy:14,tilt:-34,F:[24,-6,8],B:[-66,34,-9],mood:'surprised',hd:[-46,26],art:c=>({fx:W('M58 30q8 6 8 16M50 24q-6-3-12-1M-70 60q-4 8-1 16',2.6,FXC)})},
 'cross-arms':{x:1,noarm:1,art:c=>({over:sleeveD('M-23 33Q-32 53-18 54L12 55',c.top,c.sw)+handAt(15,54,c.sk)+sleeveD('M23 33Q32 50 18 49L-12 45',c.top,c.sw)+handAt(-15,44,c.sk)})},
 'cover-ears':{x:1,F:[21,5,26],B:[-21,5,-26],face:'worry',art:c=>({fx:W('M44-20 54-26M48-6h11M-44-20-54-26M-48-6h-11',2.8,FXC)})},
 'look-up':{x:1,ht:-13,gaze:[5,-5],art:c=>({fx:dash('M34-22 56-46',FXC,2.6,'5 6')})},
 'look-back':{x:1,legs:'walk',F:[27,60,-6],B:[-27,58,6],ht:-7,gaze:[-7,0]},
 whisper:{x:1,face:'whisper',tilt:9,ht:4,gaze:[6,1],hd:[10,1],F:[29,24,14],art:c=>({hand:rot(18,30,17,ell(30,17,4.4,8.4,c.sk)),fx:W('M40 8l8-4M42 16h9M40 24l8 4',2.6,FXC)})},
 hug:{x:1,tilt:7,ht:6,gaze:[4,1],hd:[8,1],F:[60,46,10],B:[58,36,4],face:'closed'},
 'shake-hands':{x:1,F:[46,46,6],gaze:[3,0]},
 give:{x:1,item:1,keep:1,def:'gift',tilt:5,gaze:[3,1],F:[45,51,7],B:[60,50,5],far:1,hd:[5,0],give:1},
 lean:{x:1,item:1,hold:'B',keep:1,legs:'cross',tilt:10,noF:1,B:[-8,46,-12],gaze:[3,0],hd:[11,1],art:c=>({over:sleeveD(`M${c.S[0]} ${c.S[1]}Q34 50 40 48L52 45`,c.top,c.sw)+handAt(55,44,c.sk)})},
 cough:{x:1,face:'cough',shut:1,tilt:10,F:[17,20,17],hd:[10,1],art:c=>({fx:path('M38 12q3-6 8-3 6-3 8 2 5 1 2 5-4 3-8 1-5 3-7-1-5 0-3-4Z','#eef2f7',FXC)+W('M36 26l6 4M58 4l5-3M60 18l6 2',2.4,FXC)})},
 shiver:{x:1,noarm:1,mood:'cold',art:c=>({over:sleeveD('M-23 33Q-34 58-16 54L12 41',c.top,c.sw)+handAt(15,39,c.sk)+sleeveD('M23 33Q34 58 16 54L-12 41',c.top,c.sw)+handAt(-15,39,c.sk),fx:W('M-42 0q-5 5 0 10t0 10 0 10M42 0q5 5 0 10t0 10 0 10M-52 8q-4 4 0 8t0 8M52 8q4 4 0 8t0 8',2.6,'#6fa9d8')})},
 'wash-hands':{x:1,item:1,keep:1,gaze:[3,3],F:[44,51,9],B:[34,53,-8],art:c=>c.it?{/* washing a thing: no basin */F:[46,54,9],B:[24,56,-8],over:heldItem(c.it,35,50,'c',34),front:circ(28,44,4.600,'#f1f9fd')+circ(44,42,3.800,'#f1f9fd')+circ(36,62,4.200,'#f1f9fd'),fx:circ(24,34,3,'#f1f9fd')+circ(52,34,2.600,'#f1f9fd')+drop(32,74,.7)+drop(42,76,.6)}:{over:W('M66 62V30q0-8-8-8h-8q-7 0-7 7',7,edge(grey,ink))+W('M66 62V30q0-8-8-8h-8q-7 0-7 7',4.4,grey)+W('M43 32v18',5.400,'#8fcbec'),front:circ(35,46,4.600,'#f1f9fd')+circ(48,46,3.800,'#f1f9fd')+path('M36 74h13l3 19h-19Z',ivory)+path('M12 60h62q-2 17-24 17h-14q-22 0-24-17Z',white)+W('M14 60h58',2.600,'#8fcbec'),fx:circ(26,40,3,'#f1f9fd')+circ(57,40,2.600,'#f1f9fd')}},
 comb:{x:1,F:[31,-12,22],ht:-4,art:c=>({over:rot(-28,24,-14,rect(8,-19,26,5,'#d9707f',2)+path('M10-14v6m3-6v6m3-6v6m3-6v6m3-6v6','none','#a94f5e'))})},
 'brush-teeth':{x:1,face:'foam',F:[33,20,16],art:c=>({over:W('M37 19 8 15',4.6,edge(mint,ink))+W('M37 19 8 15',2.6,'#5cc3ad')+rect(3,10,9,5,white,1),fx:circ(24,30,2.4,'#eef8fd')+circ(-14,26,2,'#eef8fd')})},
 photo:{x:1,item:1,keep:1,def:'camera',F:[47,16,14],B:[19,20,-10],gaze:[3,0],art:c=>({over:heldItem(c.it,33,13,'c',c.it==='camera'?34:32),fx:W('M33-12v-8M43-8l6-6M23-8l-6-6',2.8,'#e6b75a')})},
 dig:{x:1,tilt:12,ht:4,gaze:[4,3],hd:[13,1],art:c=>longTool('spade',18,30,52,74,.05,.55)},
 'paint-wall':{x:1,F:[43,-6,8],B:[-33,54,-6],ht:-6,gaze:[4,-5],art:c=>({behind:path('M40-62h30v32q-4 5-8 0-3 8-7 1-3 3-6-1-4 5-9 0Z','#7fc4b4','none'),over:W('M43 2v-16q0-5 5-5h7v-6',3.4,slate)+rect(39,-36,32,11,'#7fc4b4',4)+W('M43 3v-8',5.6,tan)+path('M-44 60q11-14 22 0','none',dgrey)+path('M-45 60h24l-2.500 20h-19Z',grey)+ell(-33,60,12,3.4,'#7fc4b4')})}
};

/* ================= PROPS =================
   Every prop is drawn bottom-centred at 0,0, natural size w x h scene px.
   slots: t = on the place's table/counter, w = wall/background, f = floor, h = held in hand.
   grip (in hand): c centre (default), top = hangs from the hand, roll = wheeled (pulled along the floor),
   up = held at its lower end (balloon, flag, open umbrella).  stand: drawn on a pole/easel when on the floor. */
const PROPS=Object.create(null);
const def=(id,slots,w,h,draw,o={})=>{PROPS[id]=Object.assign({id,slots,w,h,draw},o);};
const kitPlant=()=>path('M0 29C-1 15 0 4 4-7m-4 25C-2 10-9 6-16 5m16 6Q9 2 16 2')+path('M5 3C-3 1 1-11 7-16 13-4 9 1 5 3Zm-7 13C-13 18-20 8-21 1-10 0-4 6-2 16Zm5-3C6 1 17-2 23 0 19 9 11 14 3 13Z',mint)+path('M-14 28h29l-5 25H-9Z',rose);
const steamUp=(x,y,s=1)=>layer(x,y,s,path('M0 0q-4-4 0-8t0-8m8 16q-4-4 0-8t0-8'));
const bowlP=(w,h,f)=>path(`M${-w} ${-h}h${2*w}q-2 ${h} ${-w} ${h}t${-w} ${-h}Z`,f);
const plateE=(w,y=-3)=>ell(0,y,w,4,white);
/* --- food & drink --- */
def('cup','th',26,32,()=>path('M-10-26h20l-3 26h-14Z',white)+path('M-9.3-18h18.6l-1 9H-8.3Z',tan)+rect(-12.5,-31,25,6,ivory,3),{});
def('coffee','th',40,44,()=>ell(0,-3,18,3.5,white)+path('M-12-26h22v15q0 9-11 9t-11-9Z',white)+path('M10-22q9-1 9 6t-9 6')+ell(-1,-26,11,2.6,brown)+steamUp(-5,-32,.8));
def('tea','th',50,36,()=>path('M-22-14q0-14 15-14t15 14q0 13-15 13t-15-13Z',mint)+path('M-14-27q7-6 14 0Z',mint)+circ(-7,-31,2.4,mint)+path('M7-15 17-24l3 2-8 12Z',mint)+path('M-21-19q-8 2-5 10')+path('M10-11h14l-1.5 11h-11Z',ivory)+path('M11-7h12','none',leaf));
def('teacup','th',20,24,()=>path('M-9-20h18l-2 20h-14Z',ivory)+path('M-8.6-14h17.2','none',leaf)+steamUp(-3,-22,.5));
def('beer','th',32,38,()=>path('M-13-27h21v25q0 2-2 2h-17q-2 0-2-2Z',butter)+path('M8-21h4q5 0 5 5v6q0 5-5 5h-4')+path('M-15-27q0-7 6-6 3-5 8-2 5-3 9 2 4-1 4 6Z',white)+circ(-6,-14,1.5,white,'none')+circ(0,-9,1.5,white,'none'));
def('juice','th',24,42,()=>path('M-9-28h18l-2 28h-14Z',orange)+path('M-9-28h18l-.4 5h-17.2Z',white)+path('M2-27 8-41h4')+circ(-8,-28,5,butter));
def('water','th',18,30,()=>path('M-8-28h16l-2 28h-12Z','#d6ecf7')+rect(-5,-18,6,6,white,1)+rect(0,-12,5,5,white,1)+path('M-7.6-22h15.2','none','#8fc3e3'));
def('wine','th',44,52,()=>path('M-21 0v-28q0-6 5-9v-11h7v11q5 3 5 9V0Z','#9b5368')+rect(-19,-24,13,10,ivory,2)+path('M7-34h15q0 15-7.5 16Q7-19 7-34Z',rose)+path('M14.5-18V-1m-6 1h12'));
def('cake','th',40,34,()=>plateE(20)+path('M-16-4V-16l29-8V-4Z',butter)+path('M-16-11l29-7','none',white)+path('M-17-16l30-9q3 0 3 3v3l-33 8Z',white)+path('M3-26q-5-8 3-10 8 2 3 10Z',red)+path('M3-35l3-3 3 3','none',leaf));
def('cake-candles','th',58,54,()=>plateE(28)+rect(-22,-28,44,26,pink,5)+path('M-22-21q5.5 7 11 0t11 0 11 0 11 0v-4q0-3-3-3h-38q-3 0-3 3Z',ivory)+[-11,0,11].map((x,i)=>rect(x-2,-42,4,14,[blue,mint,butter][i],1)+path(`M${x}-45q-4-4 0-8 4 4 0 8Z`,orange)).join(''));
def('bread','th',50,28,()=>path('M2-4q4-6 18-22 6-6 9 0-12 20-21 26Z',tan)+path('M12-16l4 3m0-8 4 3m0-8 4 3')+path('M-24 0q-3-20 13-20t13 20Z',tan)+path('M-17-12q6-4 12 0m-10 5q4-3 8 0'));
def('rice-bowl','th',40,34,()=>bowlP(17,14,blue)+path('M-15-14q2-10 15-10t15 10Z',white)+rect(-6,-2,12,2,blue,1)+path('M3-34 21-16m-13-19 17 17')+path('M-12-6q12 4 24 0','none',white));
def('ramen','th',48,44,()=>bowlP(22,18,ivory)+path('M-19-9q19 6 38 0','none',red)+ell(0,-18,22,4,tan)+path('M-14-19q3-3 6 0t6 0 6 0 6 0')+circ(9,-21,4.5,white)+circ(9,-21,2,butter,'none')+rect(-19,-27,9,9,'#4a6b5a',1)+path('M6-22 20-44M11-21l14-21')+steamUp(-8,-28,.7));
def('sushi','th',60,24,()=>path('M-29-7h58v4h-58Z',wood)+path('M-24-3v3m48-3v3')+[-16,0,16].map((x,i)=>path(`M${x-8}-7q-1-8 8-8t8 8Z`,white)+path(`M${x-9.5}-12q2-6 9.5-6t10 6q-9.5 3-19.5 0Z`,['#f6a27f',red,butter][i])+(i===2?path(`M${x-2}-15v8`,'none',dark):'')).join(''));
def('bento','th',56,30,()=>path('M-27-2h54l-4-24h-46Z',red)+path('M-22-6h44l-3-16h-38Z',ivory)+path('M-1-22v16')+circ(-10,-13,3,red,'none')+path('M-19-9q8-8 16 0',white)+rect(3,-19,10,7,butter,2)+circ(18,-16,3.5,leaf)+ell(13,-9,6,2.5,pink));
def('noodles','th',54,26,()=>ell(0,-5,26,6,white)+path('M-17-8q1-14 17-14t17 14Z',butter)+path('M-11-12q4-5 8 0t8 0 8 0M-7-16q4-4 7 0t7 0')+circ(-6,-12,2.2,red,'none')+circ(8,-11,2.2,leaf,'none')+path('M20-9 28-26m-4 18 7-15'));
def('dumplings','th',56,22,()=>ell(0,-5,27,6,white)+[-14,0,14].map(x=>path(`M${x-10}-7q10-15 20 0Z`,cream)+path(`M${x-4}-11v-3m4 3v-4m4 4v-3`)).join(''));
def('fruit','th',48,36,()=>circ(-8,-17,8,red)+path('M-8-25v-4m0 2q4-4 7-2','none',leaf)+circ(8,-17,8,orange)+path('M-18-18q6 10 20-4',butter)+bowlP(22,12,ivory));
def('apple','th',22,28,()=>path('M0-20q-11-6-11 8T0 0q11 2 11-12T0-20Z',red)+path('M0-20v-6m0 3q5-5 8-2','none',leaf));
def('menu','th',30,40,()=>rect(-14,-40,28,40,'#c96b6b',4)+rect(-10,-36,20,32,'none',3,ivory)+circ(0,-22,6,'none',ivory)+path('M-7-28v12m14-12v12M-9-28v4q0 2 2 2t2-2v-4','none',ivory));
def('receipt','th',22,34,()=>path('M-10-33h20V-3l-3.3 3-3.3-3-3.4 3-3.3-3-3.4 3L-10-3Z',white)+lines(-6,-27,[12,12,8,12],5)+path('M-6-8h12','none',ink));
def('tray','th',64,38,()=>rect(-31,-7,62,5,tan,2)+path('M-28-2h56l-3 2h-50Z',tan)+rect(-26,-14,22,7,tan,3)+rect(-27,-18,24,5,brown,2)+path('M-27-19q0-12 12-12t12 12Z',tan)+path('M0-8 2-24h12l2 16Z',red)+rect(2,-31,3,9,butter,1)+rect(7,-33,3,11,butter,1)+path('M16-26h13l-2 19h-9Z',white)+rect(15,-30,15,4,ivory,2));
def('burger','th',34,28,()=>rect(-15,-7,30,7,tan,3)+rect(-16,-12,32,6,brown,3)+path('M-17-13q4-3 8 0t8 0 8 0 9 0','none',leaf)+path('M-16-14q0-14 16-14t16 14Z',tan)+circ(-5,-21,.8,ink,'none')+circ(4,-23,.8,ink,'none')+circ(7,-18,.8,ink,'none'));
def('fries','th',24,34,()=>[-8,-3,2,6].map((x,i)=>rect(x,-33+i%2*3,4,18,butter,1)).join('')+path('M-11 0h22l3-20q-14 6-28 0Z',red));
def('ice-cream','th',20,38,()=>path('M-8-17h16L0 0Z',tan)+path('M-5-11l7-5m-6 10 6-5')+circ(0,-23,8,pink)+circ(0,-31,6.5,mint));
def('onigiri','th',28,28,()=>path('M0-26q4 0 13 19 2 7-5 7H-8q-7 0-5-7Q-4-26 0-26Z',white)+rect(-7,-11,14,11,dark,2));
def('pizza','th',56,22,()=>ell(0,-5,27,6,white)+ell(0,-8,23,7,tan)+ell(0,-9,19,5,butter,'none')+ell(-9,-9,3,1.8,red,'none')+ell(5,-11,3,1.8,red,'none')+ell(8,-6,3,1.8,red,'none')+ell(-2,-6,2.4,1.4,leaf,'none'));
def('soup','th',40,38,()=>bowlP(18,14,rose)+ell(0,-14,18,3.5,butter)+path('M8-15 20-30h4')+steamUp(-6,-20,.7));
def('salad','th',42,28,()=>path('M-16-12q-2-10 6-10 4-6 10-2 6-4 10 2 8 0 6 10Z',leaf)+circ(-4,-15,3.5,red,'none')+circ(7,-16,3,red,'none')+bowlP(19,12,ivory));
def('plate','th',58,16,()=>ell(0,-5,16,5,white)+ell(0,-5,9,2.6,'none')+path('M-24-1v-12m-3 0v5q0 3 3 3t3-3v-5M24-1v-13q4 2 4 8h-4'));
def('bottle','th',16,40,()=>path('M-7 0v-26q0-5 4-7v-3h6v3q4 2 4 7V0Z','#d6ecf7')+rect(-4,-40,8,5,blue,1.5)+rect(-7,-21,14,8,white,0));
def('sandwich','th',36,30,()=>path('M-17 0h34L0-29Z',tan)+path('M-11-4h22L0-22Z',cream)+W('M-8-8h16',3,leaf)+W('M-6-12h12',2.4,pink));
def('sake','th',34,38,()=>path('M-13 0q-7-7-5-16 2-6 6-9v-7h-2v-4h12v4h-2v7q4 3 6 9 2 9-5 16Z',ivory)+path('M-17-12h18','none',sea)+path('M8-9h12l-2 9h-8Z',ivory));
def('skewers','th',52,22,()=>ell(0,-4,25,5,white)+[-1,1].map((k,i)=>path(`M-22 ${-8-i*5}l44 ${-4+i*2}`)+[-10,-1,8].map(x=>circ(x,-9-i*5-(x+22)/11+i,4.2,brown)).join('')).join(''));
def('popcorn','th',30,38,()=>[-9,-3,3,9,-6,0,6].map((x,i)=>circ(x,-27-(i>3?5:0),4.5,ivory)).join('')+path('M-12 0h24l3-25h-30Z',white)+path('M-7-25l1 25m6-25V0m6-25-1 25','none',red));
def('soda','th',24,42,()=>path('M-10-30h20l-3 30h-14Z',red)+path('M-9.2-20h18.4l-.8 8H-8.4Z',white)+rect(-12,-34,24,5,ivory,2)+path('M2-34 6-42h4'));
/* --- travel --- */
def('suitcase','fh',38,58,()=>path('M-7-45v-11h14v11')+rect(-17,-46,34,41,rose,6)+path('M-7-40v30m14-30v30')+circ(-10,-3,3,ink)+circ(10,-3,3,ink),{g:'roll'});
def('backpack','fh',36,42,()=>path('M-5-38q5-8 10 0')+path('M-15 0v-27q0-12 15-12t15 12V0Z',butter)+rect(-10,-19,20,14,ivory,4)+path('M-10-14h20'),{g:'top'});
def('passport','th',24,32,()=>rect(-12,-32,24,32,'#5d6f9e',3)+circ(0,-19,6,'none',butter)+path('M-6-19h12M0-25q-4 6 0 12 4-6 0-12','none',butter)+path('M-5-7h10','none',butter));
def('ticket','th',42,20,()=>path('M-20-19h40v6a3 3 0 0 0 0 6v7h-40v-7a3 3 0 0 0 0-6Z',butter)+dash('M8-17v15',ink,1.6,'2 3')+path('M12-14v9m3-9v9m3-9v9')+rect(-15,-14,15,9,white,2));
def('boarding-pass','th',50,22,()=>path('M-24-21h48v7a3 3 0 0 0 0 6v8h-48v-8a3 3 0 0 0 0-6Z',blue)+dash('M12-19v17',ink,1.6,'2 3')+layer(-6,-11,.3,path('M-30 4-6 4 8 26h8L8 4h14l6 7h6l-4-11 4-11h-6l-6 7H8L16-26H8L-6-4h-24Z',white))+lines(16,-15,[5,5,5],4));
def('map','thw',46,40,()=>path('M-22-35l15-5 15 5 15-5V-5l-15 5-15-5-15 5Z',ivory)+path('M-7-40v35m15-30v35')+path('M-19-31q6-2 9 5-4 6-9 2Z',leaf,'none')+path('M10-21q8-6 12 0v8q-6 2-12-2Z',sea,'none')+dash('M-18-12q10-14 20-8t16-12',red,2,'4 3')+path('M15-40q-5 0-5 5 0 4 5 9 5-5 5-9 0-5-5-5Z',red)+circ(15,-35,1.6,white,'none'));
def('camera','th',40,34,()=>rect(-20,-27,40,27,slate,6)+rect(-13,-33,12,7,slate,2)+circ(0,-13,9,white)+circ(0,-13,4,blue)+circ(13,-21,2,butter,'none'));
def('umbrella','fh',18,60,()=>path('M0-1V-46')+path('M0-3-6-38q6-7 12 0Z',blue)+path('M0-45v-7q0-6 6-6t6 6'),{g:'top'});
def('umbrella-open','fh',80,84,()=>path('M0-60V-6q0 6 6 6t6-6')+path('M-38-58q4-22 38-22t38 22q-6-5-12-4-6-6-13 0-6-5-13 0-6-5-13 0-7-6-13 0-6-1-12 4Z',blue)+path('M0-80v-3m-13 25q2-16 13-22 11 6 13 22'),{g:'up',hs:.95});
def('hotel-key','th',34,30,()=>rect(-16,-29,24,17,mint,3)+path('M-16-23h24','none',ink)+circ(-9,-16,2,white,'none')+circ(4,-12,7,butter)+circ(4,-12,2.4,white)+path('M10-9l7 7m-3 0 2-2m1 5 2-2'));
def('luggage-tag','thf',28,36,()=>path('M0-31q-7-6-2-10m2 10q7-6 2-10')+path('M-11 0V-22l11-9 11 9V0Z',butter)+circ(0,-22,3,white)+lines(-6,-13,[12,8],6));
def('guidebook','th',28,36,()=>rect(-13,-36,26,36,leaf,3)+path('M-8-12l6-10 4 5 3-3 5 8Z',white)+circ(6,-26,3,butter,'none')+path('M-7-6h14','none',white));
/* --- shopping --- */
def('shopping-bag','thf',34,42,()=>path('M-7-32v-5q7-9 14 0v5')+path('M-15 0l2-32h26l2 32Z',rose)+path('M-7-27v4m14-4v4'),{g:'top'});
def('basket','thf',48,36,()=>rect(-14,-31,7,13,butter,2)+path('M-3-34h8v16h-8Z',mint)+path('M-22-22h44l-5 22h-34Z',blue)+path('M-14-15h28m-27 7h26')+path('M-18-22q0-14 18-14t18 14'),{g:'top'});
def('cart','f',66,56,()=>rect(-18,-48,12,10,rose,2)+rect(-4,-50,14,12,butter,2)+path('M-30-38h50l-5 20h-40Z',grey)+path('M-22-38v20m12-20v20m12-20v20m-32-10h44')+path('M20-38l5-14h8M-26-18l-2 10h44')+circ(-20,-4,4,ink)+circ(12,-4,4,ink));
def('price-tag','thw',32,24,()=>path('M-12-22h14l12 11-12 11h-14Z',butter)+circ(5,-11,2.6,white)+path('M5-11q8-8 11 2')+lines(-8,-15,[8,6],7));
def('shirt','thw',56,36,()=>path('M-7-35-19-30-27-18-19-13-15-17V0h30v-17l4 4 8-5-8-12-12-5q-3 6-7 6t-7-6Z',blue)+path('M-7-35q7 7 14 0'));
def('dress','thw',40,48,()=>path('M-7-46h14l2 9 5 6-4 5 10 26h-44l10-26-4-5 5-6Z',pink)+path('M-10-26h20')+path('M-7-46q7 6 14 0'));
def('shoes','thf',48,20,()=>[[-22,rose],[-5,blue]].map(([x,c])=>layer(x,0,1,path('M0 0v-13q0-4 4-4h4q2 6 8 7l9 3q4 1 4 7Z',c)+path('M0-3h29','none',ink)+path('M9-13l3 3m1-5 3 3'))).join(''));
def('hat','thw',46,24,()=>ell(0,-5,22,5,tan)+path('M-12-6q0-18 12-18t12 18Z',tan)+path('M-12-10q12 4 24 0v4q-12 4-24 0Z',rose));
def('glasses','th',42,16,()=>rect(-19,-14,16,12,glass,5)+rect(3,-14,16,12,glass,5)+path('M-3-10q3-3 6 0M-19-11l-2-3m40 3 2-3'));
def('wallet','th',34,24,()=>rect(-16,-23,32,23,brown,4)+path('M-16-15h22q4 0 4 4v4q0 4-4 4h-22','none')+circ(7,-9,2.2,butter));
def('credit-card','th',36,24,()=>rect(-17,-23,34,23,blue,3)+path('M-17-18h34v5h-34Z',ink)+rect(-12,-10,8,6,butter,1)+path('M2-6h10'));
def('coins','th',30,24,()=>[0,1,2,3].map(i=>ell(-5,-3-i*4,10,3.4,butter)).join('')+circ(9,-10,9,butter)+circ(9,-10,5,'none'));
def('cash','th',46,28,()=>rot(-8,0,-10,rect(-20,-24,40,18,'#bfe3c4',2))+rect(-21,-20,42,18,'#bfe3c4',2)+ell(0,-11,6,5,'none')+circ(-15,-11,2,'none')+circ(15,-11,2,'none'));
def('cash-register','t',56,46,()=>rect(-25,-14,50,14,slate,4)+path('M-8-7h16','none',white)+path('M-22-14l5-18h34l5 18Z',grey)+rep(6,i=>circ(-12+(i%3)*8,-25+Math.floor(i/3)*7,1.8,white)).toString()+path('M10-32v-6')+rect(2,-46,20,10,dark,2)+path('M6-41h12','none',mint));
def('scale','t',42,36,()=>ell(0,-31,20,4,grey)+path('M0-27v-1')+path('M-16 0l-2-25h36l-2 25Z',mint)+circ(0,-12,8,white)+path('M0-12l4-5'));
def('clothes-rack','f',92,82,()=>path('M-40 0v-76h80V0m-48 0h-16m80 0h-16')+[[-26,blue],[-6,rose],[14,butter],[30,mint]].map(([x,c])=>path(`M${x}-76v4`)+layer(x,-38,.78,path('M-7-35-19-30-27-18-19-13-15-17V0h30v-17l4 4 8-5-8-12-12-5q-3 6-7 6t-7-6Z',c))).join(''));
def('mirror','f',36,80,()=>path('M-12 0l12-16L12 0')+ell(0,-46,15,30,tan)+ell(0,-46,10,25,'#e8f4fb')+path('M-3-58l-4 8m10-4-6 10','none',white));
def('handbag','th',36,32,()=>path('M-9-20q0-12 9-12t9 12')+path('M-16 0l2-21h28l2 21Z',rose)+rect(-4,-16,8,5,butter,1),{g:'top'});
/* --- home --- */
def('cushion','tf',40,26,()=>path('M-18-2q-2-11 0-22 18-4 36 0 2 11 0 22-18 3-36 0Z',rose)+circ(0,-13,2.2,ivory));
def('tv','tfw',78,60,()=>rect(-37,-58,74,46,dark,5)+rect(-32,-53,64,36,blue,2)+path('M-26-20l14-14 8 8 8-10 18 16','none',ink)+circ(-18,-43,4,butter,'none')+path('M-6-12h12l4 10h-20Z',slate)+path('M-16-1h32'));
def('lamp','f',46,92,()=>path('M-14-90h28l8 22h-44Z',butter)+path('M0-68V-4')+ell(0,-3,12,3,slate));
def('desk-lamp','t',36,38,()=>ell(-8,-3,11,3,slate)+path('M-8-4 0-24 12-18')+path('M6-28l14 6-6 10-14-6Z',butter)+circ(0,-24,2,ink));
def('plant','tf',46,70,()=>layer(0,-53,1,kitPlant()));
def('bookshelf','fw',72,94,()=>rect(-36,-94,72,94,'#efd9b6',5)+path('M-36-63h72m-72 31h72')+[0,1,2].map(r=>rep(5,i=>{const w=[10,12,9,13,11][(i+r)%5],h=[24,21,26,19,23][(i*2+r)%5],x=-30+i*12.5;return rect(x,-94+r*31+(30-h)+1,w,h-1,[rose,blue,butter,mint,lilac][(i+r*2)%5],2);})).join(''));
def('laundry','tfh',50,38,()=>path('M-18-24q4-10 12-6 6-8 14-2 8-4 12 6Z',blue)+path('M-12-26q6-8 14-2',rose)+path('M-22-24h44l-4 24h-36Z',tan)+path('M-20-14h40m-38 8h36M-10-24v24m10-24v24m10-24v24','none','#c9a26f'),{g:'carry'});
def('pot','t',72,54,()=>layer(-27,-39,1,rect(0,10,54,29,rose,9)+path('M14 9v-5h25v5M0 16h-8m63 0h8M15-5q-5-5 0-10m13 10q-5-5 0-10m13 10q-5-5 0-10')));
def('pan','t',64,20,()=>ell(-8,-9,20,6,slate)+ell(-8,-10,15,4,dark,'none')+ell(-10,-10,7,3,white,'none')+circ(-9,-10,2.4,butter,'none')+path('M-27-9q2 9 19 9t19-9')+rect(11,-11,20,5,dark,2));
def('knife-board','t',62,20,()=>rect(-28,-8,56,8,tan,3)+path('M-20-9q8-7 22-4l-2 4Z',orange)+path('M-22-11l-4-4m4 4-6-1','none',leaf)+path('M6-9h16l-3-5h-10Z',grey)+rect(20,-13,10,5,dark,2));
def('fridge','f',56,108,()=>rect(-26,-106,52,106,white,8)+path('M-26-68h52')+rect(16,-98,4,18,grey,2)+rect(16,-60,4,22,grey,2)+rect(-16,-94,8,8,rose,2)+circ(-4,-56,3.5,butter)+rect(-18,-48,10,12,mint,2));
def('washing-machine','f',58,68,()=>rect(-27,-66,54,66,white,7)+path('M-27-54h54')+circ(-17,-60,2,mint,'none')+circ(-10,-60,2,rose,'none')+rect(8,-62,13,5,grey,2)+circ(0,-27,18,grey)+circ(0,-27,12,'#cfe8f5')+circ(-3,-30,3,white)+circ(4,-23,2,white));
def('bed-pillow','tfh',46,22,()=>path('M-21-2q-3-9 0-18 21-4 42 0 3 9 0 18-21 3-42 0Z',white)+path('M-14-11q14 4 28 0','none',blue));
def('alarm-clock','th',32,36,()=>circ(-9,-29,5,butter)+circ(9,-29,5,butter)+path('M-8-3l-4 4m20-4 4 4')+circ(0,-16,13,red)+circ(0,-16,9,white)+path('M0-22v6l4 3'));
def('vase','tf',32,52,()=>path('M-2-22q-4-12-10-18m12 18v-24m2 24q4-12 10-16','none',leaf)+circ(-12,-42,5,rose)+circ(0,-47,5,butter)+circ(11,-40,5,white)+path('M-7 0q-7-10-3-20l2-4h16l2 4q4 10-3 20Z',blue));
def('picture-frame','w',56,44,()=>rect(-27,-43,54,42,tan,3)+rect(-21,-37,42,30,'#e4f1fa',1)+path('M-21-12l12-12 8 7 7-9 15 14v5h-42Z',leaf)+circ(-11,-29,3.5,butter,'none'));
def('trash-bin','f',32,38,()=>path('M-13 0l-2-30h30l-2 30Z',grey)+rect(-16,-35,32,6,slate,3)+path('M-6-24v18m6-18v18m6-18v18'));
def('vacuum','f',50,72,()=>path('M-4-70h12')+path('M2-70v40')+rect(-6,-46,16,26,rose,6)+path('M2-20 6-8')+path('M-20 0q0-10 12-10h20q10 0 10 10Z',slate));
def('kettle','t',40,36,()=>path('M-11-24q-2-14 11-14t11 14')+path('M-17 0q-2-24 17-24t17 24Z','#dfe5ec')+path('M15-10l10-9 2 3-9 10Z','#dfe5ec')+circ(0,-24,2.5,dark));
def('microwave','t',60,38,()=>rect(-29,-36,58,36,white,5)+rect(-24,-31,34,26,dark,3)+path('M-20-26l9 0','none',grey)+rect(15,-31,9,6,mint,1)+circ(19.5,-17,2.5,'none')+circ(19.5,-9,2.5,'none'));
def('rice-cooker','t',44,34,()=>path('M-19 0v-18q0-8 8-8h22q8 0 8 8V0Z',white)+path('M-20-24q0-10 20-10t20 10Z',white)+circ(0,-30,2.5,grey)+rect(-6,-15,12,6,rose,2));
def('dishes','t',44,30,()=>[0,1,2,3].map(i=>ell(0,-3-i*4,18,3.2,white)).join('')+layer(0,-17,1,bowlP(10,10,blue)));
def('towel','th',42,22,()=>rect(-19,-11,38,11,blue,4)+rect(-16,-21,34,10,rose,4)+path('M-19-4h38m-35-13h34','none',white));
def('fan','f',44,80,()=>circ(0,-58,19,white)+path('M0-58q-10-10 0-14 6 4 0 14 12-4 12 6-6 4-12-6-4 14-12 6 2-8 12-6Z',blue)+circ(0,-58,3,slate)+path('M0-39V-4')+ell(0,-3,14,3.5,slate));
def('air-conditioner','w',88,30,()=>rect(-42,-29,84,25,white,8)+path('M-34-11h68m-68-5h68')+circ(30,-22,2,mint,'none')+path('M-20 0q4 3 0 6m14-6q4 3 0 6m14-6q4 3 0 6','none',blue));
def('key','th',32,16,()=>circ(-9,-8,6,butter)+circ(-9,-8,2,white)+path('M-3-8h18v5m-5-5v4'));
def('slippers','f',44,14,()=>ell(-10,-6,10,5,pink)+path('M-16-7q6-6 12 0')+ell(10,-6,10,5,pink)+path('M4-7q6-6 12 0'));
def('teddy','tfh',34,40,()=>circ(-9,-34,5,tan)+circ(9,-34,5,tan)+ell(0,-11,12,11,tan)+circ(0,-27,11,tan)+ell(0,-23,5,3.5,cream)+circ(-4,-29,1.3,ink,'none')+circ(4,-29,1.3,ink,'none')+circ(0,-24,1.3,ink,'none'));
/* --- office & school --- */
def('laptop','th',62,44,()=>layer(-31,-43,.6,rect(5,0,94,60,blue,7)+rect(12,7,80,44,ivory,2)+path('M0 62h104v5q-2 5-12 5H12Q2 72 0 67Z',white)+path('M46 65h13')+path('M24 22h40m-40 12h26','none',dgrey)));
def('monitor','t',62,54,()=>rect(-29,-54,58,38,dark,5)+rect(-25,-50,50,30,blue,2)+path('M-19-28l10-10 8 6 10-12 12 12','none',white)+path('M-4-16v6h8v-6')+path('M-24-2l4-8h40l4 8Z',grey));
def('documents','th',46,36,()=>rect(-22,-30,36,28,white,3)+rect(-17,-33,36,30,ivory,3)+rect(-12,-36,36,32,white,3)+lines(-6,-27,[24,24,16,22],6,dgrey));
def('folder','th',40,32,()=>rect(-14,-32,28,20,white,2)+path('M-19 0V-27h12l4 4h22V0Z',butter)+path('M-19-18h38'));
def('chart-board','wf',96,70,()=>rect(-46,-68,92,64,white,6)+rect(-34,-26,12,14,mint,2)+rect(-16,-36,12,24,butter,2)+rect(2,-44,12,32,rose,2)+rect(20,-54,12,42,blue,2)+path('M-38-12h76')+path('M-30-34l18-8 18-8 18-12','none','#7563ac'),{stand:'easel',sh:44});
def('whiteboard','wf',116,76,()=>rect(-56,-74,112,66,white,6)+rect(-30,-9,60,5,grey,2)+W('M-44-48q7-10 14 0t14 0 14 0',3.2,'#7f9fd6')+W('M-42-26h34m-34 10h22',3.2,'#7fb7a5')+circ(28,-46,12,'none',red)+rect(36,-28,10,4,red,1,'none')+circ(-48,-66,3,butter,'none')+circ(48,-66,3,mint,'none'),{stand:'easel',sh:40});
def('calendar','tw',52,60,()=>rect(-25,-56,50,56,white,6)+path('M-25-40v-10a6 6 0 0 1 6-6h38a6 6 0 0 1 6 6v10Z',rose)+path('M-12-60v8m24-8v8')+rep(12,i=>rect(-20+(i%4)*10.5,-35+Math.floor(i/4)*11,7,7,ivory,1.5)).toString()+circ(4.5,-20.5,6,'none',red));
def('clock','tw',38,38,()=>circ(0,-19,17,white)+path('M0-31v2m12 10h-2M0-7v-2m-12-10h2','none',dgrey)+path('M0-29v10l7 4')+circ(0,-19,2,ink,'none'));
def('pen','th',34,34,()=>rot(-45,0,-17,rect(-3,-34,6,26,navy,3)+path('M-3-8h6l-3 8Z',ivory)+path('M3-30h2v10')));
def('pencil','th',36,36,()=>rot(-45,0,-18,rect(-3.5,-30,7,22,butter,1)+rect(-3.5,-36,7,6,pink,2)+path('M-3.5-8h7L0 1Z',cream)+path('M-1-3h2L0 1Z',ink)));
def('notebook','th',32,40,()=>rect(-14,-38,28,38,blue,3)+rep(4,i=>circ(-7+i*5,-38,2,white)).toString()+rect(-8,-26,16,8,white,2)+path('M-14-6h28'));
def('textbook','th',32,40,()=>rect(-14,-40,28,40,lilac,3)+path('M10-40V0','none')+path('M-8-30q8-6 12 2-6 8-12-2Z',white)+path('M-8-10h12'));
def('exam-sheet','th',36,46,()=>rect(-16,-46,32,46,white,3)+rect(-11,-41,22,6,mint,1)+[0,1,2].map(i=>rect(-11,-30+i*9,5,5,i<2?ivory:ivory,1)+path(`M-3 ${-27.5+i*9}h13`,'none',dgrey)).join('')+path('M-11-27l3 3 5-6m-8 12 3 3 5-6','none',red)+circ(9,-7,5,'none',red));
def('stamp','th',50,34,()=>rect(-24,-22,26,22,white,2)+circ(-11,-11,6,'none',red)+circ(-11,-11,2,red,'none')+rect(8,-30,12,24,ivory,5)+rect(10,-34,8,6,tan,3)+rect(6,-7,16,7,red,2));
def('business-card','th',40,26,()=>rect(-18,-24,34,20,ivory,3)+rect(-15,-21,34,20,white,3)+circ(-7,-11,4.5,mint)+lines(1,-15,[13,10],6,dgrey));
def('phone','t',50,32,()=>path('M-20 0l4-18h32l4 18Z',ivory)+rep(6,i=>circ(-6+(i%3)*6,-12+Math.floor(i/3)*6,1.5,ink,'none')).toString()+path('M-25-20q0-9 8-9h34q8 0 8 9l-7 2q-2-4-6-4h-24q-4 0-6 4Z',slate));
def('smartphone','th',20,34,()=>rect(-10,-34,20,34,slate,4)+rect(-7,-30,14,24,white,2)+circ(-3,-25,2,mint,'none')+circ(3,-25,2,rose,'none')+rect(-4,-19,8,7,blue,1,'none')+path('M-2-3h4','none',white));
def('envelope','thw',42,28,()=>rect(-20,-27,40,26,ivory,4)+path('M-18-25 0-11l18-14M-18-3 -5-14m23 11L5-14')+rect(10,-24,7,8,rose,1));
def('parcel','tfh',48,42,()=>rect(-22,-38,44,38,tan,4)+path('M-22-24h44M-6-38v38')+rect(4,-20,13,9,white,1)+path('M7-15h7'),{g:'carry'});
def('box','tfh',54,48,()=>layer(-26,-46,1,path('M1 11 12 1h32l7 10v34H1Z',tan)+path('M1 11h50m-34 0 5-10m10 0 3 10v14l-4-2-4 2V11m-19 25h13')),{g:'carry'});
def('printer','tf',60,40,()=>rect(-14,-38,28,12,white,1)+rect(-27,-28,54,22,grey,5)+rect(-20,-8,40,8,white,2)+circ(18,-18,2.2,mint,'none')+path('M-18-17h20'));
def('projector-screen','w',138,90,()=>rect(-69,-90,138,8,slate,3)+rect(-63,-82,126,70,white,2)+circ(-30,-47,20,blue)+path('M-30-47v-20a20 20 0 0 1 19 14Z',butter)+rect(4,-40,12,22,mint,2)+rect(22,-52,12,34,rose,2)+rect(40,-60,12,42,lilac,2)+path('M0-18h56')+path('M50-12v6'));
def('id-badge','th',30,44,()=>path('M-8-42 0-28l8-14','none',blue)+rect(-12,-28,24,28,white,3)+circ(0,-19,4.5,skinOf(LOOKS[1]))+rect(-7,-10,14,5,mint,1));
def('trophy','tf',36,46,()=>path('M-12-44h24q0 22-12 22t-12-22Z',butter)+path('M-12-40q-9 0-9 6t11 8m14-14q9 0 9 6t-11 8')+path('M0-22v8')+rect(-10,-14,20,5,butter,2)+rect(-13,-9,26,9,wood,2)+star(0,-36,.6,white));
def('certificate','tw',58,46,()=>rect(-28,-44,56,40,ivory,2)+rect(-24,-40,48,32,'none',1)+lines(-16,-32,[32,26,32],7,dgrey)+path('M14-10l-4 12 6-3 4 5 1-14')+circ(16,-12,7,red));
def('calculator','th',28,38,()=>rect(-13,-38,26,38,slate,4)+rect(-9,-34,18,8,mint,2)+rep(9,i=>rect(-9+(i%3)*6.6,-23+Math.floor(i/3)*7,4.4,4.4,white,1,'none')).toString());
def('globe','t',38,50,()=>path('M-16-20a18 18 0 0 0 28 6','none')+circ(-2,-30,15,sea)+path('M-12-38q6 4 6 10t6 4M2-43q8 4 4 14','none',leaf)+path('M-2-12v8')+ell(-2,-3,12,3,wood));
def('school-bag','fh',38,42,()=>path('M-16 0v-30q0-10 16-10t16 10V0Z',red)+path('M-16-30q0-10 16-10t16 10v12h-32Z',red)+rect(-4,-20,8,6,butter,1),{g:'top'});
def('headset','th',38,36,()=>path('M-14-14v-6a14 14 0 0 1 28 0v6')+rect(-19,-18,9,16,lilac,4)+rect(10,-18,9,16,lilac,4)+path('M-15-3q2 6 12 6')+circ(-2,3,2,ink));
def('tablet','th',38,30,()=>rect(-18,-29,36,28,slate,4)+rect(-14,-25,28,20,white,2)+path('M-10-10l6-6 5 4 8-8','none',red));
def('file-cabinet','f',48,86,()=>rect(-22,-86,44,86,grey,4)+[0,1,2].map(i=>path(`M-22 ${-58+i*28}h44`)+rect(-7,-78+i*28,14,4,white,2)).join(''));
def('microphone','th',18,38,()=>rect(-3,-20,6,18,slate,2)+ell(0,-2,8,2.5,slate)+circ(0,-28,7,grey)+path('M-5-30h10m-10 4h10','none',dgrey));
def('clipboard','th',40,56,()=>layer(-20,-56,1,rect(0,4,40,52,butter,5)+rect(5,10,30,40,white,2)+rect(12,0,16,9,slate,3)+path('M10 20h20m-20 9h20m-20 9h13')));
def('sticky-notes','w',66,46,()=>[[-28,-44,butter],[-6,-46,rose],[16,-43,mint],[-26,-22,blue],[-4,-22,butter],[18,-21,lilac]].map(([x,y,c],i)=>rot(i%2?4:-4,x+9,y+9,rect(x,y,18,18,c,2)+path(`M${x+4} ${y+7}h10m-10 5h7`))).join(''));
def('books','tf',40,38,()=>rect(-18,-10,36,10,rose,2)+rect(-15,-19,32,9,blue,2)+rect(-17,-28,34,9,butter,2)+rect(-13,-37,28,9,mint,2));
def('book-open','th',46,28,()=>path('M-22-24q11-6 22 0 11-6 22 0V0q-11-5-22 0-11-5-22 0Z',white)+path('M0-24V0M-17-17q7-3 13 0m-13 6q7-3 13 0M4-17q7-3 13 0m-13 6q7-3 13 0','none',dgrey));
/* --- health --- */
def('medicine','th',36,34,()=>rect(-14,-26,18,26,'#f7d29b',3)+rect(-16,-32,22,7,white,2)+rect(-11,-18,12,9,white,1)+rot(-30,12,-6,rect(6,-9,14,7,rose,3.5)+path('M13-9v7'))+circ(16,-17,3.5,white));
def('pills','th',34,24,()=>rect(-16,-22,32,22,grey,3)+rep(6,i=>circ(-9+(i%3)*9,-15+Math.floor(i/3)*9,3.2,white)).toString());
def('thermometer','th',14,40,()=>path('M-4-34a4 4 0 0 1 8 0v24a7 7 0 1 1-8 0Z',white)+path('M0-26v19','none',red)+circ(0,-5,4,red,'none')+path('M4-30h3m-3 6h3m-3 6h3'));
def('mask','th',46,26,()=>path('M-14-20q14-6 28 0v14q-14 8-28 0Z',white)+path('M-14-17q-8 0-8 6t8 5m28-11q8 0 8 6t-8 5')+path('M-10-14h20m-20 5h20','none',blue));
def('bandage','th',42,18,()=>rect(-20,-15,40,13,tan,6.5)+rect(-7,-15,14,13,cream,1)+circ(-13,-9,1,ink,'none')+circ(13,-9,1,ink,'none'));
def('first-aid','tf',48,38,()=>path('M-8-34v-4h16v4')+rect(-22,-34,44,34,white,5)+path('M-4-25h8v6h6v8h-6v6h-8v-6h-6v-8h6Z',red));
def('x-ray','w',72,64,()=>rect(-35,-63,70,60,slate,5)+rect(-29,-57,58,48,dark,2)+path('M0-53v40M-4-46q-14 0-16 12m20-5q-12 0-16 10M4-46q14 0 16 12M4-39q12 0 16 10','none','#e6eef6'));
def('stethoscope','th',38,40,()=>path('M-10-38v10q0 14 10 14t10-14v-10','none',dgrey)+path('M0-14v4q0 8 8 8h6','none',dgrey)+circ(16,-6,6,grey)+circ(-10,-38,2.2,dark)+circ(10,-38,2.2,dark));
def('tissue','th',40,30,()=>path('M-4-18q-6-12 4-12 10 2 4 12',white)+rect(-18,-18,36,18,blue,3)+path('M-7-18q7 4 14 0','none'));
def('wheelchair','f',62,62,()=>path('M-20-62v28h30l10 20h10')+rect(-20,-40,28,8,blue,3)+rect(-24,-62,8,26,blue,3)+circ(-8,-21,20,'none')+circ(-8,-21,15,'none',dgrey)+circ(-8,-21,3.5,ink)+circ(22,-5,5,white)+path('M-24-60h-6'));
/* --- signs (pictograms only) --- */
def('bus-sign','wf',42,42,()=>circ(0,-21,19,blue)+rect(-11,-33,22,18,white,4)+rect(-8,-30,16,6,blue,1,'none')+circ(-6,-14,2.6,ink)+circ(6,-14,2.6,ink),{stand:'pole',sh:66});
def('train-sign','wf',48,38,()=>rect(-23,-37,46,36,mint,6)+rect(-11,-33,22,24,white,6)+rect(-7,-29,14,7,blue,1)+circ(-5,-15,1.8,ink,'none')+circ(5,-15,1.8,ink,'none')+path('M-8-4l3-5m13 5-3-5'),{stand:'pole',sh:66});
def('taxi-sign','wf',50,34,()=>rect(-24,-33,48,32,butter,6)+rect(-4,-29,8,4,red,1)+path('M-17-10v-6l6-7h20l6 7v6Z',white)+circ(-9,-9,3,ink)+circ(9,-9,3,ink),{stand:'pole',sh:66});
def('arrow-sign','wf',52,30,()=>rect(-25,-29,50,28,mint,6)+path('M-14-15h20m-7-8 8 8-8 8','none',white),{stand:'pole',sh:66});
def('plane-sign','wf',42,40,()=>rect(-20,-39,40,38,blue,6)+layer(0,-20,.42,path('M-30 4-6 4 8 26h8L8 4h14l6 7h6l-4-11 4-11h-6l-6 7H8L16-26H8L-6-4h-24Z',white)),{stand:'pole',sh:66});
def('timetable','wf',62,68,()=>rect(-30,-67,60,66,ivory,5)+rect(-30,-67,60,13,slate,5)+circ(-20,-60.5,4,white,'none')+rep(5,i=>path(`M-24 ${-46+i*9}h10m6 0h8m6 0h8m6 0h4`,'none',dgrey)).toString(),{stand:'pole',sh:54});
def('traffic-light','wf',28,66,()=>rect(-13,-64,26,62,slate,8)+circ(0,-50,7,red)+circ(0,-33,7,'#6b7b8c')+circ(0,-16,7,'#6b7b8c'),{stand:'pole',sh:70});
def('walk-signal','wf',28,52,()=>rect(-13,-51,26,50,slate,6)+circ(0,-38,8,'#6b7b8c')+circ(0,-14,8,mint)+circ(1,-19,1.8,white,'none')+path('M1-17l-1 4-3 4m3-4 3 4m-3-7 3 2','none',white),{stand:'pole',sh:70});
def('exit-sign','w',54,26,()=>rect(-26,-25,52,24,leaf,4)+rect(10,-20,10,15,white,1)+circ(-6,-17,2.4,white,'none')+path('M-7-13l-3 4-4 0m7-4 2 4 3 2m-5-6 4-1','none',white)+path('M-22-12h6','none',white));
def('toilet-sign','w',44,30,()=>rect(-21,-29,42,28,blue,5)+circ(-10,-21,2.8,white,'none')+path('M-14-16h8v6h-1v6h-2.3v-6h-1.4v6H-13v-6h-1Z',white,'none')+path('M0-26v22','none',white)+circ(10,-21,2.8,white,'none')+path('M10-17l5 9h-3v4h-4v-4h-3Z',rose,'none'));
def('wifi-sign','w',36,32,()=>rect(-17,-31,34,30,white,6)+path('M-10-17q10-9 20 0m-15 5q5-5 10 0','none',blue)+circ(0,-8,2,blue,'none'));
def('signpost','f',76,102,()=>path('M0 0v-96')+path('M2-92h30l8 8-8 8H2Z',mint)+path('M-2-70h-30l-8 8 8 8h30Z',butter)+path('M10-84h16m-48 22h16','none',white)+ell(0,-1,8,2.5,slate));
def('route-map','w',96,44,()=>rect(-47,-43,94,42,white,5)+path('M-38-26h28l12 12h34','none',red)+path('M-30-12l16-14m40 0 10-10','none',blue)+[[-38,-26],[-24,-26],[-10,-26],[2,-14],[18,-14],[36,-14],[-30,-12],[36,-36]].map(([x,y])=>circ(x,y,2.6,white)).join(''));
def('menu-board','w',92,58,()=>rect(-45,-57,90,56,slate,6)+[0,1,2].map(i=>layer(-30,-46+i*15,.34,path('M-12-26h24l-3 26h-18Z',white))+lines(-20,-50+i*15,[34],0,ivory)+circ(30,-50+i*15,3,[butter,rose,mint][i],'none')).join(''));
def('poster','w',48,62,()=>rect(-23,-61,46,60,lilac,3)+path('M-18-20l12-18 10 12 6-8 8 14Z',white)+circ(10,-48,5,butter,'none')+path('M-15-11h30m-30 6h20','none',white));
def('notice-board','w',96,60,()=>rect(-47,-59,94,58,wood,5)+rect(-42,-54,84,48,'#efd7ad',3,'none')+rot(-4,-26,-30,rect(-36,-50,22,30,white,2))+rot(3,2,-32,rect(-8,-50,24,22,mint,2))+rot(-3,28,-30,rect(18,-50,20,28,rose,2))+circ(-26,-49,2.6,red)+circ(4,-49,2.6,butter)+circ(28,-49,2.6,blue)+rect(-6,-24,26,14,butter,2));
def('bunting','w',150,30,()=>path('M-72-28q72 22 144 0')+rep(7,i=>{const t=(i+.5)/7,x=-72+144*t,y=-28+22*2*t*(1-t)*.98;return path(`M${n(x-9)} ${n(y)}h18l-9 15Z`,[rose,butter,mint,blue,lilac][i%5]);}));
def('wall-shelf','w',90,48,()=>rect(-44,-8,88,7,wood,2)+layer(-30,-8,1,bowlP(8,9,blue))+rect(-16,-30,12,22,butter,3)+rect(4,-26,10,18,rose,3)+layer(30,-8,.46,layer(0,-53,1,kitPlant())));
/* --- nature, leisure, events --- */
def('flower','tf',28,48,()=>path('M0-20V-30m0 18q-8-2-10-10 8 0 10 10','none',leaf)+path('M0-12q8-2 10-10-8 0-10 10',leaf)+[0,72,144,216,288].map(a=>circ(n(Math.cos(a*Math.PI/180)*6),n(-38+Math.sin(a*Math.PI/180)*6),5,pink)).join('')+circ(0,-38,3.5,butter)+path('M-8-12h16l-2 12h-12Z',rose));
def('bouquet','th',36,52,()=>path('M-2-26-14-50M2-26l12-22M0-26V-52','none',leaf)+circ(-12,-44,6,rose)+circ(0,-50,6,butter)+circ(12,-44,6,pink)+circ(-5,-38,5,white)+circ(6,-38,5,lilac)+path('M-14-32h28L3 0h-6Z',blue)+path('M-5-18l5 4 5-4','none',ink));
def('tree','f',84,102,()=>layer(0,-62,1.12,path('M-8 55-5 6h10l3 49Z',tan)+path('M-38 10c-14-4-12-26 4-26-4-20 20-26 30-14 8-14 34-8 32 10 18 2 18 28 0 30-6 12-26 12-32 4-12 8-34 6-34-4Z',mint)));
def('bush','f',66,34,()=>path('M-31 0q-4-16 10-18 2-14 16-12 8-8 18 0 14 0 15 14 8 6 2 16Z',leaf));
def('ball','tfh',28,28,()=>circ(0,-14,13,white)+path('M0-19l5 3.5-2 6h-6l-2-6Z',ink)+path('M0-19v-7m5 10 7-2m-9 8 4 6m-10-6-4 6m-3-14-7-2','none')+path('M-6-26q6-3 12 0l-2 3h-8ZM9-4l4-5 1 4-3 3ZM-9-4l-4-5-1 4 3 3Z',ink,'none'));
def('guitar','fh',32,78,()=>rect(-3,-76,6,10,wood,2)+rect(-2,-68,4,38,tan,1)+path('M0-36q-12-2-12 10 0 5 4 8-6 4-6 10 0 8 14 8T14-8q0-6-6-10 4-3 4-8 0-12-12-10Z',orange)+circ(0,-22,4.5,dark)+path('M-5-8h10'));
def('gift','tfh',40,40,()=>rect(-17,-26,34,26,rose,3)+rect(-19,-31,38,7,rose,2)+path('M-3-31h6V0h-6Z',butter)+path('M0-31q-12-12-14-2 2 4 14 2 12 2 14-2-2-10-14 2Z',butter),{g:'carry'});
def('balloon','wfh',30,74,()=>path('M0-46q-6 20 4 46','none')+path('M0-74c-14 0-20 12-20 20 0 12 11 22 20 22s20-10 20-22c0-8-6-20-20-20Z',rose)+path('M-3-32h6l-3-4Z',rose)+path('M-10-62q3-6 8-7','none',white),{g:'up',hs:.85});
def('balloons','wf',62,80,()=>path('M-14-46q-4 24 12 46M14-50q4 26-12 50M0-56V0')+[[-14,-62,rose],[14,-66,blue],[0,-72,butter]].map(([x,y,c])=>ell(x,y,12,14,c)).join(''),{});
def('fireworks','w',92,92,()=>[[-18,-56,22,butter],[22,-36,16,rose],[24,-74,12,mint]].map(([x,y,r,c])=>path(rep(10,i=>{const a=i*Math.PI/5;return `M${n(x+Math.cos(a)*r*.35)} ${n(y+Math.sin(a)*r*.35)}L${n(x+Math.cos(a)*r)} ${n(y+Math.sin(a)*r)}`;}),'none',c)+circ(x,y,2.5,c,'none')).join('')+star(-34,-20,.6,white));
def('lantern','wf',34,58,()=>path('M0-58v6')+rect(-8,-53,16,5,dark,2)+ell(0,-30,16,19,red)+path('M-14-38h28m-30 8h32m-30 8h28','none','#b9554f')+rect(-8,-12,16,5,dark,2)+path('M0-7v7'),{stand:'pole',sh:50});
def('bicycle','f',86,54,()=>circ(-25,-17,16,'none')+circ(25,-17,16,'none')+path('M-25-17 -6-17 10-38H-14L-6-17M10-38l15 21M-14-38l-3-7m-6 0h12M10-38l-2-8h8','none')+circ(-6,-17,3,ink)+path('M-21-46h10',slate),{});
def('car','f',118,52,()=>path('M-56-8v-16q0-8 10-10l16-3 14-14q4-4 10-4h28q6 0 10 5l12 13 18 3q8 2 8 10v16Z',mint)+path('M-14-38l10-10h16v12h-30Z',glass)+path('M20-48h10q3 0 6 3l9 9h-25Z',glass)+circ(-32,-8,10,ink)+circ(-32,-8,4,white)+circ(34,-8,10,ink)+circ(34,-8,4,white)+rect(46,-26,7,6,butter,2));
def('dog','fh',58,44,()=>path('M-22-24q-10-6-6-16','none')+W('M-17-14v13m8-13v13m16-13v13m8-13v13',8)+W('M-17-14v13m8-13v13m16-13v13m8-13v13',4.6,tan)+ell(-4,-20,20,11,tan)+circ(17,-30,10,tan)+path('M10-37q-7 2-6 13 7 0 8-9Z',brown)+ell(25,-27,7,4.5,cream)+circ(31,-28,2,ink,'none')+circ(19,-32,1.4,ink,'none')+path('M8-21q7 3 13 1','none',red),{g:'carry'});
def('cat','tfh',36,42,()=>path('M10-4q16 0 12-16','none')+ell(0,-11,12,11,grey)+circ(0,-28,10,grey)+path('M-9-33-8-42l6 5m11-4 1 9-6-5',grey)+circ(-4,-29,1.3,ink,'none')+circ(4,-29,1.3,ink,'none')+path('M-2-25q2 2 4 0'),{g:'carry'});
def('bird','tw',28,22,()=>path('M-12-10q2-10 12-10t12 10q-2 8-14 8-10 0-10-8Z',blue)+path('M11-14l6 2-6 2')+circ(5,-14,1.4,ink,'none')+path('M-4-10q6 4 10-2','none')+path('M-2-2v2m6-2v2'));
def('headphones','th',36,34,()=>path('M-13-14v-4a13 13 0 0 1 26 0v4')+rect(-18,-18,9,16,rose,4)+rect(9,-18,9,16,rose,4));
def('game-controller','th',44,26,()=>path('M-14-24h28q8 0 8 10l-2 10q-2 5-7 0l-4-4h-18l-4 4q-5 5-7 0l-2-10q0-10 8-10Z',lilac)+path('M-12-15h8m-4-4v8')+circ(9,-17,2,rose,'none')+circ(13,-13,2,mint,'none'));
def('parasol','f',100,108,()=>path('M0 0V-84')+path('M-48-76q8-26 48-26t48 26q-8-4-16 0-8-6-16 0-8-6-16 0-8-6-16 0-8-6-16 0-8-4-16 0Z',rose)+path('M-16-80q2-18 16-22 14 4 16 22-8-6-16 0-8-6-16 0Z',white));
def('swim-ring','tfh',44,44,()=>circ(0,-22,20,rose)+circ(0,-22,9,sand)+path('M-14-36 -6-29m26-7-8 7M-20-14l8-3m28 3-8-3','none',white),{g:'carry'});
def('picnic-basket','tf',48,38,()=>path('M-14-24q0-14 14-14t14 14')+path('M-22-24h44l-4 24h-36Z',tan)+path('M-24-24h48v6h-48Z',red)+path('M-14-24v6m10-6v6m10-6v6m10-6v6','none',white));
def('flag','fh',46,68,()=>path('M-16 0v-66')+path('M-16-64h32l-6 10 6 10h-32Z',mint)+circ(-16,-67,2.5,butter),{g:'up',hs:.7});
def('clapper','th',40,36,()=>rect(-18,-24,36,24,dark,3)+rot(-14,-18,-24,rect(-18,-32,36,8,white,2)+path('M-10-32l-4 8m12-8-4 8m12-8-4 8','none'))+lines(-12,-15,[24,16],6,white));
def('painting','w',68,54,()=>rect(-33,-53,66,52,wood,4)+rect(-27,-47,54,40,'#f6efe0',1)+path('M-27-16q14-18 27-6t27-10v25h-54Z',mint)+circ(10,-34,6,orange,'none'));
def('statue','f',42,84,()=>rect(-17,-38,34,38,ivory,2)+path('M-20-38h40v-5h-40Z',ivory)+path('M-16-43q0-14 16-14t16 14Z',grey)+path('M-5-57v-6h10v6',grey)+circ(0,-71,11,grey)+path('M-6-77q6-4 12 0','none',dgrey));
def('dumbbell','tfh',48,20,()=>rect(-22,-18,8,18,slate,3)+rect(14,-18,8,18,slate,3)+rect(-14,-11,28,4,grey,2));
def('scissors','th',30,36,()=>circ(-6,-7,5.5,'none')+circ(6,-7,5.5,'none')+path('M-3-12 7-34m-4 22-10-22',grey));
def('hair-dryer','th',42,38,()=>path('M-18-30q0-8 8-8h18v16h-18q-8 0-8-8Z',rose)+rect(8,-36,8,12,slate,2)+path('M-6-22 0 0h8L6-22Z',rose)+path('M22-34q4 4 0 8m6-12q6 8 0 16','none',blue));
def('champagne','th',42,42,()=>rot(-14,-8,-20,path('M-14-40h10q0 16-5 18-5-2-5-18Z',butter)+path('M-9-22v18m-5 0h10'))+rot(14,8,-20,path('M4-40h10q0 16-5 18-5-2-5-18Z',butter)+path('M9-22v18m-5 0h10'))+star(0,-42,.6));
def('rings','th',32,28,()=>rect(-14,-12,28,12,red,3)+path('M-14-12l2-6h24l2 6')+circ(-4,-20,6,'none',butter)+circ(5,-20,6,'none',butter)+star(10,-28,.45,butter));
def('ema','w',44,40,()=>path('M-20-4V-28l20-10 20 10V-4Z',tan)+path('M-6-34q6-8 12 0','none',red)+circ(0,-18,6,'none',red)+path('M-12-8h24','none',wood));
def('offering-box','f',76,46,()=>rect(-36,-34,72,34,wood,3)+path('M-36-40h72l-4 6h-64Z',brown)+rep(6,i=>path(`M${-28+i*11}-32l6 10`,'none',dark)).toString());
def('goldfish','th',26,38,()=>path('M-4-34q4 4 8 0')+path('M-4-32q-12 8-10 20 2 12 14 12t14-12q2-12-10-20Z','#dff0f8')+path('M-4-12q6-6 10 0-4 5-10 0Z',orange)+path('M-4-12l-4-4v8Z',orange),{g:'top'});
def('sakura','w',90,44,()=>path('M-44-30q30-6 44 6t42 0M-10-24l-6-14m30 14 6-10','none',brown)+[[-28,-30],[-14,-38],[2,-22],[18,-28],[30,-14],[38,-30],[-36,-22]].map(([x,y])=>circ(x,y,5.5,pink)+circ(x,y,1.8,white,'none')).join(''));
def('snowman','f',44,60,()=>circ(0,-17,17,white)+circ(0,-44,12,white)+path('M-8-56h16l-3-8h-10Z',slate)+circ(-4,-46,1.4,ink,'none')+circ(4,-46,1.4,ink,'none')+path('M0-42l6 2-6 1',orange)+path('M-10-34q10 6 20 0',red));
def('christmas-tree','f',56,80,()=>path('M0-78-14-56h8l-16 22h10L-26-12h52L14-34h10L8-56h8Z',leaf)+rect(-5,-12,10,12,wood,1)+circ(-8,-28,2.5,red)+circ(8,-44,2.5,butter)+circ(10,-20,2.5,blue)+star(0,-78,.8));
def('house-model','t',46,40,()=>rect(-16,-22,32,22,ivory,2)+path('M-22-20 0-38l22 18Z',red)+rect(-4,-12,8,12,wood,1)+rect(6,-17,7,6,glass,1));
def('floor-plan','tw',68,50,()=>rect(-33,-49,66,48,white,3)+path('M-27-43h54v36h-54ZM-4-43v20h31M-27-23h12M8-23v16','none',navy)+path('M-15-23q0-8 8-8','none',dgrey));
def('pumpkin','tf',38,30,()=>ell(0,-13,17,13,orange)+path('M-6-25q-3 12 0 24m12-24q3 12 0 24')+path('M0-26v-5q3-1 4 2','none',leaf));
/* symbols for bubbles (centred, ~30 px) */
const SYM=Object.create(null);
const qm=c=>W('M-7-8q0-9 8-9t8 8q0 7-8 9v5',4.4,c)+circ(1,11,2.6,c,'none');
SYM.question=()=>qm('#7563ac');
SYM.exclaim=()=>W('M0-15v16',5,red)+circ(0,10,3,red,'none');
SYM.idea=()=>path('M-6 6q0-5-4-9a10 10 0 1 1 20 0q-4 4-4 9Z',butter)+rect(-6,6,12,6,slate,2)+path('M-16-12l-4-3m16-5-2-4m14 4 2-4m6 9 4-3','none','#e6b75a');
SYM.heart=()=>path('M0 12C-22 0-14-18 0-9c14-9 22 9 0 21Z',red);
SYM.check=()=>W('M-12 0l8 8 15-17',5,'#4fa883');
SYM.cross=()=>W('M-10-10l20 20m0-20-20 20',5,red);
SYM.music=()=>path('M-8 9V-11l16-4v18')+ell(-11,9,4,3,ink,'none')+ell(5,4,4,3,ink,'none');
SYM.money=()=>[0,1,2].map(i=>ell(-6,10-i*5,10,3.4,butter)).join('')+circ(7,-4,10,butter)+circ(7,-4,6,'none');
SYM.time=()=>circ(0,0,13,white)+path('M0-8v8l6 4');
SYM.star=()=>path('M0-14 4-4h11l-9 7 3 11-9-7-9 7 3-11-9-7h11Z',butter);
SYM.warning=()=>path('M0-14 15 12H-15Z',butter)+W('M0-5v8',3)+circ(0,8,1.6,ink,'none');
SYM.sparkle=()=>star(-5,2,1.4)+star(10,-8,.8)+star(9,10,.6);
SYM['sleep-zzz']=()=>W('M-12-2h8l-8 9h8M1-12h9L1-2h9',2.8,'#7563ac');
SYM.sweat=()=>path('M0-14c8 10 9 17 0 22-9-5-8-12 0-22Z','#bfe0f5');
SYM.dots=()=>circ(-10,0,3,ink,'none')+circ(0,0,3,ink,'none')+circ(10,0,3,ink,'none');
SYM.happy=()=>circ(0,0,13,butter)+path('M-5-3v-1m10 1v-1M-6 4q6 6 12 0');
SYM.sad=()=>circ(0,0,13,blue)+path('M-5-3v-1m10 1v-1M-6 7q6-5 12 0')+path('M8 0q3 4 0 6','none','#5a8fd0');
SYM.angry=()=>path('M-10-4-2-2m-6-10 4 6m12 6 8-2m-6-10-4 6','none',red)+path('M-4 4h8','none',red);
SYM['thumbs-up']=()=>path('M-10-1h6v13h-6Z',blue)+path('M-4-1q6-4 6-12 5 0 4 8h8q3 1 2 4l-3 11q-1 2-4 2H-4Z',skinOf(LOOKS[1]));
SYM.pain=()=>path('M-14-6l6 4-2-8 7 6 1-9 4 9 6-6-1 8 7-2-5 6','none',red)+path('M-10 8h20','none',red);
SYM.snow=()=>path('M0-13v26m-11-19 22 12m0-12-22 12','none',blue)+circ(0,0,2,white);
SYM.rain=()=>path('M-14 0q0-9 9-8 3-8 12-5 8 0 8 8 4 5-2 5h-27Z',white)+path('M-8 6l-2 6m8-6-2 6m8-6-2 6','none',blue);
SYM.sun=()=>sunAt(0,0,8);
SYM.speech=()=>lines(-12,-5,[24,16],10);
SYM.up=()=>W('M0 12V-10m-9 9 9-9 9 9',4,'#4fa883');
SYM.down=()=>W('M0-12V10m-9-9 9 9 9-9',4,red);
SYM.wifi=()=>path('M-12-2q12-11 24 0m-18 6q6-6 12 0','none',blue)+circ(0,9,2,blue,'none');

PROPS['shirt'].hang='hanger';PROPS['dress'].hang='hanger';PROPS['map'].hang='pin';PROPS['poster'].hang='pin';PROPS['envelope'].hang='pin';PROPS['price-tag'].hang='pin';PROPS['floor-plan'].hang='pin';PROPS['exam-sheet'].hang='pin';

/* items worn instead of held (any pose except hold/carry, which keep them in the hand) */
const WEAR={headset:'head',headphones:'head',mask:'face',hat:'head',glasses:'face','id-badge':'chest',backpack:'back','school-bag':'back'};
function wearOn(id){
  switch(id){
    case 'headset':return path('M-24 2v-6a24 24 0 0 1 48 0v6')+rect(-30,-5,10,19,lilac,4)+rect(20,-5,10,19,lilac,4)+path('M25 13q0 12-14 12')+circ(9,25,3,ink);
    case 'headphones':return path('M-24 2v-6a24 24 0 0 1 48 0v6')+rect(-30,-5,10,19,rose,4)+rect(20,-5,10,19,rose,4);
    case 'mask':return path('M-14 5q14-5 28 0v10q-14 8-28 0Z',white)+path('M-14 7l-7-3m35 3 7-3')+path('M-9 9h18','none',blue);
    case 'hat':return ell(0,-14,33,6,tan)+path('M-17-15q0-19 17-19t17 19Z',tan)+path('M-17-19q17 5 34 0v5q-17 5-34 0Z',rose);
    case 'glasses':return rect(-14,-2,13,10,'#cfe3f3cc',4)+rect(2,-2,13,10,'#cfe3f3cc',4)+path('M-1 2h3');
    case 'id-badge':return path('M-9 22 0 38l9-16','none',blue)+rect(-7,38,14,17,white,2)+circ(0,44,2.6,rose,'none')+path('M-4 50h8');
    case 'backpack':case 'school-bag':return path('M-17 22q-2 16 0 30m34-30q2 16 0 30','none',id==='backpack'?'#d9a94a':red)+path('M-17 22q-2 16 0 30m34-30q2 16 0 30','none');
  }
  const P=PROPS[id];return P&&P.worn?P.worn():'';
}
const wearBack=id=>rect(-38,24,76,44,id==='backpack'?butter:red,12);
/* ---- drawing a prop inside a figure (local units) ---- */
function heldItem(id,x,y,mode,fit){
  const P=PROPS[id];if(!P)return '';
  const g=mode||P.g||'c',M=Math.max(P.w,P.h);let k,ty;
  if(g==='roll'){k=(94-y)/P.h;ty=92;}
  else if(g==='up'){k=1.3*(P.hs||1);ty=y+4+P.h*k*.0;return layer(x,y+4,k,P.draw());}
  else if(g==='top'){k=Math.min(1.3,46/P.h,40/P.w);ty=y-5+P.h*k;}
  else if(g==='carry'){k=Math.min(1.4,(fit||58)/P.w,50/P.h);ty=y+P.h*k/2;}
  else{k=Math.min(1.3,(fit||42)/M*1.1,(fit||42)*1.1/P.w,(fit||42)/P.h);ty=y+P.h*k/2;}
  return layer(x,ty,k,P.draw());
}
const chairBack=(c,kind)=>kind==='stool'?path('M-30 69l-5 24m65-24 5 24')+rect(-36,60,72,10,c,5):
  rect(-27,6,54,58,c,13)+rect(-34,60,68,9,c,4)+path('M-28 69v24m56-24v24');
/* one person, local coordinates, facing right. o: {rest (table top, local y), chair, cf} */
/* ---- newer poses: legs, tools and the drawing order ---- */
const babyFit=(L,m)=>L.baby?layer(0,93*.3,.7,m):m;
const LEGX={/* [behind the body, in front of it] */
  walk:L=>[legsWalk(L),''],
  tiptoe:L=>L.gown?[gownLegs(L),'']:[limb('M-13 64V83',legCol(L))+limb('M12 64V83',legCol(L))+shoeAt(-13,90,14,L)+shoeAt(13,90,14,L)+hem(L),''],
  crouch:L=>{const c=legCol(L);return ['',(L.skirt||L.gown?path('M-24 72h48l4 16h-56Z',L.skirt||L.gown):'')+limb('M-12 84-29 67-22 86',c,11.4)+limb('M12 84 29 67 22 86',c,11.4)+shoeAt(-22,92.5,0,L)+shoeAt(22,92.5,0,L)];},
  kneel:L=>{const c=legCol(L);return [limb('M-8 74-10 86-32 87',c)+rot(60,-38,84,shoeAt(-38,88,0,L)),limb('M6 78 32 73 32 86',c,11.4)+shoeAt(33,92.5,0,L)];},
  brace:L=>{const c=legCol(L);return [limb('M-6 62 6 86',c)+limb('M10 60 30 84',c)+shoeAt(8,92,-8,L)+shoeAt(35,91,-16,L)+hem(L),''];},
  climb:L=>{const c=legCol(L);return [limb('M-6 64-4 86',c)+shoeAt(-3,92.5,0,L)+hem(L),limb('M9 66 33 60 33 70',c,11)+shoeAt(35,77,0,L)];},
  ride:L=>{const c=legCol(L);return [limb('M-12 36 8 52-2 76',c,9.4)+shoeAt(0,82,6,L),limb('M-16 36 13 44-6 64',c,11)+shoeAt(-4,71,4,L)];},
  dance:L=>{const c=legCol(L);return [limb('M-8 62-12 86',c)+shoeAt(-12,92.5,0,L)+limb('M8 62 32 68 40 80',c)+shoeAt(44,84,-14,L)+hem(L),''];},
  jump:L=>{const c=legCol(L);return [limb('M-9 46-24 56-34 48',c)+rot(80,-39,45,shoeAt(-39,48,0,L))+limb('M9 46 24 56 18 70',c)+shoeAt(20,75,14,L)+hem(L,-20),''];},
  fall:L=>{const c=legCol(L);return [limb('M8 74 32 80 50 68',c)+shoeAt(55,64,-42,L)+limb('M4 66 34 58 50 38',c)+shoeAt(54,33,-52,L),''];},
  cross:L=>{const c=legCol(L);return [limb('M-5 62 2 86',c)+shoeAt(4,92.5,0,L)+limb('M9 62-15 86',c)+shoeAt(-15,92.5,0,L)+hem(L),''];}
};
const hem=(L,dy=0)=>L.skirt||L.gown?path(`M-28 ${62+dy}h56l7 17h-70Z`,L.skirt||L.gown):'';
const note=(x,y,s)=>layer(x,y,s,W('M3 0v-17l9 3v5',2.8,'#6f62a8')+ell(-.5,1,4.4,3.4,'#6f62a8','none'));
/* a broom, mop, rake, spade or another long thing from (x1,y1) down to (x2,y2); hands at t1 and t2 of the handle */
const TOOL={
  broom:()=>path('M-6-2h12l8 15q-14 4-28 0Z','#eac268')+path('M-5 3-8 13M0 3v11M5 3l3 10','none','#b98a35')+rect(-7,-4,14,6,red,2),
  mop:()=>path('M-7-1h14q8 6 9 13-3 3-5 0-3 3-6 0-3 3-5 0-3 3-6 0-3 3-5 0-2 2-5 0 1-8 9-13Z',ivory)+path('M-3 3-6 11M3 3l3 8M0 3v9','none',dgrey)+rect(-8,-4,16,5,blue,2),
  rake:()=>path('M0-4 -15 4M0-4 15 4M0-4-7 4M0-4 7 4M0-4v8','none',dgrey)+W('M-16 4h32M-16 4v8M-8 4v8M0 4v8M8 4v8M16 4v8',2.6,slate),
  spade:()=>path('M-9-3h18v12q-1 8-9 11-8-3-9-11Z','#a9b5c4')+path('M0 0v12','none','#7d8da3')
};
function longTool(id,x1,y1,x2,y2,t1,t2){
  const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI-90,at=t=>[n(x1+(x2-x1)*t),n(y1+(y2-y1)*t)],h=TOOL[id];let m;
  if(h)m=W(`M${x1} ${y1}L${x2} ${y2}`,5.6,edge(tan,ink))+W(`M${x1} ${y1}L${x2} ${y2}`,3.4,tan)+layer(x2,y2,1,rot(a*(id==='spade'?1:.45),0,0,h()));
  else{const P=PROPS[id],k=Math.min(1.5,74/P.h);m=layer(x2,y2+11,1,rot(a*.8,0,0,layer(0,0,k,P.draw())));}
  return {B:at(t1).concat(-6),F:at(t2).concat(7),over:m,
    fx:id==='spade'?path('M40 94q4-9 11-8 5-5 11 0 8-1 11 8Z','#a3785e'):id==='mop'?circ(74,88,2.6,'#cfe9f5')+circ(80,82,1.8,'#cfe9f5'):h?circ(74,88,2.2,'#cbbf9f','none')+circ(80,83,1.7,'#cbbf9f','none')+circ(79,90,1.4,'#cbbf9f','none'):''};
}
function headG(L,P,o,wear){const w=wear&&(WEAR[wear]==='head'||WEAR[wear]==='face')?wearOn(wear):'';
  const LL=wear==='hat'&&L.h2?Object.assign({},L,{h:L.h2}):L,k=L.baby?1.08:.86;
  return `<g transform="translate(0 3) scale(${k})">`+headAll(LL,P.shut&&o.mood?'closed':P.face,o.mood||P.mood,P.gaze)+w+'</g>';}
/* hanging sleeve of a hanbok or kimono: from the middle of the arm to the wrist */
const drape=(L,s,h)=>{if(!L.wide)return '';const dx=h[0]-s[0],dy=h[1]-s[1],l=Math.hypot(dx,dy)||1,wx=n(h[0]-dx/l*5),wy=n(h[1]-dy/l*5),mx=n(s[0]+dx*.35),my=n(s[1]+dy*.35),q=L.o==='kimono'?22:12;
  return path(`M${mx} ${my}L${wx} ${wy}l${dx<0?3:-3} ${q}q${dx<0?8:-8} 5${dx<0?' 14':' -14'} 0Z`,L.top);};
/* where the head really is: [x, y, r] of a figure drawn at x,y with scale s, dir -1 when it faces left */
const headAt=(L,pid,x,y,s,dir=1)=>{const q=(POSES[pid]||{}).hd,h=q||[0,0],b=L.baby?.7:1;if(!q&&!L.baby)return [x,y,22*s];return [n(x+h[0]*b*s*dir),n(y+((1-b)*93+h[1]*b)*s),n(22*s*(L.baby?.88:1))];};
function figureX(L,pid,P,item,o){
  const sk=L.glove||skinOf(L),top=L.top,sw=L.wide?10:7.6,wear=item&&WEAR[item]&&!P.keep?item:null;
  if(pid==='swim')return swimX(L,P,o,wear);
  const it=P.item?(item&&PROPS[item]&&!wear?item:P.def||null):null,g=it?(PROPS[it].g||'c'):null;
  if(pid==='lie')return lieX(L,P,o,wear,it,g);
  const dx=P.dx||0,dy=P.dy||0,ti=P.tilt||0,r=ti*Math.PI/180,
    mv=(x,y)=>[n(dx+x*Math.cos(r)-(y-62)*Math.sin(r)),n(dy+62+x*Math.sin(r)+(y-62)*Math.cos(r))],
    up=m=>dx||dy||ti?layer(dx,dy,1,rot(ti,0,62,m)):m;
  const c={L,it,item:item||'',g,sk,top,sw,o,S:mv(22,32)},a=P.art?P.art(c):{};
  let F=a.F||!it&&P.F0||P.F,B=a.B||P.B,itemM='';
  if(P.over&&it){const Q=PROPS[it],k=Math.min(1.3,60/Q.w,42/Q.h),hw=Math.min(40,Math.max(20,Q.w*k/2));F=[n(hw-2),-30,9];B=[n(2-hw),-30,-9];itemM=layer(0,-23,k,Q.draw());}
  else if(P.give&&it){itemM=heldItem(it,53,g==='up'||g==='top'?46:36,g==='up'?'up':g==='top'?'top':'c',36);}
  else if(P.hold==='F'&&it)itemM=heldItem(it,F[0],F[1],g==='carry'||g==='roll'?'c':g,34);
  else if(P.hold==='B'&&it)itemM=heldItem(it,B[0],B[1],g==='carry'||g==='roll'?'c':g,30);
  let back='',far='',near='',hands='';
  if(P.sit&&o.chair&&o.chair!=='none')back+=chairBack(o.cf||lilac,o.chair);
  const legs=P.sit?[legsSit(L),'']:P.legs?LEGX[P.legs](L):[legsStand(L),''];
  if(B){const s=P.far?mv(12,36):mv(-22,32),m=drape(L,s,B)+sleeveD(sleeveQ(s,B),top,sw);if(P.far)far+=m;else near+=m;hands+=handAt(B[0],B[1],sk);}
  if(F){const s=c.S;near+=drape(L,s,F)+sleeveD(sleeveQ(s,F),top,sw);hands+=handAt(F[0],F[1],sk);}
  const worn=wear&&(WEAR[wear]==='chest'||WEAR[wear]==='back')?'<g transform="translate(0 3) scale(.86)">'+wearOn(wear)+'</g>':'';
  let head=headG(L,P,o,wear);if(P.ht)head=rot(P.ht,0,18,head);
  const bare=!P.noarm;
  const fx=P.fx==='effort'?W(ti>0?'M-30-14l-8-5M-34-2h-9M-32 10l-8 3':'M-42-12l-8-5M-46 2h-9M-44 14l-8 3',2.6,FXC):'';
  return (a.behind||'')+back+legs[0]+far+up((wear&&WEAR[wear]==='back'?wearBack(wear):'')+torso(L.long&&/^(crouch|kneel|climb|ride|jump|fall)$/.test(P.legs)?Object.assign({},L,{long:0}):L,bare&&(!B||P.far),bare&&!F&&!P.noF)+worn+head)+legs[1]+near+(a.over||'')+itemM+hands+(a.hand||'')+(a.front||'')+(a.fx||'')+fx;
}
const sleeveQ=(s,h)=>{const dx=h[0]-s[0],dy=h[1]-s[1],l=Math.hypot(dx,dy)||1,b=h[2]||0;return `M${s[0]} ${s[1]}Q${n((s[0]+h[0])/2-dy/l*b)} ${n((s[1]+h[1])/2+dx/l*b)} ${h[0]} ${h[1]}`;};
/* awake on the ground, on the back: one knee up, one hand under the head, an item held above the chest */
function lieX(L,P,o,wear,it,g){
  const sk=L.glove||skinOf(L),top=L.top,c=L.gown||legCol(L),sw=L.wide?10:7.6;
  const head=layer(-50,71,1,rot(-76,0,0,headG(L,P,o,wear)));
  return sleeveD('M-22 78Q-44 58-66 82',top,sw)+handAt(-66,84,sk)+
    limb('M22 84 56 87',c,11)+shoeAt(66,85,-82,L)+head+
    layer(-52,72,1,rot(-90,0,0,'<g transform="scale(.64 1.040)">'+torso(L.long?Object.assign({},L,{long:0}):L,0,0)+'</g>'))+
    limb('M20 78 44 56 56 84',c,11.6)+shoeAt(59,92.5,0,L)+
    (it?sleeveD('M-16 70Q-12 50 0 36',top,sw)+heldItem(it,1,g==='c'||g==='carry'?28:32,g==='carry'||g==='roll'||g==='top'?'c':g,34)+handAt(1,34,sk):sleeveD('M-18 70Q-6 54 8 70',top,sw)+handAt(10,72,sk));
}
/* front crawl: the feet line (y 93) is the surface of the water */
function swimX(L,P,o,wear){
  const sk=skinOf(L),c=L.o==='swim'?L.top:sk,wv='#b9def0';
  return path('M-66 94q6-13 26-14 26-5 50 14Z',L.top)+sleeveD('M4 90Q4 28 38 32Q61 37 64 88',c,8.6)+handAt(64,86,sk)+
    layer(24,65,1,rot(6,0,0,headG(L,P,o,wear)))+
    path('M-84 96q5-9 13-4 7-8 14-1 8-6 15 0 8-6 15 0 8-6 15 0 8-6 15 0 8-6 15 0 8-6 15 0 8-6 15 0 7-6 13 1 8-3 13 4-80 10-158 0Z',wv,'#7fb7d6')+W('M-60 99q8-5 16 0t16 0M10 100q8-5 16 0t16 0',2.2,white)+
    path('M-70 84q-8-6-6-14 6 3 8 10M-60 80q-2-9 4-14 4 6 1 13',white,'#7fb7d6')+circ(-80,64,2.6,white,'#7fb7d6')+circ(-50,58,2.2,white,'#7fb7d6')+circ(78,78,2.8,white,'#7fb7d6')+circ(74,66,2,white,'#7fb7d6');
}
function figure(L,pid,item,o={}){
  const P=POSES[pid]||POSES.stand,sk=L.glove||skinOf(L),top=L.top;
  if(P.x)return babyFit(L,figureX(L,pid,P,item,o));
  const wear=item&&WEAR[item]&&pid!=='hold'&&pid!=='carry'?item:null;
  let it=P.item?(item&&PROPS[item]&&!wear?item:(P.def||null)):null;
  let F=P.F,B=P.B,front='',fx='',legs,back='';
  const g=it?(PROPS[it].g||'c'):null;
  if(P.sit&&o.chair&&o.chair!=='none')back+=chairBack(o.cf||lilac,o.chair);
  legs=P.sit?legsSit(L):P.legs==='walk'?legsWalk(L):P.legs==='run'?legsRun(L):legsStand(L);
  const sl=[];/* sleeves */ const hands=[];
  const arm=(A,sh)=>{if(A){sl.push(sleeve(sh[0],sh[1],A[0],A[1],top,A[2]));hands.push(handAt(A[0],A[1],sk));}};
  const hold=P.hold;let itemM='';
  if(hold==='F'&&it){
    if(pid==='hold'&&(g==='top'||g==='roll'||g==='carry')){F=g==='carry'?[38,50,8]:[33,57,4];}
    if(pid==='hold'&&g==='up')F=[27,14,-12];
    itemM=heldItem(it,F[0],F[1],g==='carry'?'c':g==='roll'?'top':g,g==='carry'?44:null);
    if(g==='up')itemM=heldItem(it,F[0],F[1],'up');
  }else if(hold==='lap'&&it){F=[20,50,9];itemM=heldItem(it,20,50,g==='up'?'up':'c',34);}
  else if(hold==='eat'){
    F=[22,36,14];B=[-17,49,-8];
    if(it){itemM=heldItem(it,22,34,g==='up'?'up':'c',30);}
    else{itemM=path('M22 38 6 16M27 36 13 13','none',ink);front=layer(-15,58,.85,bowlP(17,14,blue)+path('M-15-14q2-10 15-10t15 10Z',white));}
  }else if(hold==='two'&&it){
    const cx=(F[0]+B[0])/2,cy=Math.min(F[1],B[1])-2,wd=P.small?24:F[0]-B[0]+18;
    itemM=heldItem(it,cx,cy,'c',wd);
  }else if(hold==='write'){
    const r=o.rest!=null?Math.min(o.rest,62):null;
    if(r!=null){F=[30,r-4,8];itemM=layer(36,r-6,1.1,rot(-30,0,0,rect(-2.5,-20,5,18,butter,1)+path('M-2.5-2h5L0 3Z',cream)));if(it&&it!=='pencil'&&it!=='pen')itemM=heldItem(it,32,r-10,'c',22);}
    else{F=[28,50,8];front=layer(6,64,.75,PROPS.clipboard.draw());itemM=layer(32,48,1,rot(-30,0,0,rect(-2.5,-20,5,18,butter,1)+path('M-2.5-2h5L0 3Z',cream)));}
  }else if(hold==='ear'){
    const id=it||'smartphone';itemM=rot(-12,22,-1,heldItem(id,22,-1,'c',30));
  }else if(hold==='walk'&&it){
    if(g==='roll'){B=[-31,57,6];itemM=heldItem(it,-42,57,'roll');}
    else if(g==='top'){F=[28,60,-4];itemM=heldItem(it,28,60,'top');}
    else if(g==='up'){F=[30,24,-10];itemM=heldItem(it,30,24,'up');}
    else{F=[32,46,-12];itemM=heldItem(it,32,46,'c',34);}
  }else if(hold==='carry'&&it){
    const Pp=PROPS[it],k=Math.min(1.4,58/Pp.w,50/Pp.h),hw=Pp.w*k/2;
    F=[n(2+hw-3),50,6];B=[n(2-hw+3),50,-6];itemM=heldItem(it,2,50,'carry',58);
  }else if(hold==='stick'){
    if(it)itemM=heldItem(it,48,0,'c',30);else fx+=W('M50 0 80-26',3)+circ(80,-26,2.4,red,'none');
  }else if(hold==='F'&&!it&&P.def){it=P.def;itemM=heldItem(it,F[0],F[1],'c',34);}
  if(pid==='write'&&!itemM)itemM='';
  arm(B,[-22,32]);arm(F,[22,32]);
  switch(P.fx){
    case 'wave':fx+=path('M52-16q7 6 3 14M59-22q10 9 4 21');break;
    case 'finger':fx=W('M62 26h9',6.4)+W('M62 26h9',3.4,sk)+fx;break;
    case 'speed':fx+=path('M-44 22h-16m-4 12h-14m6 12h-12','none',dgrey);break;
    case 'dots':fx+=circ(30,-24,2,ink,'none')+circ(37,-31,2.6,ink,'none')+circ(46,-39,3.2,ink,'none');break;
    case 'joy':fx+=star(54,-24,.7)+star(-54,-22,.55)+star(0,-40,.5);break;
    case 'sweat':fx+=path('M-27-22c5 6 6 10 0 13-6-3-5-7 0-13Z','#bfe0f5');break;
    case 'zzz':fx+=W('M18-30h7l-7 8h7M31-44h8l-8 9h8',2.6,'#7563ac');break;
    case 'clap':fx+=path('M-14 30l-7-4m25-6 2-7m8 13 7-4','none',dgrey);break;
  }
  let head='<g transform="translate(0 3) scale('+(L.baby?'1.08':'.86')+')">'+headAll(wear==='hat'&&L.h2?Object.assign({},L,{h:L.h2}):L,P.face,o.mood)+(wear?wearOn(wear):'')+'</g>';
  if(wear&&WEAR[wear]==='back')back+=wearBack(wear);
  if(P.nod)head=rot(14,0,22,head);
  const fingerFirst=P.fx==='finger';
  let upper=(L.h==='long'||L.h==='bob'?'':'')+torso(L,!B,!F)+head+(hold==='two'||hold==='carry'?sl.join('')+itemM+hands.join(''):
    hold==='ear'?sl.join('')+itemM+hands.join(''):sl.join('')+(fingerFirst?fx:'')+itemM+hands.join(''))+front+(fingerFirst?'':fx);
  if(P.tilt)upper=rot(P.tilt,0,P.tilt>20?66:62,upper);
  return babyFit(L,P.tilt>20?back+upper+legs:back+legs+upper);
}
/* person lying in a bed: head at 0,0, body under a blanket to the right (len local units) */
function lying(L,cf,len,mood){
  const sk=skinOf(L),[hb,hf]=hair(L);
  return rot(-78,0,0,hb+circ(0,0,22,sk)+hf+face(L,'closed',mood))+
    path(`M14-8q0-14 14-14h${len-28}q14 0 14 14v34H14Z`,cf||blue)+path(`M16-6q${len/2} 8 ${len-4} 0`,'none')+
    W('M20-40h7l-7 8h7M33-54h8l-8 9h8',2.6,'#7563ac');
}

/* ================= PLACES =================
   Each place: wall/sky + floor colours, background art bg(t), optional table/counter tb(t) with prop zones,
   people spots (r: stand | staff | seat | sseat(staff seat); z 0 = behind the table/counter, 1 = in front;
   g = spots sharing a position, only one used), wall slots, floor slots (bottom-centred boxes). */
const PLACES=Object.create(null);
const place=(id,o)=>{PLACES[id]=o;};
const ST=(x,y,s,f,o)=>Object.assign({x,y,s,f,r:'stand',z:1},o);
const SF=(x,y,s,f,o)=>Object.assign({x,y,s,f,r:'staff',z:0},o);
const SE=(x,y,s,f,o)=>Object.assign({x,y,s,f,r:'seat',z:1,c:'none'},o);
const SS=(x,y,s,f,o)=>Object.assign({x,y,s,f,r:'sseat',z:0,c:'chair'},o);
const counterArt=(x,y,w,h,f,top=ivory)=>rect(x+8,y+7,w-16,h,f,8)+rect(x,y,w,10,top,4);
const tableArt=(x,y,w,f=butter,leg=34)=>rect(x,y,w,12,f,5)+path(`M${x+11} ${y+12}v${leg}m${w-22} ${-leg}v${leg}`);
const pendant=(x,len,t,c=butter)=>path(`M${x} 0v${len}`)+(t?glow(x,len+20,64,40):'')+path(`M${x-13} ${len+12}q0-12 13-12t13 12Z`,c)+(t?ell(x,len+12,9,2.2,'#ffe7a8','none'):'');
const goodsRow=(x,y,w,k,seed=0)=>{let m='',xx=x;for(let i=0;xx<x+w-12;i++){const j=(i+seed)%5,c=[rose,mint,butter,blue,lilac][(i*2+seed)%5];
  if(j===0||j===3){m+=rect(xx,y-22,12,22,c,3)+rect(xx+3,y-27,6,6,white,2);xx+=16;}
  else if(j===1){m+=rect(xx,y-16,18,16,c,3);xx+=22;}else{m+=rect(xx,y-20,14,20,c,2)+path(`M${xx+3} ${y-13}h8`);xx+=18;}}return m;};
const shelf=(x,y,w,h,rows,f='#efd9b6',seed=0)=>{let m=rect(x,y,w,h,f,5);const rh=h/rows;for(let r=0;r<rows;r++){if(r)m+=path(`M${x} ${n(y+r*rh)}h${w}`);m+=goodsRow(x+6,n(y+(r+1)*rh-1),w-10,0,seed+r);}return m;};
const bookRow=(x,y,w,h,seed=0)=>{let m='',xx=x,i=0;while(xx<x+w-9){const bw=[10,12,9,13,11][(i+seed)%5],bh=h-[4,1,6,0,3][(i*2+seed)%5];m+=rect(xx,y-bh,bw,bh,[rose,blue,butter,mint,lilac,ivory][(i+seed*2)%6],2);xx+=bw+2;i++;}return m;};
const bookcase=(x,y,w,h,rows=3,seed=0)=>{let m=rect(x,y,w,h,'#efd9b6',6);const rh=h/rows;for(let r=0;r<rows;r++){if(r)m+=path(`M${x} ${n(y+r*rh)}h${w}`);m+=bookRow(x+6,n(y+(r+1)*rh),w-10,rh-8,seed+r);}return m;};
const bld=(x,y,w,h,f,t,cols=2,rows=3)=>{let m=rect(x,y,w,h,tone(f,t),4);const cw=(w-12)/cols,rh=Math.min(26,(h-14)/rows);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)m+=rect(x+8+c*cw,y+10+r*rh,Math.min(16,cw-8),Math.min(16,rh-8),gOut(t),2);return m;};
const lampPost=(x,y,t)=>(t?glow(x+14,y-88,t===2?46:30,t===2?46:30)+(t===2?glow(x+14,y,56,9):''):'')+path(`M${x} ${y}V${y-92}q0-8 8-8h6`)+path(`M${x+6} ${y-100}h16l-4 8h-8Z`,t?butter:ivory)+ell(x,y-1,8,2.6,slate);
const treeArt=(x,y,s,t,c=mint)=>layer(x,y,s,path('M-8 62-5 6h10l3 56Z',tone(tan,t))+path('M-38 10c-14-4-12-26 4-26-4-20 20-26 30-14 8-14 34-8 32 10 18 2 18 28 0 30-6 12-26 12-32 4-12 8-34 6-34-4Z',tone(c,t)));
const pine=(x,y,s,t)=>layer(x,y,s,path('M0-70-18-38h9L-24-12H24L9-38h9Z',tone(leaf,t))+rect(-4,-12,8,12,tone(wood,t),1));
const benchArt=(x,y,w,f=tan)=>rect(x,y-34,w,10,f,4)+rect(x,y-20,w,8,f,3)+rect(x-4,y-6,w+8,9,f,4)+path(`M${x+8} ${y+3}v22m${w-16} -22v22M${x+8} ${y-24}v4m${w-16} -4v4`);
const plantPot=(x,y,s)=>layer(x,y-53*s,s,kitPlant());
const backHead=(x,y,s,shirt,hc)=>layer(x,y,s,path('M-33 71V50c0-21 12-30 34-30s34 9 34 30v21Z',shirt)+path('M-8 18v8q8 8 16 0v-8',SKIN[1])+circ(0,0,22,hc)+path('M-10-11q10-6 20 0','none','#8f7883'));
const tiles=(x0,x1,y)=>path(rep(Math.ceil((x1-x0)/40),i=>`M${x0+i*40} ${y}l-6 ${230-y}`),'none','#00000014');
const cLights=(t)=>t?rep(9,i=>circ(40+i*60,14+(i%2)*6,4,butter,'none')):'';
/* --- template: shop/service counter (staff behind on the right, customers on the left) --- */
function counterPlace(id,o){
  place(id,Object.assign({sky:o.sky,floor:o.floor,
    bg:(t,sky)=>ground(290,197,215)+(o.back?o.back(t,sky):''),
    tb:t=>counterArt(236,124,236,66,o.ctr||butter,o.top||ivory)+(o.front?o.front(t):''),
    zones:o.zones||[{x0:248,x1:324,y:124,h:42},{x0:380,x1:464,y:124,h:42}],
    spots:[SF(352,90,.7,-1),ST(160,122,.76,1),ST(82,124,.74,1),SF(440,92,.68,-1)],
    wall:[{x:72,y:92,w:96,h:66},{x:182,y:92,w:96,h:66}],wall1:{x:126,y:92,w:150,h:70},
    floorS:[{x:210,y:200,w:40,h:60},{x:28,y:202,w:44,h:84}]},o.extra||{}));
}
/* --- template: two people seated at a table, a server/standing spot each side --- */
function tablePlace(id,o){
  const cf=o.cf||lilac;
  place(id,Object.assign({sky:o.sky,floor:o.floor,cf,
    bg:(t,sky)=>ground(286,196,205)+(o.back?o.back(t,sky):''),
    tb:t=>(o.table?o.table(t):tableArt(179,158,199,o.tf||butter)),rest:158,
    zones:[{x0:210,x1:348,y:158,h:40}],
    spots:[SE(174,119,.75,1,{z:0,c:'chair',g:'L'}),SE(383,119,.75,-1,{z:0,c:'chair',g:'R'}),
      ST(476,122,.74,-1,{r:o.serve?'staff':'stand'}),ST(84,122,.74,1),ST(174,121,.75,1,{z:0,g:'L'}),ST(383,121,.75,-1,{z:0,g:'R'})],
    wall:o.wall||[{x:110,y:96,w:110,h:62},{x:282,y:94,w:100,h:58}],wall1:o.wall1,
    floorS:[{x:430,y:204,w:40,h:64},{x:30,y:202,w:40,h:80}]},o.extra||{}));
}

/* ---------- HOME ---------- */
place('home-living',{sky:'#fff2e8',floor:'#f3dfd6',cf:lilac,
  bg:t=>ground(290,197,215)+win(64,32,104,80,t)+path('M58 28h116','none')+path('M58 28q-2 50 12 90M174 28q2 50-12 90','none',rose)+
    rect(262,104,196,72,lilac,19)+rect(240,128,28,56,lilac,12)+rect(452,128,28,56,lilac,12)+rect(254,146,212,36,lilac,12)+
    rect(282,118,40,28,ivory,8)+rect(402,118,40,28,rose,8)+ell(170,206,96,9,rose)+ell(170,206,70,6,'none','#e9a7a8'),
  tb:()=>rect(104,166,132,10,ivory,4)+path('M116 176v22m108-22v22'),
  zones:[{x0:112,x1:228,y:166,h:40}],rest:166,
  spots:[SE(316,98,.72,1,{g:'a'}),SE(404,98,.72,-1,{g:'b'}),ST(170,118,.74,1,{z:0}),ST(518,122,.74,-1),ST(316,112,.72,1,{z:0,g:'a'})],
  wall:[{x:360,y:78,w:130,h:66},{x:214,y:96,w:54,h:76}],
  floorS:[{x:30,y:202,w:44,h:94},{x:246,y:208,w:40,h:60}]});
place('kitchen',{sky:'#ecf6f5',floor:'#d9e7e5',cf:mint,
  bg:t=>ground(290,198,215)+win(58,30,92,66,t)+rect(176,24,108,44,white,6)+path('M230 24v44')+circ(222,46,2.5,grey,'none')+circ(238,46,2.5,grey,'none')+
    path('M318 22h70v14h16l12 26H290l12-26h16Z',ivory)+
    rect(470,92,64,104,white,8)+path('M470 130h64')+rect(522,100,4,20,grey,2)+rect(522,138,4,24,grey,2)+circ(486,110,3.5,butter),
  tb:()=>rect(128,128,320,64,white,8)+rect(120,120,336,10,ivory,4)+rect(300,140,86,42,'#e9f3fb',5)+path('M316 150h54')+path('M146 140v42m74-42v42','none','#c9d3dc')+path('M176 158h8m56 0h8'),
  zones:[{x0:140,x1:440,y:120,h:46}],rest:120,
  spots:[ST(236,84,.7,1,{z:0}),ST(352,84,.7,-1,{z:0}),ST(84,122,.74,1),SE(84,124,.74,1,{c:'stool',cf:tan,g:'a'})],
  wall:[{x:456,y:74,w:76,h:58}],
  floorS:[{x:28,y:204,w:40,h:66},{x:160,y:208,w:50,h:60}]});
place('bedroom',{sky:'#f1ecfa',floor:'#e4dcef',
  bg:t=>ground(300,198,215)+win(86,30,100,78,t)+path('M80 26h112','none')+path('M80 26q-2 46 10 84M192 26q2 46-10 84','none',lilac)+
    rect(296,92,20,98,wood,6)+rect(306,146,210,26,white,8)+rect(306,168,210,16,wood,5)+path('M314 184v14m192-14v14')+ell(334,140,24,9,white)+
    path('M410 140q50-6 104 0v30H410Z',blue)+path('M412 150h100','none'),
  tb:()=>rect(226,148,60,48,tan,6)+path('M232 168h48')+circ(256,160,2,ink)+circ(256,180,2,ink),
  zones:[{x0:230,x1:282,y:148,h:40}],
  spots:[SE(336,128,.7,1,{c:'bed',cf:blue,bl:170}),ST(168,122,.74,1),ST(92,124,.74,1),SE(400,100,.7,-1,{c:'none'})],
  wall:[{x:412,y:84,w:120,h:56},{x:256,y:98,w:58,h:46}],
  floorS:[{x:30,y:202,w:44,h:76},{x:540,y:206,w:36,h:70}]});
place('entrance-genkan',{sky:'#f6efe2',floor:'#e9dcc4',fl:'M0 196H560V230H0Z',
  bg:t=>rect(0,150,560,46,'#efe3cd',0,'none')+path('M232 172H560V196H232Z','#f3e6cc')+path('M232 172H560M232 172v24')+rect(0,186,232,44,'#d7c8ae',0,'none')+
    rect(56,28,100,158,wood,4)+rect(66,38,80,148,gIn(t),3)+path('M66 112h80')+circ(138,118,3,butter)+ground(150,198,120,7)+
    rect(430,104,96,68,tan,6)+path('M430 124h96M478 124v48')+circ(470,148,2,ink)+circ(486,148,2,ink),
  tb:()=>rect(424,98,108,8,wood,3),zones:[{x0:436,x1:522,y:98,h:40}],
  spots:[ST(210,124,.74,1),ST(338,100,.74,-1),ST(106,122,.72,1),SE(300,124,.72,-1,{c:'none'})],
  wall:[{x:286,y:70,w:100,h:50}],
  floorS:[{x:272,y:214,w:46,h:66},{x:390,y:192,w:40,h:66}]});
/* ---------- FOOD ---------- */
counterPlace('cafe',{sky:'#fdf0e3',floor:'#f2dfcc',ctr:butter,zones:[{x0:246,x1:330,y:124,h:42}],
  back:t=>pendant(300,22,t)+pendant(432,22,t)+rect(330,70,132,6,wood,2)+[344,368,392,416,440].map((x,i)=>path(`M${x-7} 70l-1-14h16l-1 14Z`,[white,rose,mint,butter,white][i])).join('')+
    rect(250,68,58,56,slate,8)+rect(258,76,42,14,dark,3)+path('M266 90v14m26-14v14')+circ(279,83,3,mint,'none')+plantPot(520,196,.9),
  front:()=>rect(374,92,86,34,glass,6)+path('M383 121q8-12 18 0Zm24 0q8-12 18 0Zm-24-15q4-8 9-8t9 8Z',tan)+path('M374 108h86')});
tablePlace('cafe-table',{sky:'#f7efe6',floor:'#eadbc9',tf:ivory,cf:mint,serve:1,
  back:t=>win(336,30,124,92,t)+pendant(228,26,t)+rect(40,78,112,7,wood,2)+[56,84,112,136].map((x,i)=>path(`M${x-7} 78l-1-13h16l-1 13Z`,[white,rose,butter,mint][i])).join('')+plantPot(510,190,.8),
  wall:[{x:96,y:66,w:100,h:44},{x:230,y:100,w:70,h:46}],wall1:{x:110,y:70,w:110,h:50}});
tablePlace('restaurant',{sky:'#fff1df',floor:'#f4e1ca',cf:rose,serve:1,
  table:()=>tableArt(179,158,199,white)+path('M179 164h199','none',rose),
  back:t=>win(345,36,110,82,t)+pendant(278,22,t,rose),
  wall:[{x:110,y:96,w:110,h:62},{x:250,y:90,w:60,h:50}]});
tablePlace('izakaya-bar',{sky:'#f6e2c9',floor:'#e7cfb1',tf:wood,cf:tan,serve:1,
  back:t=>rect(0,0,560,18,brown,0,'none')+rep(8,i=>path(`M${30+i*70} 18v-18`,'none','#8a6046'))+
    [86,196,366,478].map(x=>path(`M${x} 18v10`)+(t?glow(x,48,40,34):'')+ell(x,46,16,18,red)+path(`M${x-14} 38h28m-30 8h32m-30 8h28`,'none','#b9554f')+rect(x-7,26,14,5,dark,2)+rect(x-7,62,14,5,dark,2)).join('')+
    rect(250,30,64,90,ivory,3)+rep(5,i=>path(`M${258+i*12} 38v74`,'none',dgrey))+path('M250 30h64','none',wood),
  wall:[{x:128,y:110,w:70,h:40},{x:432,y:112,w:70,h:40}],wall1:{x:136,y:112,w:90,h:40}});
counterPlace('fastfood-counter',{sky:'#fff4e4',floor:'#f1e2cc',ctr:red,top:butter,
  back:t=>rect(248,20,212,58,dark,6)+[0,1,2].map(i=>rect(256+i*68,28,60,42,i===1?butter:ivory,4)).join('')+
    layer(286,62,.9,path('M-16-14q0-14 16-14t16 14Z',tan)+rect(-16,-12,32,6,brown,3)+rect(-15,-6,30,6,tan,3))+layer(354,64,.8,PROPS.fries.draw())+layer(422,64,.8,PROPS.soda.draw())+
    rect(476,60,70,128,grey,6)+path('M476 96h70')+rect(486,70,50,18,dark,3),
  extra:{floorS:[{x:210,y:200,w:40,h:60},{x:28,y:202,w:44,h:84}]}});
/* ---------- SHOPS ---------- */
counterPlace('convenience-store',{sky:'#eef0fb',floor:'#dfe2f0',ctr:lilac,
  back:t=>rect(0,0,560,10,mint,0,'none')+rect(0,10,560,6,blue,0,'none')+rect(0,16,560,4,butter,0,'none')+shelf(248,28,220,94,2,ivory)+rect(482,36,66,150,'#dfeaf6',6)+path('M482 76h66m-66 40h66m-66 40h66')+rep(3,i=>goodsRow(486,74+i*40,60,0,i))});
place('supermarket',{sky:'#f0f6ee',floor:'#dfe9da',
  bg:t=>ground(290,197,215)+rect(0,0,560,14,leaf,0,'none')+shelf(14,40,150,118,3,ivory,1)+shelf(170,40,140,118,3,ivory,3)+
    path('M88 14v12m130-12v12','none')+rect(66,24,46,14,butter,4)+rect(196,24,46,14,rose,4)+path('M78 31h22m108 0h22','none',ink),
  tb:()=>rect(334,138,200,54,grey,8)+rect(326,130,216,10,ivory,4)+rect(348,122,90,8,dark,3)+path('M356 126h74','none','#6b7b8c'),
  zones:[{x0:346,x1:440,y:122,h:40},{x0:452,x1:530,y:130,h:44}],
  spots:[SF(486,94,.7,-1),ST(232,122,.76,1),ST(124,124,.74,1),ST(330,121,.74,1)],
  wall:[{x:440,y:66,w:110,h:56}],
  floorS:[{x:290,y:202,w:66,h:56},{x:30,y:204,w:40,h:60}]});
place('clothes-shop',{sky:'#fbeef1',floor:'#efdde2',
  bg:t=>ground(286,197,215)+path('M20 34h196','none')+path('M30 34V20m176 14V20')+
    [[38,blue],[70,rose],[102,butter],[134,mint],[166,lilac],[196,white]].map(([x,c],i)=>path(`M${x} 34v5`)+(i%2?layer(x,82,.8,PROPS.dress.draw().replace(pink,c)):layer(x,74,.66,PROPS.shirt.draw().replace(blue,c)))).join('')+
    rect(14,96,206,10,wood,3)+[34,74,114,154,194].map((x,i)=>rect(x-14,82,28,14,[rose,blue,butter,mint,lilac][i],3)).join('')+
    path('M470 190l16-74 16 74')+ell(486,90,24,42,tan)+ell(486,90,18,36,'#e8f4fb')+path('M478 72l-6 10m14-6-8 12','none',white),
  tb:()=>counterArt(330,136,130,56,rose),zones:[{x0:340,x1:452,y:136,h:40}],
  spots:[SF(396,100,.7,-1),ST(178,122,.76,1),ST(262,122,.74,1),ST(500,122,.74,-1)],
  wall:[{x:290,y:90,w:70,h:56}],
  floorS:[{x:100,y:204,w:84,h:84},{x:540,y:206,w:34,h:60}]});
place('electronics-shop',{sky:'#eaf0fa',floor:'#d9e2ef',
  bg:t=>ground(286,197,220)+rect(20,24,520,64,white,6)+[44,140,236,332,428].map((x,i)=>rect(x,32,84,48,dark,4)+rect(x+5,37,74,38,[blue,mint,butter,rose,lilac][i],2)+path(`M${x+12} 66l14-14 10 10 10-12 20 16`,'none',white)).join('')+
    shelf(470,104,76,86,2,ivory,2),
  tb:()=>tableArt(170,150,220,lilac,40),zones:[{x0:180,x1:380,y:150,h:44}],rest:150,
  spots:[SF(280,112,.72,1),ST(104,122,.76,1),ST(440,122,.74,-1),ST(36,124,.72,1)],
  wall:[{x:280,y:22,w:120,h:20}],
  floorS:[{x:150,y:208,w:40,h:56},{x:400,y:208,w:30,h:56}]});
place('market-street',{out:1,sky:'#e7f2fb',floor:'#eadfc6',
  bg:(t,sky)=>celestial(t,500,40)+bld(0,30,110,140,'#f3e3d3',t,2,4)+bld(452,46,108,124,'#e3e8f3',t,2,3)+ground(286,198,215)+
    path('M140 60V190M420 60V190')+[rose,ivory,rose,ivory,rose,ivory,rose].map((c,i)=>path(`M${126+i*42} 36h42v24q-21 14-42 0Z`,tone(c,t))).join('')+path('M126 36h294','none')+cLights(t),
  tb:()=>rect(140,128,282,12,butter,4)+rect(148,140,266,50,ivory,6)+path('M160 156h240M160 172h240','none','#e3d3b7')+
    rect(156,110,76,20,tan,4)+rect(326,110,82,20,tan,4)+[168,184,200,216].map(x=>circ(x,106,8,rose)).join('')+[338,358,378,396].map(x=>circ(x,104,9,leaf)).join(''),
  zones:[{x0:236,x1:322,y:128,h:40}],
  spots:[SF(280,82,.66,1),ST(72,124,.74,1),ST(478,124,.74,-1),ST(536,126,.7,-1)],
  wall:[{x:280,y:30,w:90,h:24}],
  floorS:[{x:120,y:206,w:40,h:60},{x:440,y:206,w:36,h:60}]});
/* ---------- STREET & TRANSPORT ---------- */
place('city-street',{out:1,sky:'#e7f1fb',floor:'#dfe3dd',fl:'M0 166H560V230H0Z',
  bg:(t,sky)=>celestial(t,470,40)+bld(16,54,84,112,'#dbe6f3',t,2,4)+bld(108,30,70,136,'#f4e4d8',t,2,5)+bld(380,42,80,124,'#e8e0f2',t,2,4)+bld(468,70,82,96,'#e2efe6',t,2,3)+
    rect(196,110,170,56,tone('#f6eee0',t),4)+rect(206,122,60,44,gOut(t),3)+rect(296,122,60,44,gOut(t),3)+path('M196 110h170','none')+path('M192 110l8-14h162l8 14Z',tone(rose,t))+
    path('M0 196H560V230H0Z',tone('#c9ced8',t),'none')+path('M0 196h560')+lampPost(372,196,t)+ground(280,194,230,6),
  spots:[ST(150,120,.76,1),ST(272,120,.76,-1),ST(470,122,.74,-1),ST(60,122,.74,1)],
  wall:[{x:282,y:104,w:120,h:40}],
  floorS:[{x:212,y:196,w:44,h:90},{x:530,y:200,w:44,h:70}]});
place('crosswalk',{out:1,sky:'#e8f2fb',floor:'#d9dde3',fl:'M0 150H560V230H0Z',
  bg:(t,sky)=>celestial(t,480,36)+bld(0,40,120,110,'#e6eaf3',t,3,3)+bld(424,52,136,98,'#f3e6da',t,3,3)+treeArt(196,88,.75,t)+
    path('M0 150h560')+rect(0,150,560,22,tone('#eceff2',t),0,'none')+path('M0 172h560')+
    rep(7,i=>path(`M${90+i*58} 178h34l-6 52h-44Z`,tone(white,t),'none'))+
    path('M364 172V44')+rect(352,40,24,40,slate,6)+circ(364,52,6,red)+circ(364,68,6,'#6b7b8c')+ell(364,172,8,2.5,slate),
  spots:[ST(150,112,.74,1),ST(268,112,.74,1),ST(452,114,.74,-1)],
  wall:[{x:300,y:76,w:80,h:50}],
  floorS:[{x:60,y:168,w:44,h:110},{x:520,y:168,w:44,h:80}]});
place('park',{out:1,sky:'#e5f3fb',floor:'#cfe6c4',
  bg:(t,sky)=>celestial(t,470,44)+path('M0 200Q220 170 300 180T560 176V188Q420 192 330 196T0 222Z',tone('#eef3df',t),'none')+
    treeArt(112,98,1.15,t)+treeArt(520,110,.9,t)+benchArt(276,172,140,tone(tan,t))+ground(346,198,110,6)+lampPost(450,196,t)+
    path('M20 186q14-22 40 0Z',tone(leaf,t)),
  spots:[SE(310,114,.7,1,{g:'a'}),SE(388,114,.7,-1,{g:'b'}),ST(196,122,.76,1),ST(318,124,.74,1,{g:'a'}),ST(500,124,.74,-1)],
  wall:[{x:250,y:70,w:90,h:50}],
  floorS:[{x:136,y:206,w:56,h:70},{x:250,y:206,w:44,h:70}]});
place('station-platform',{out:1,sky:'#e7f0fc',floor:'#d6e4ee',fl:'M0 172H560V230H0Z',
  bg:(t,sky)=>celestial(t,70,30)+rect(40,64,440,82,tone(blue,t),20)+rect(40,122,440,12,tone(mint,t),0,'none')+path('M40 122h440m-440 12h440')+
    [64,112,160,226,274,322,388,436].map(x=>rect(x,80,32,26,gOut(t),5)).join('')+path('M190 64v82m140-82v82')+
    path('M0 158h560','none')+rect(0,158,560,6,tone(butter,t),0,'none')+path('M0 164h560')+
    path('M500 172V20')+rect(492,18,60,22,ivory,4)+path('M502 29h18m-5-5 5 5-5 5','none')+benchArt(398,182,96,tone(tan,t)),
  spots:[ST(140,124,.74,1),ST(270,124,.74,-1),SE(422,124,.7,1,{g:'a'}),SE(474,124,.7,-1),ST(372,126,.74,-1,{g:'b'})],
  wall:[{x:110,y:54,w:110,h:40},{x:330,y:54,w:90,h:40}],wall1:{x:230,y:56,w:130,h:44},
  floorS:[{x:198,y:200,w:40,h:60},{x:40,y:202,w:44,h:70}]});
place('train-inside',{sky:'#eef2f6',floor:'#c9d3de',fl:'M0 186H560V230H0Z',
  bg:t=>rect(0,0,560,16,grey,0,'none')+path('M0 16h560')+path('M0 30h560','none',dgrey)+
    [40,170,300,430].map(x=>win(x,44,96,62,t,false)).join('')+rep(9,i=>path(`M${28+i*62} 30v22`)+circ(28+i*62,58,6,'none'))+
    rect(70,140,420,40,'#7f93b6',10)+rect(64,112,432,30,'#93a6c7',10)+path('M58 112v76m444-76v76','none'),
  spots:[SE(150,98,.7,1),SE(280,98,.7,-1),SE(410,98,.7,-1),ST(36,120,.74,1),ST(530,120,.74,-1)],
  wall:[{x:280,y:40,w:80,h:22}],
  floorS:[{x:215,y:212,w:44,h:50},{x:345,y:212,w:44,h:50}]});
place('ticket-gate',{sky:'#eef1f8',floor:'#dbe1ec',
  bg:t=>ground(270,198,215)+rect(36,24,330,24,slate,5)+layer(64,46,.5,PROPS['train-sign'].draw())+path('M120 36h40m-6-6 6 6-6 6','none',white)+rect(220,30,70,12,mint,3,'none')+
    [70,170,270].map(x=>rect(x,118,26,62,grey,5)+rect(x+4,124,18,10,mint,2)+path(`M${x+26} 150h40`,'none',butter)).join('')+
    rect(398,40,150,152,'#e3d9c8',6)+rect(412,54,122,62,gIn(t),5),
  tb:()=>rect(404,122,140,10,ivory,4),zones:[{x0:414,x1:536,y:122,h:30}],
  spots:[SF(472,96,.66,-1),ST(126,122,.74,1),ST(232,122,.74,1),ST(332,124,.74,-1)],
  wall:[{x:200,y:100,w:60,h:40}],
  floorS:[{x:30,y:204,w:40,h:64},{x:372,y:208,w:34,h:56}]});
place('bus-stop',{out:1,sky:'#e5f3f0',floor:'#d5e5de',fl:'M0 170H560V230H0Z',
  bg:(t,sky)=>celestial(t,500,40)+bld(380,48,90,122,'#e9e2f3',t,2,3)+bld(472,74,88,96,'#f3e7d8',t,2,2)+
    rect(100,60,190,10,slate,3)+path('M110 70v110m170-110v110')+rect(116,72,158,70,glass,0,'none')+fade(.6,rect(116,72,158,70,'none',0))+benchArt(130,178,130,tone(tan,t))+
    path('M330 186V46')+circ(330,42,17,blue)+layer(319,34,.9,rect(0,0,24,15,white,3)+circ(5,16,2.6,ink)+circ(19,16,2.6,ink))+rect(320,80,20,30,white,3)+path('M325 88h10m-10 7h10m-10 7h7')+
    path('M0 196h560'),
  spots:[SE(158,120,.68,1),SE(236,120,.68,-1),ST(380,124,.74,-1),ST(60,124,.74,1),ST(440,126,.74,-1)],
  wall:[{x:196,y:104,w:120,h:30}],
  floorS:[{x:300,y:204,w:40,h:66},{x:24,y:204,w:40,h:66}]});
place('taxi-street',{out:1,sky:'#fff6df',floor:'#e6e3d6',fl:'M0 178H560V230H0Z',
  bg:(t,sky)=>celestial(t,500,36)+bld(0,36,100,142,'#eae2d6',t,2,4)+bld(380,56,96,122,'#e2e9f3',t,2,3)+path('M0 178h560')+ground(244,198,180)+
    layer(20,0,.92,path('M76 168v-30q0-12 13-14l48-8 34-36q6-6 15-6h102q9 0 15 7l30 34 24 3q14 2 14 16v34Z',butter)+
    path('M146 114 176 82h46v32Z',glass)+path('M234 82h48q5 0 8 5l24 27h-80Z',glass)+path('M228 82v86m-6-42h-12m56 0h-12')+
    rep(10,i=>rect(96+i*24,140,12,9,i%2?butter:ink,0,'none'))+path('M88 140h290m-290 9h290')+
    rect(200,54,58,18,ivory,5)+rect(206,59,46,8,'#f1c870',2,'none')+circ(84,130,5,white)+rect(384,126,9,13,rose,3)+
    circ(136,170,19,ink)+circ(136,170,8,white)+circ(320,170,19,ink)+circ(320,170,8,white)+
    circ(196,96,11,skinOf(LOOKS[10]))+path('M185 92q0-12 11-12t11 12Z',navy)),
  spots:[ST(450,124,.74,-1),ST(520,126,.72,-1),ST(170,126,.72,1)],
  wall:[{x:420,y:44,w:80,h:40}],
  floorS:[{x:400,y:204,w:36,h:60},{x:100,y:208,w:40,h:60}]});
counterPlace('airport-counter',{sky:'#e6f5fa',floor:'#cfe5ec',ctr:blue,
  back:t=>rect(250,20,220,62,dark,6)+rep(4,i=>rect(262,30+i*12,24,7,[butter,mint,rose,butter][i],2,'none')+rect(294,30+i*12,90,7,'#6b7b8c',2,'none')+rect(392,30+i*12,30,7,mint,2,'none'))+
    layer(450,44,.3,path('M-30 4-6 4 8 26h8L8 4h14l6 7h6l-4-11 4-11h-6l-6 7H8L16-26H8L-6-4h-24Z',white))+win(484,26,64,90,t,false),
  front:()=>rect(472,170,80,10,slate,3)+rect(480,180,64,12,grey,3),
  extra:{floorS:[{x:210,y:200,w:40,h:62},{x:28,y:202,w:44,h:84}]}});
place('airport-gate',{sky:'#e6f5fa',floor:'#cfe5ec',
  bg:t=>win(30,24,500,110,t,false)+path('M155 24v110M280 24v110M405 24v110')+(t===2?'':layer(330,62,1,path('M4 34 45 44l27-7 21-22 13-2-13 23 50-9 13 3-11 9-54 13-17 23-15 2 9-20-36 6-25-17Z',white)))+
    rect(30,134,500,8,grey,0)+ground(290,198,215)+rect(60,140,210,34,'#7f93b6',10)+rect(56,170,218,12,'#93a6c7',5)+path('M80 182v16m170-16v16')+
    path('M500 196V60')+rect(470,52,70,26,slate,5)+layer(488,65,.26,path('M-30 4-6 4 8 26h8L8 4h14l6 7h6l-4-11 4-11h-6l-6 7H8L16-26H8L-6-4h-24Z',white))+rect(504,60,26,10,butter,2,'none'),
  spots:[SE(110,114,.7,1),SE(206,114,.7,-1),ST(330,124,.76,1),ST(420,124,.74,-1)],
  wall:[{x:200,y:60,w:100,h:44}],
  floorS:[{x:270,y:206,w:40,h:64},{x:30,y:208,w:40,h:66}]});
/* ---------- HOTEL ---------- */
counterPlace('hotel-front',{sky:'#f3eafa',floor:'#eadcf4',ctr:lilac,
  back:t=>rect(256,30,140,74,'#e8d6b8',6)+rep(12,i=>rect(264+(i%6)*21,38+Math.floor(i/6)*32,15,24,ivory,2)+(i%4!==2?path(`M${271.5+(i%6)*21} ${44+Math.floor(i/6)*32}v8`,'none',butter):'')).toString()+
    circ(450,52,15,white)+path('M450 43v9l6 4')+plantPot(520,196,.9),
  front:()=>path('M300 122q0-10 10-10t10 10Z',butter)+path('M298 123h24M310 112v-3')});
place('hotel-room',{sky:'#f3efe8',floor:'#e5dccd',cf:blue,
  bg:t=>ground(300,198,215)+win(40,26,130,92,t)+(t===2?rep(5,i=>rect(52+i*24,96-(i%3)*10,14,22,butter,2,'none')):rep(4,i=>rect(52+i*30,92-(i%2)*12,18,26,'#d3e2ef',2,'none')))+
    rect(318,86,22,104,wood,6)+rect(330,144,200,28,white,8)+rect(330,168,200,16,wood,5)+path('M340 184v14m180-14v14')+ell(358,138,24,9,white)+path('M430 144q48-4 100 0v26H430Z',rose)+
    rect(262,150,46,8,slate,3)+rect(266,120,38,30,rose,5),
  tb:()=>rect(176,128,80,8,wood,3)+path('M184 136v60m64-60v60'),zones:[{x0:180,x1:252,y:128,h:40}],
  spots:[SE(358,124,.7,1,{c:'bed',cf:rose,bl:150}),ST(110,122,.76,1),ST(200,122,.74,1,{z:0}),SE(430,98,.7,-1,{c:'none'})],
  wall:[{x:430,y:80,w:110,h:56},{x:215,y:84,w:70,h:50}],
  floorS:[{x:284,y:206,w:36,h:66},{x:30,y:206,w:40,h:66}]});
/* ---------- HEALTH ---------- */
counterPlace('hospital-reception',{sky:'#ecf5f8',floor:'#dae7ec',ctr:mint,
  back:t=>rect(262,26,116,48,slate,8)+rect(274,38,40,24,'#4b5b6c',3,'none')+path('M282 44h24m-24 12h16','none',mint)+rect(324,38,42,24,butter,3,'none')+
    rect(400,28,44,44,white,10)+path('M416 36h12v12h12v12h-12v12h-12V60h-12V48h12Z',red)+rect(470,60,64,128,blue,8)+rect(478,70,48,26,white,4)});
place('clinic-room',{sky:'#e8f5f6',floor:'#d9e9e9',cf:white,
  bg:t=>ground(286,197,220)+rect(30,22,8,10,grey,0,'none')+path('M20 24h200','none',dgrey)+path('M30 24q-6 60 2 150M60 24q-6 60 2 150','none','#bfdde0')+path('M26 24c10 60 4 110 12 150q10 6 20 0t20 0c-8-40-2-90-12-150Z','#d8eef0')+path('M44 30q-4 70 8 140M60 30q-4 70 6 140','none','#a9cfd3')+
    rect(250,28,100,76,white,8)+path('M292 46h16v13h13v16h-13v13h-16V75h-13V59h13Z',mint),
  tb:()=>tableArt(300,150,232,ivory,44)+rect(474,110,52,38,dark,5)+rect(478,114,44,30,blue,2)+path('M494 148v4h12v-4'),
  zones:[{x0:310,x1:388,y:150,h:36}],rest:150,
  spots:[SS(424,112,.72,-1,{cf:mint}),SE(226,124,.74,1,{c:'stool',cf:mint}),ST(120,122,.74,1),ST(226,122,.74,1,{g:'p'})],
  wall:[{x:150,y:96,w:70,h:62},{x:396,y:96,w:72,h:60}],wall1:{x:150,y:96,w:76,h:64},
  floorS:[{x:300,y:208,w:40,h:64},{x:536,y:208,w:36,h:60}]});
counterPlace('pharmacy',{sky:'#eaf6ef',floor:'#d7e9df',ctr:mint,
  back:t=>rect(250,22,216,96,ivory,6)+path('M250 54h216M250 86h216')+rep(9,i=>bottleP(260+i*23,30,[mint,rose,butter,blue][i%4]))+rep(9,i=>bottleP(262+i*23,62,[lilac,mint,blue,rose][i%4]))+rep(7,i=>rect(260+i*29,96,22,18,[blue,rose,butter,mint][i%4],3))+
    rect(484,32,52,52,white,12)+path('M502 42h16v14h14v16h-14v14h-16V72h-14V56h14Z',leaf),
  front:()=>path('M336 158h16v-12h12v12h16v12h-16v12h-12v-12h-16Z',white)});
const bottleP=(x,y,c)=>rect(x,y+6,12,16,c,3)+rect(x+3,y,6,7,white,2);
/* ---------- SERVICES ---------- */
counterPlace('post-office',{sky:'#fdf1ea',floor:'#efdfd2',ctr:red,top:ivory,
  back:t=>rect(252,24,190,92,'#efd9b6',6)+rep(12,i=>rect(260+(i%4)*45,32+Math.floor(i/4)*27,38,20,ivory,2)+(i%3!==1?layer(279+(i%4)*45,50+Math.floor(i/4)*27,.38,PROPS.envelope.draw()):'')).toString()+
    rect(476,90,52,98,red,10)+rect(470,80,64,16,red,6)+rect(486,108,32,5,dark,2)+rect(488,130,28,22,white,3)},{});
counterPlace('bank-counter',{sky:'#eef1f6',floor:'#dde3ec',ctr:navy,top:ivory,
  back:t=>circ(310,66,44,grey)+circ(310,66,34,'#c4ccd6')+path('M310 40v52m-26-26h52','none',dgrey)+circ(310,66,7,slate)+rect(390,30,80,36,dark,5)+rect(400,38,26,20,mint,2,'none')+rect(432,38,26,20,butter,2,'none')+plantPot(520,196,.9),
  front:()=>fade(.55,rect(244,76,8,48,'#d6ecf7',2)+rect(456,76,8,48,'#d6ecf7',2))+path('M244 76h8m204 0h8')});
counterPlace('city-office-counter',{sky:'#f2f2ea',floor:'#e2e1d4',ctr:'#b8c7a6',top:ivory,
  back:t=>[262,340,418].map((x,i)=>path(`M${x+28} 0v16`)+rect(x,16,56,22,[mint,butter,rose][i],5)+circ(x+14,27,5,white,'none')+path(`M${x+26} 27h20`,'none',white)).join('')+
    rect(252,52,210,60,'#efd9b6',5)+rep(14,i=>rect(260+i*14,60,10,44,[blue,mint,butter,rose,lilac][i%5],2)).toString()+
    rect(484,92,56,98,grey,6)+rect(494,104,36,18,dark,3)+rect(500,136,24,6,white,2)});
/* ---------- SCHOOL ---------- */
place('classroom',{sky:'#eef6ec',floor:'#dbe8d3',cf:butter,
  bg:t=>ground(286,197,215)+rect(150,22,226,98,'#4f6f63',8)+rect(146,118,234,7,wood,3)+W('M174 50q9-12 18 0t18 0t18 0',3.2,white)+W('M276 76h56m-56 16h78',3.2,butter)+circ(340,48,12,'none',rose)+
    win(420,28,110,76,t)+circ(70,40,15,white)+path('M70 31v9l6 4'),
  tb:()=>tableArt(158,162,96,ivory,30)+tableArt(272,162,96,ivory,30),
  zones:[{x0:164,x1:250,y:162,h:30},{x0:278,x1:364,y:162,h:30}],rest:162,
  spots:[ST(450,112,.74,-1),SE(206,128,.62,1,{z:0,c:'chair'}),SE(320,128,.62,-1,{z:0,c:'chair'}),ST(80,122,.72,1),ST(206,130,.62,1,{z:0,g:'x'})],
  wall:[{x:262,y:116,w:200,h:88}],
  floorS:[{x:520,y:206,w:40,h:60},{x:30,y:206,w:40,h:62}]});
place('library',{sky:'#f3efe6',floor:'#e5dccd',cf:rose,
  bg:t=>ground(282,197,200)+bookcase(30,24,130,148,3,0)+bookcase(400,24,130,148,3,2)+win(222,50,116,56,t),
  tb:()=>tableArt(166,152,228,butter,40),zones:[{x0:196,x1:362,y:152,h:36}],rest:152,
  spots:[SE(212,112,.7,1,{z:0,c:'chair'}),SE(352,112,.7,-1,{z:0,c:'chair'}),ST(468,124,.74,-1),ST(94,124,.74,1)],
  wall:[{x:280,y:44,w:90,h:38}],
  floorS:[{x:150,y:206,w:36,h:56},{x:540,y:206,w:34,h:56}]});
place('exam-hall',{sky:'#f1f2f6',floor:'#dfe2ea',cf:'#c9d1db',
  bg:t=>ground(286,197,220)+rect(176,24,208,70,white,6)+rect(172,92,216,6,grey,2)+circ(470,52,22,white)+path('M470 38v14l10 6')+path('M470 32v3m20 17h-3M470 72v-3m-20-17h3','none',dgrey)+win(30,30,96,70,t),
  tb:()=>tableArt(130,160,110,ivory,32)+tableArt(320,160,110,ivory,32),
  zones:[{x0:136,x1:234,y:160,h:30},{x0:326,x1:424,y:160,h:30}],rest:160,
  spots:[SE(185,124,.64,1,{z:0}),SE(375,124,.64,1,{z:0}),ST(500,124,.74,-1),ST(60,124,.72,1)],
  wall:[{x:280,y:90,w:190,h:62}],
  floorS:[{x:280,y:208,w:40,h:56},{x:540,y:206,w:34,h:56}]});
/* ---------- WORK ---------- */
place('office-desk',{sky:'#edf1fc',floor:'#e0e7f7',cf:slate,
  bg:t=>ground(281,196,210)+win(70,30,122,84,t)+rect(470,104,74,92,'#efd9b6',5)+path('M470 150h74')+bookRow(476,148,64,34,1)+bookRow(476,194,64,34,3)+plantPot(507,104,.62),
  tb:()=>tableArt(170,152,230,butter,40),zones:[{x0:182,x1:390,y:152,h:46}],rest:152,
  spots:[SE(286,112,.72,1,{z:0,c:'chair'}),ST(450,122,.74,-1),ST(96,124,.74,1),ST(286,120,.72,1,{z:0,g:'x'})],
  wall:[{x:330,y:90,w:110,h:64},{x:450,y:66,w:60,h:46}],wall1:{x:350,y:92,w:120,h:66},
  floorS:[{x:150,y:208,w:36,h:56},{x:30,y:206,w:40,h:86}]});
place('meeting-room',{sky:'#e9f3fa',floor:'#dfeaf2',cf:lilac,
  bg:t=>ground(281,198,220)+win(28,30,90,70,t)+plantPot(526,190,.8),
  tb:()=>path('M163 148h234l58 36H105Z',butter)+rect(106,184,350,9,ivory,3)+path('M136 193v15m290-15v15'),
  zones:[{x0:186,x1:380,y:168,h:34}],rest:150,
  spots:[SE(150,112,.66,1,{z:0,c:'chair'}),SE(280,112,.62,1,{z:0,c:'chair'}),SE(410,112,.66,-1,{z:0,c:'chair'}),ST(500,124,.74,-1),ST(280,118,.62,1,{z:0,g:'m'})],
  wall:[{x:280,y:92,w:200,h:76}],
  floorS:[{x:40,y:206,w:44,h:70},{x:88,y:210,w:30,h:50}]});
place('presentation-stage',{sky:'#eef1fb',floor:'#dfe3f1',
  bg:t=>rect(248,16,268,10,slate,3)+rect(256,26,252,136,white,2)+path('M500 162v8')+path('M0 182h560','none')+rect(0,182,560,48,'#cfd5e6',0,'none'),
  tb:()=>path('M70 140h62l-6 52H76Z',wood)+rect(64,132,74,10,tan,3),zones:[{x0:76,x1:126,y:132,h:30}],
  spots:[ST(186,110,.74,1),ST(110,104,.72,1,{z:0}),ST(220,110,.72,1,{z:0,g:'q'})],
  wall:[{x:382,y:156,w:240,h:126}],
  idle:t=>rect(292,46,24,90,'#eef1fb',2,'none')+rect(330,76,30,60,mint,3)+rect(374,60,30,76,butter,3)+rect(418,92,30,44,rose,3)+rect(462,52,30,84,blue,3)+path('M282 136h214'),
  floorS:[{x:40,y:194,w:44,h:90},{x:530,y:194,w:34,h:60}],
  fg:t=>backHead(160,200,.6,butter,HC.brn)+backHead(300,204,.6,mint,HC.blk)+backHead(440,200,.6,rose,HC.chs)});
place('video-call',{sky:'#eef2f9',floor:'#dde3ef',cf:slate,
  bg:t=>ground(290,197,215)+rect(110,24,270,126,dark,8)+rect(118,32,254,110,'#5a6b84',4)+
    [[118,32,blue,1,HC.brn,0],[245,32,mint,4,HC.blk,1],[118,87,butter,2,HC.chs,1],[245,87,rose,5,HC.blk,0]].map(([x,y,c,sk,hc,lng])=>rect(x+3,y+3,121,49,c,3)+
      layer(x+63,y+30,.5,(lng?path('M-25-4q-7 26-3 38q8 3 15 0 3-9 1-18h24q-2 9 1 18 7 3 15 0 4-12-3-38Z',hc):'')+path('M-33 71V50c0-21 12-30 34-30s34 9 34 30v21Z',white)+circ(0,0,22,SKIN[sk])+path(lng?'M-23 6q-3-29 23-29t23 29q-6-13-21-16-15 4-25 16Z':'M-22 1v-9q0-16 20-18 20-2 24 19-17-3-23-10-7 15-21 18Z',hc)+circ(-7,3,1.6,ink,'none')+circ(8,3,1.6,ink,'none')+path('M-3 10q4 3 8-1'))).join('')+
    rect(232,150,26,10,slate,2),
  tb:()=>tableArt(96,160,400,butter,36),zones:[{x0:110,x1:330,y:160,h:30}],rest:160,
  spots:[SE(430,118,.72,-1,{z:0,c:'chair'}),ST(530,124,.72,-1),ST(56,124,.72,1)],
  wall:[{x:460,y:96,w:80,h:60}],
  floorS:[{x:40,y:206,w:44,h:70},{x:300,y:208,w:40,h:40}]});
place('factory-floor',{sky:'#e9f2ef',floor:'#dce9e4',
  bg:t=>ground(280,195,225)+rect(0,0,560,12,slate,0,'none')+path('M60 12v20m440-20v20')+rect(40,30,480,8,butter,2)+rep(8,i=>path(`M${60+i*58} 38l12 0`,'none',dark))+
    path('M470 140V80l-30-30 6-6 34 30v66Z',mint)+circ(476,76,8,ivory)+path('M440 50l-12 6m12-6-4 12')+rect(456,140,40,18,blue,4),
  tb:()=>rect(60,142,380,26,lilac,12)+rep(9,i=>circ(80+i*42,155,7,white))+path('M90 168v26m320-26v26'),
  zones:[{x0:80,x1:420,y:142,h:40}],rest:142,
  spots:[SF(170,106,.7,1),SF(330,106,.7,-1),ST(504,126,.74,-1),ST(250,108,.7,1,{z:0})],
  wall:[{x:250,y:100,w:90,h:56}],wall1:{x:250,y:100,w:96,h:56},
  floorS:[{x:38,y:206,w:52,h:60},{x:540,y:208,w:34,h:50}]});
place('warehouse',{sky:'#f1ede4',floor:'#e2dbcc',
  bg:t=>ground(286,197,225)+[20,150].map(x=>rect(x,22,120,150,'none',0)+path(`M${x} 22v150m120-150v150M${x} 70h120M${x} 120h120`,'none',orange)+
      [0,1,2].map(r=>[0,1,2].map(c=>(r+c+x)%4===3?'':layer(x+10+c*38,22+(r+1)*48+2,.62,PROPS.box.draw())).join('')).join('')).join('')+
    rect(300,30,240,36,white,4)+path('M314 48h40m-6-6 6 6-6 6','none',dgrey),
  tb:()=>tableArt(300,152,200,tan,40),zones:[{x0:312,x1:488,y:152,h:44}],rest:152,
  spots:[SF(400,112,.72,-1),ST(250,122,.76,1),ST(160,124,.74,1),ST(530,124,.74,-1)],
  wall:[{x:420,y:96,w:90,h:28}],
  floorS:[{x:200,y:206,w:56,h:56},{x:60,y:208,w:50,h:40}]});
/* phone call: two halves divided by a zigzag */
place('phone-call',{sky:'#fff2e8',floor:'#f3dfd6',fl:'M0 173Q123 157 280 168V230H0Z',
  bg:(t)=>path('M280 0H560V230H280Z',tone('#e9f1fb',t),'none')+path('M280 165Q420 157 560 160V230H280Z',tone('#dbe5f1',t),'none')+
    win(70,30,90,70,t)+plantPot(40,196,.8)+ground(150,198,90,7)+
    win(420,30,110,64,t)+rect(352,40,46,36,white,4)+path('M360 66l10-10 8 6 12-14','none',red)+ground(420,198,100,7)+
    path('M280 0l-12 40 24 30-24 40 24 40-24 40 12 40','none','#9ba8bb')+path('M282 0l-12 40 24 30-24 40 24 40-24 40 12 40',tone('#e9f1fb',t),'none'),
  spots:[ST(160,120,.78,1),ST(410,120,.78,-1),SE(160,122,.74,1,{c:'chair',cf:rose}),SE(410,122,.74,-1,{c:'chair',cf:blue})].map((s,i)=>Object.assign(s,{g:i%2?'R':'L'})),
  wall:[{x:220,y:90,w:60,h:50},{x:340,y:130,w:60,h:40}],
  floorS:[{x:90,y:204,w:40,h:60},{x:500,y:204,w:40,h:60}]});
/* ---------- LEISURE ---------- */
place('beach',{out:1,sky:'#dff1fb',floor:'#f1dfb4',fl:'M0 150Q140 144 280 150T560 148V230H0Z',
  bg:(t,sky)=>celestial(t,460,42)+path('M0 112H560V152H0Z',tone(sea,t),'none')+path('M0 112h560','none',tone('#79aecd',t))+path('M30 126q10-4 20 0m120 8q10-4 20 0m180-12q10-4 20 0m60 14q10-4 20 0','none',white)+
    path('M0 150Q140 144 280 150T560 148','none',white)+layer(90,104,.6,path('M0 0h40l-6 10H6Z',white)+path('M20 0v-30l14 26Z',white))+ground(280,200,220,6),
  spots:[ST(176,126,.76,1),ST(300,126,.74,-1),ST(450,128,.74,-1),SE(176,140,.74,1,{c:'none',g:'s'})],
  wall:[{x:300,y:100,w:120,h:40}],
  floorS:[{x:96,y:204,w:100,h:104},{x:530,y:206,w:44,h:44}]});
place('mountain-trail',{out:1,sky:'#e3f0fa',floor:'#d6e6c0',fl:'M0 168Q180 150 300 164T560 156V230H0Z',
  bg:(t,sky)=>celestial(t,140,40)+path('M0 140 90 50l60 52 70-80 120 120 90-70 130 100V170H0Z',tone('#c3d8c9',t))+path('M180 54l40-32 26 26-18-4-14 12-14-6Z',tone(white,t),'none')+
    pine(40,170,1.1,t)+pine(520,166,1.2,t)+pine(484,170,.8,t)+path('M200 230q40-40 80-62t80-14','none',tone('#c9b48e',t))+path('M240 230q30-40 60-54t70-16','none',tone('#c9b48e',t)),
  spots:[ST(150,122,.76,1),ST(330,118,.74,-1),ST(420,120,.72,-1)],
  wall:[{x:300,y:70,w:100,h:40}],
  floorS:[{x:96,y:204,w:60,h:100},{x:250,y:206,w:40,h:40}]});
place('festival-night',{out:1,time:2,sky:'#e6f0fb',floor:'#d9d3c4',fl:'M0 176H560V230H0Z',
  bg:(t,sky)=>celestial(t,512,78)+treeArt(40,90,.9,t)+path('M0 30Q140 60 280 34T560 40')+[40,110,180,250,320,390,460,530].map((x,i)=>{const y=n(30+Math.sin(i*1.3)*6+14);return path(`M${x} ${y-12}v4`)+(t?glow(x,y,24,24):'')+ell(x,y,9,11,[red,butter][i%2])+(t?circ(x,y,4,'#fff3c4','none'):'');}).join('')+
    path('M150 66h262l-18 22H168Z',red)+path('M160 88V190M402 88V190')+rect(168,76,226,8,white,0,'none')+rep(5,i=>path(`M${186+i*44} 66v22`,'none','#b9554f'))+ground(280,200,220,6),
  tb:()=>rect(150,140,262,12,wood,4)+rect(158,152,246,40,tan,4)+path('M170 168h220','none',brown),zones:[{x0:172,x1:390,y:140,h:40}],
  spots:[SF(280,102,.68,1),ST(70,124,.74,1),ST(476,124,.74,-1),ST(530,126,.72,-1)],
  wall:[{x:280,y:60,w:130,h:40}],
  floorS:[{x:120,y:206,w:36,h:60},{x:428,y:206,w:34,h:60}]});
place('temple-garden',{out:1,sky:'#eef4e8',floor:'#e6dfcb',fl:'M0 172H560V230H0Z',
  bg:(t,sky)=>celestial(t,36,30)+path('M210 46h300l-30-26H240Z',tone(slate,t))+path('M220 46h280v6H220Z',tone(dark,t))+rect(238,52,244,100,tone(ivory,t),0)+path('M238 52v100m244-100v100')+
    rep(6,i=>rect(252+i*38,64,26,72,tone('#e3c9a2',t),2))+path('M220 152h280v20H220Z',tone(grey,t))+
    layer(130,40,.8,path('M-70 20q70 12 140 0l-3 12q-67 10-134 0Z',tone(red,t))+rect(-58,44,116,10,tone(red,t),3)+rect(-50,54,12,120,tone(red,t),3)+rect(38,54,12,120,tone(red,t),3))+
    treeArt(540,96,.8,t,'#f2b8c9')+path('M520 172v-30h20v30m-26-34h32l-6-10h-20Z',tone(grey,t)),
  spots:[ST(130,124,.74,1),ST(300,126,.72,-1),ST(400,126,.72,-1)],
  wall:[{x:360,y:140,w:90,h:56}],
  floorS:[{x:360,y:206,w:84,h:52},{x:210,y:206,w:40,h:50}]});
place('gym',{sky:'#eef3f7',floor:'#d3dde6',fl:'M0 178H560V230H0Z',
  bg:t=>rect(30,26,240,120,'#e8f4fb',4)+path('M90 26v120m60-120v120m60-120v120','none','#c7dbe8')+path('M40 40l20-10m40 20 20-10','none',white)+
    rect(320,118,200,8,slate,3)+[340,380,420,460,500].map(x=>rect(x-6,98,12,20,slate,3)).join('')+path('M330 126v52m180-52v52')+
    rect(300,30,110,60,white,6)+layer(355,82,.6,PROPS.dumbbell.draw())+path('M0 178h560')+ground(280,200,220,6),
  spots:[ST(150,128,.76,1),ST(300,128,.74,-1),ST(450,128,.74,-1)],
  wall:[{x:470,y:80,w:90,h:56}],
  floorS:[{x:226,y:206,w:52,h:40},{x:40,y:206,w:46,h:60}]});
place('hair-salon',{sky:'#fbeff3',floor:'#efdfe6',fl:'M0 180H560V230H0Z',
  bg:t=>rect(170,20,170,120,wood,10)+rect(180,30,150,100,'#e8f4fb',6)+path('M200 50l-12 18m30-10-16 24','none',white)+rect(170,140,170,10,ivory,3)+
    path('M0 180h560')+path('M215 180v-26h80v26Z',slate)+rect(205,124,100,16,rose,6)+rect(220,74,70,52,rose,14)+rect(196,128,14,30,rose,6)+rect(300,128,14,30,rose,6)+ground(280,200,210,6)+
    rect(410,128,120,52,ivory,6)+rect(404,122,132,8,wood,3)+plantPot(40,190,.8),
  zones:[{x0:416,x1:524,y:122,h:44}],
  spots:[SE(255,82,.68,1,{c:'none'}),SF(350,112,.74,-1,{z:1}),ST(110,124,.74,1),ST(255,112,.72,1,{g:'c'})],
  wall:[{x:110,y:86,w:80,h:56},{x:470,y:96,w:90,h:60}],wall1:{x:100,y:86,w:90,h:60},
  floorS:[{x:392,y:208,w:34,h:50},{x:545,y:208,w:28,h:50}]});
place('cinema',{dark:1,sky:'#3b4566',floor:'#2f374f',fl:'M0 180H560V230H0Z',
  bg:t=>rect(80,14,400,90,'#fdf3d4',4)+fade(.25,path('M80 104 0 180h560l-80-76Z','#fdf3d4','none'))+path('M60 14v94m440-94v94','none','#6b4a5e')+path('M40 10h40q-6 60 0 100H40Z',red)+path('M520 10h-40q6 60 0 100h40Z',red)+
    [120,230,340,450].map(x=>rect(x-36,118,72,64,'#b3545c',14)).join('')+path('M0 182h560','none'),
  fg:t=>[84,194,304,414,524].map(x=>rect(x-8,168,16,30,'#8c3f47',5)).join('')+rect(0,196,560,40,'#9b4a52',0,'none')+path('M0 196h560'),
  spots:[SE(120,116,.7,1),SE(230,116,.7,1),SE(340,116,.7,-1),ST(500,124,.72,-1)].map(s=>Object.assign(s,{z:1})),
  wall:[{x:280,y:96,w:180,h:74}],
  floorS:[{x:30,y:200,w:34,h:40}]});
place('museum',{sky:'#f4f1ea',floor:'#e3dccd',
  bg:t=>ground(280,197,220)+path('M0 34h560','none','#d9cfbd')+rect(240,128,10,6,'none',0,'none')+path('M330 92h80V188h-80Z',ivory)+path('M326 88h88v8h-88Z',tan),
  tb:()=>fade(.55,rect(336,40,68,48,'#d6ecf7',4,'none'))+rect(336,40,68,48,'none',4),zones:[{x0:340,x1:400,y:88,h:44}],
  spots:[ST(150,122,.74,1),ST(250,124,.74,1),ST(476,124,.74,-1)],
  wall:[{x:160,y:96,w:110,h:70},{x:470,y:92,w:90,h:64}],wall1:{x:180,y:96,w:120,h:76},
  idle:t=>layer(180,96,1.3,PROPS.painting.draw())+layer(476,90,.9,PROPS.painting.draw().replace(mint,blue)),
  floorS:[{x:44,y:206,w:56,h:96},{x:300,y:208,w:40,h:50}]});
place('real-estate',{sky:'#f0f4ee',floor:'#dfe6d8',cf:mint,
  bg:t=>ground(286,196,205)+win(410,28,120,84,t)+rect(30,28,140,92,white,6)+[0,1,2,3].map(i=>layer(66+(i%2)*68,66+Math.floor(i/2)*46,.5,PROPS['house-model'].draw().replace(red,[red,blue,leaf,butter][i]))).join(''),
  tb:()=>tableArt(179,158,199,ivory),zones:[{x0:210,x1:348,y:158,h:40}],rest:158,
  spots:[SS(383,119,.75,-1,{c:'chair',cf:slate}),SE(174,119,.75,1,{z:0,c:'chair'}),ST(84,122,.74,1),ST(476,122,.74,-1)],
  wall:[{x:282,y:94,w:110,h:60}],
  floorS:[{x:430,y:204,w:40,h:64},{x:30,y:202,w:40,h:80}]});
place('party-room',{sky:'#fdeef3',floor:'#f0dae2',
  bg:t=>path('M40 26Q280 72 520 26')+rep(9,i=>{const tt=(i+.5)/9,x=40+480*tt,y=26+46*2*tt*(1-tt)*.98;return path(`M${n(x-11)} ${n(y-1)}h22l-11 18Z`,[rose,butter,mint,blue,lilac][i%5]);})+
    path('M80 104q-6 20 4 40')+ell(80,84,16,20,rose)+path('M112 94q-6 20 4 40')+ell(112,76,16,20,blue)+path('M480 100q6 20-4 40')+ell(480,80,16,20,butter)+ground(282,197,210),
  tb:()=>tableArt(190,150,184,ivory),zones:[{x0:200,x1:364,y:150,h:46}],rest:150,
  spots:[ST(150,122,.74,1),ST(414,122,.74,-1),ST(282,98,.68,1,{z:0}),ST(520,124,.72,-1)],
  wall:[{x:282,y:70,w:150,h:40}],
  floorS:[{x:40,y:204,w:44,h:66},{x:468,y:208,w:40,h:56}]});
place('wedding-hall',{sky:'#fbf3ee',floor:'#efe2d8',
  bg:t=>ground(290,198,220)+W('M200 190V80q0-60 80-60t80 60v110',15)+W('M200 190V80q0-60 80-60t80 60v110',10.4,'#f6ead9')+
    [[200,80],[214,46],[240,28],[280,20],[320,28],[346,46],[360,80],[200,120],[360,120]].map(([x,y],i)=>circ(x,y,8,[rose,white,pink,white,rose,white,pink,leaf,leaf][i])).join('')+
    win(440,30,90,84,t)+path('M0 30h180','none',lilac)+rep(4,i=>path(`M${30+i*44} 30q8 16 16 0`,'none',lilac)),
  tb:()=>tableArt(40,160,130,white,34)+path('M40 166h130','none',rose),zones:[{x0:48,x1:162,y:160,h:44}],rest:160,
  spots:[ST(250,118,.76,1),ST(318,118,.76,-1),SE(104,122,.7,1,{z:0,c:'chair',cf:white}),ST(470,124,.74,-1)],
  wall:[{x:280,y:56,w:60,h:40}],
  floorS:[{x:410,y:206,w:40,h:60},{x:540,y:206,w:30,h:40}]});
/* plane cabin and karaoke for travel/leisure */
place('plane-cabin',{sky:'#eef1f5',floor:'#c9d1dc',fl:'M0 186H560V230H0Z',
  bg:t=>path('M0 0h560v22H0Z',grey,'none')+path('M0 22h560')+[50,170,290,410].map(x=>rect(x,40,40,54,gIn(t),18)+rect(x,40,40,54,'none',18)).join('')+
    rect(0,22,560,8,ivory,0,'none')+[110,230,350,470].map(x=>rect(x-34,90,68,100,'#8fa3c4',16)+rect(x-30,86,60,18,white,6)).join(''),
  fg:t=>[110,230,350,470].map(x=>rect(x-40,170,80,20,'#7f93b6',8)).join(''),
  spots:[SE(110,104,.66,1),SE(230,104,.66,-1),SE(350,104,.66,1),ST(470,124,.74,-1,{g:'a'}),SE(470,104,.66,-1,{g:'a'})].map(s=>Object.assign(s,{z:1})),
  wall:[{x:290,y:20,w:80,h:16}],
  floorS:[{x:530,y:206,w:30,h:30}]});
place('karaoke',{dark:1,sky:'#41395f',floor:'#352f4e',
  bg:t=>rect(150,24,200,106,dark,8)+rect(158,32,184,86,'#5a6b84',4)+W('M180 98q20-30 40-10t40-20 40 10',3,butter)+circ(320,48,8,rose,'none')+
    [40,90,420,500].map((x,i)=>circ(x,30+i%2*20,5,[butter,rose,mint,blue][i],'none')).join('')+rect(60,150,440,40,'#7a5ea8',14)+rect(60,128,440,26,'#8b70b8',12),
  tb:()=>tableArt(200,168,160,'#c6b9e9',24),zones:[{x0:212,x1:348,y:168,h:32}],
  spots:[ST(110,118,.74,1),ST(450,118,.74,-1),SE(280,98,.7,1,{z:0}),ST(280,118,.72,1,{z:0,g:'k'})].map((s,i)=>i===2?Object.assign(s,{g:'k'}):s),
  wall:[{x:460,y:110,w:70,h:56}],
  floorS:[{x:30,y:206,w:30,h:40}]});

/* ================= ENGINE ================= */
const FLOOR='M0 173Q123 157 272 168T560 159V230H0Z';
/* ---- colour grade: one harmonious, muted palette per picture ----
   Every colour in the drawing passes through grade(): candy pastels are desaturated, everything leans a
   little toward the place's own key colour (so each place reads as one palette), whites become warm paper,
   and the hour lights the whole scene (evening: warm; night: cool and dimmer) -- except light sources
   (lit windows, lamps, moon, stars), which keep their glow. */
const EMIT=new Set(['#fbe09a','#fde4bd','#fff3c4','#fdf1c8','#fbe7a6','#f5e9c4','#fbe7b4','#fbd3a0','#f6c48f','#e3d4a6','#ffe7a8']);
const clamp=v=>v<0?0:v>255?255:v;
/* a place's key colour: the hue of its wall/sky at a fixed, gentle strength */
const keyOf=c=>{const [r,g,b]=hex(c),Y=.3*r+.59*g+.11*b,k=Math.min(4,60/Math.max(8,Math.max(r,g,b)-Math.min(r,g,b)));
  return '#'+[r,g,b].map(v=>Math.round(clamp(150+(v-Y)*k)).toString(16).padStart(2,'0')).join('');};
function grader(key,t,out){
  const K=hex(key),memo=new Map();
  return c=>{
    let h=c.toLowerCase();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];
    const al=h.slice(7),base=h.slice(0,7);
    if(memo.has(base))return memo.get(base)+al;
    let [r,g,b]=hex(base);const Y=.3*r+.59*g+.11*b;
    const ds=Y>225?1:Y>150?.86:.9;
    r=Y+(r-Y)*ds;g=Y+(g-Y)*ds;b=Y+(b-Y)*ds;
    const kt=.035;r+=(K[0]-r)*kt;g+=(K[1]-g)*kt;b+=(K[2]-b)*kt;
    if(Y>238){r+=(255-r)*.5;g+=(251-g)*.5;b+=(244-b)*.5;}
    if(!EMIT.has(base)){
      if(t===0){r*=1.004;b*=.99;}
      else if(t===1){g*=.985;b*=.95;}
      else if(t===2){if(out){r*=.84;g*=.87;b*=.97;}else{r*=.93;g*=.93;b*=.99;}}
    }
    const v='#'+[r,g,b].map(x=>Math.round(clamp(x)).toString(16).padStart(2,'0')).join('');
    memo.set(base,v);return v+al;
  };
}
const HEXRE=/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])/g;
const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
const st=(o,c,a=1)=>`<stop offset="${o}" stop-color="${c}${a!==1?A8(a):''}"/>`;
const lin=(id,stops,v=1)=>`<linearGradient id="@@${id}"${v?' x2="0" y2="1"':''}>${stops}</linearGradient>`;
const rad=(id,stops,x)=>`<radialGradient id="@@${id}"${x||''}>${stops}</radialGradient>`;
/* the frame: graded wall/sky and floor gradients, a soft wall-floor crease, the drawing, then the hour's light,
   a gentle vignette and a fine paper grain. All paint servers are local to the picture: their ids carry a
   hash of the picture's own markup, so identical pictures share identical defs and different ones never clash. */
function frameSvg(sky,floor,fl,draw,t,out,view){
  const D='#1c2332';
  let sTop,sBot;
  if(out){sTop=[mix(sky,'#7f9cbd',.42),mix(sky,'#6f6c9c',.6),mix(sky,'#121a2c',.55)][t];sBot=[mix(sky,'#ffffff',.55),mix(sky,'#ffcf9f',.45),mix(sky,'#56638a',.35)][t];}
  else{sTop=mix(sky,D,t===2?.1:.045);sBot=mix(sky,'#ffffff',t===2?.04:.24);}
  const fTop=mix(floor,out?sBot:'#ffffff',out?.2:.18),fBot=mix(floor,D,t===2?.16:.08);
  const shaft=t===1?'#ffc68e':'#ffffff',sun=t===1?'#ffb879':'#fff1c9';
  const L={s:()=>lin('s',st(0,sTop)+st(1,sBot)),f:()=>lin('f',st(0,fTop)+st(1,fBot)),
    o:()=>rad('o',st(0,D,.3)+st(.55,D,.13)+st(1,D,0)),r:()=>rad('r',st(0,'#ffe2a6',.6)+st(.5,'#ffd690',.2)+st(1,'#ffd690',0)),
    m:()=>rad('m',st(0,'#f7ecc8',.45)+st(1,'#f7ecc8',0)),sun:()=>rad('sun',st(0,sun,.75)+st(.4,sun,.3)+st(1,sun,0)),
    b:()=>lin('b',st(0,shaft,t===1?.26:.2)+st(1,shaft,0)),d:()=>lin('d',st(.35,D,0)+st(1,D,.13)),
    h:()=>lin('h',st(0,sBot,0)+st(.62,sBot,.08)+st(.82,sBot,.34)+st(1,sBot,.12)),
    l:()=>t===1?lin('l',st(.55,'#ffa868',0)+st(1,'#ffa868',.08),0):rad('l',st(0,'#ffc777',out?.12:.3)+st(.5,'#ffc777',out?.03:.09)+st(1,'#ffc777',0),' cx=".5" cy=".18" r=".62"'),
    g:()=>'<filter id="@@g" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .1 0 0 0 0 .14 1.6 0 0 0 -.62"/></filter>'};
  const F=fl===null?null:fl||FLOOR,crease=F?F.split(/V230/)[0]:'';
  let body=`<rect width="560" height="230" fill="${U('s')}"/>`+
    (F?`<path d="${F}" fill="${U('f')}"/><path d="${crease}" fill="none" stroke="${D}12" stroke-width="7"/><path d="${crease}" fill="none" stroke="${D}14" stroke-width="2"/>`:'')+
    `<g stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${draw}</g>`+
    (t?`<rect width="560" height="230" fill="${U('l')}"/>`:'');
  body='<defs>'+Object.keys(L).filter(k=>body.includes(`@@${k})`)).map(k=>L[k]()).join('')+'</defs>'+body;
  const id='p'+fnv(body);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view?view.join(' '):'0 0 560 230'}" width="${view?view[2]:560}" height="${view?view[3]:230}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto">${body.replace(/@@/g,id)}</svg>`;
}
const MOODS=['calm','smile','laugh','sad','cry','angry','surprised','worried','tired','shy'];
const isSit=pid=>!!(POSES[pid]&&POSES[pid].sit);
const timeOf=(spec,pl)=>{const i=TIMES.indexOf(spec&&spec.time);return i>=0?i:(pl.time||0);};
place('plain',{sky:'#eef3ef',floor:'#e3ebe4',out:0,bg:()=>'',spots:[ST(200,96,1,1),ST(360,96,1,-1),ST(280,96,1,1)],wall:[],floorS:[]});
/* things that show a text or a number: {id,x,y,v} */
const T0=(x,y,s,v,f=LINE)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${f}" font-family="system-ui,sans-serif">${v}</text>`;
def('clock-face','wt',64,64,(v='3:00')=>{const m=/^(\d+):(\d+)$/.exec(v)||[0,3,0],h=(+m[1]%12+m[2]/60)*30,a=+m[2]*6,q=(d,l)=>{const r=(d-90)*Math.PI/180;return `M0-32L${n(Math.cos(r)*l)} ${n(-32+Math.sin(r)*l)}`;};return circ(0,-32,31,ivory)+circ(0,-32,26,white,'none')+path(rep(12,i=>{const r=i*Math.PI/6;return `M${n(Math.cos(r)*22)} ${n(-32+Math.sin(r)*22)}L${n(Math.cos(r)*25)} ${n(-32+Math.sin(r)*25)}`;}))+W(q(h,13),3.6)+W(q(a,20),2.4,red)+circ(0,-32,2.4,slate,'none');},{v:1});
def('digital-clock','wt',66,34,(v='8:30')=>rect(-33,-34,66,34,slate,6)+rect(-28,-29,56,24,dark,4,'none')+T0(0,-11,17,v,'#9fe3c4'),{v:1});
def('price-card','wt',66,34,(v='100')=>rect(-33,-34,66,34,butter,6)+T0(0,-11,v.length>6?12:16,v),{v:1});
def('day-card','wt',56,58,(v='12/25')=>{const [a,b]=v.split('/');return rect(-28,-58,56,58,white,6)+rect(-28,-58,56,17,red,6)+T0(0,-45,12,b==null?'':a,white)+T0(0,b!=null&&b.length>2?-14:-11,b!=null&&b.length>2?18:26,b==null?a:b);},{v:1});
def('sign-text','wtf',120,36,(v='')=>rect(-60,-36,120,36,ivory,6)+T0(0,-12,v.length>9?12:16,v),{v:1});
def('number-card','wt',46,58,(v='1')=>rect(-23,-58,46,58,ivory,7)+T0(0,-17,v.length>2?20:32,v),{v:1});
/* choose a spot for every person (deterministic) */
function assign(pl,people){
  const used=new Set(),groups=new Set(),out=[];
  const free=i=>{const sp=pl.spots[i];return !used.has(i)&&!(sp.g&&groups.has(sp.g));};
  const take=i=>{used.add(i);const g=pl.spots[i].g;if(g)groups.add(g);};
  people.forEach((p,k)=>{if(p&&Number.isInteger(p.spot)&&pl.spots[p.spot]&&free(p.spot)){out[k]=p.spot;take(p.spot);}});
  people.forEach((p,k)=>{
    if(out[k]!=null)return;
    const sit=isSit(p&&p.pose),L=LOOKS[(p&&p.look)|0]||LOOKS[0],staff=!!L.staff;
    let best=-1,bs=1e9;
    pl.spots.forEach((sp,i)=>{
      if(!free(i))return;
      const seat=sp.r==='seat'||sp.r==='sseat';if(seat!==sit)return;
      const st=sp.r==='staff'||sp.r==='sseat';let score=(st===staff?0:100)+i;
      if(sp.c==='bed')score+=(p&&p.pose==='sleep')?-1000:50;
      if(score<bs){bs=score;best=i;}
    });
    if(best<0&&sit){/* no seat: stand instead */
      pl.spots.forEach((sp,i)=>{if(best<0&&free(i)&&sp.r!=='seat'&&sp.r!=='sseat')best=i;});
    }
    if(best>=0){out[k]=best;take(best);}else out[k]=-1;
  });
  return out;
}
function placeProps(list,slots,one,slotType){
  let m='';const k=list.length;if(!k||!slots||!slots.length)return m;
  const use=k===1&&one?[one]:slots;
  list.slice(0,use.length).forEach((id,i)=>{
    const P=PROPS[id];if(!P)return;const sl=use[i];
    const stand=slotType==='f'&&P.stand?P.sh:0,th=P.h+stand;
    const s=Math.max(.62,Math.min(1,sl.w/P.w,sl.h/th));
    if(stand){const top=sl.y-stand*s;
      m+=P.stand==='easel'?path(`M${n(sl.x-P.w*s*.3)} ${n(top-4)}L${n(sl.x-P.w*s*.42)} ${n(sl.y)}M${n(sl.x+P.w*s*.3)} ${n(top-4)}L${n(sl.x+P.w*s*.42)} ${n(sl.y)}M${n(sl.x)} ${n(top-4)}v${n(stand*s*.8)}`):
        path(`M${n(sl.x)} ${n(sl.y)}V${n(top-4)}`)+ell(sl.x,sl.y-1,8*s+3,2.6,slate);
      m+=layer(sl.x,top,s,P.draw());
    }else{
      if(slotType==='w'&&P.hang){const top=sl.y-P.h*s;
        m+=P.hang==='hanger'?path(`M${n(sl.x)} ${n(top-9)}v-4q0-4 4-4`)+path(`M${n(sl.x-13)} ${n(top+2)}L${n(sl.x)} ${n(top-9)}L${n(sl.x+13)} ${n(top+2)}`):'';
        m+=layer(sl.x,sl.y,s,P.draw());
        if(P.hang==='pin')m+=circ(sl.x,top+4,3.4,red);
      }else m+=(slotType==='f'?ground(sl.x,sl.y-1,P.w*s*.5,3.5):'')+layer(sl.x,sl.y,s,P.draw());
    }
  });
  return m;
}
function tableProps(list,zones,faces){
  if(!list.length||!zones||!zones.length)return '';
  /* spread props over the zones (in order), evenly */
  const tot=zones.reduce((a,z)=>a+(z.x1-z.x0),0),k=list.length;let m='';
  const per=zones.map(z=>Math.floor(k*(z.x1-z.x0)/tot));
  let sum=per.reduce((a,b)=>a+b,0);
  for(let i=0;sum<k;i=(i+1)%zones.length){per[i]++;sum++;}
  let idx=0;
  zones.forEach((z,zi)=>{const c=per[zi];if(!c)return;const sw=(z.x1-z.x0)/c;
    for(let j=0;j<c;j++,idx++){const P=PROPS[list[idx]];if(!P)continue;let s=Math.min(1,(sw-6)/P.w,z.h/P.h),cx=z.x0+sw*(j+.5);
      /* keep faces of people sitting/standing behind the table visible */
      (faces||[]).forEach(f=>{if(!f)return;const[hx,hy,hr]=f,chin=hy+hr*.75;if(z.y-P.h*s>=chin)return;
        const hw=P.w*s/2,lo=z.x0+sw*j+hw,hi=z.x0+sw*(j+1)-hw;
        if(Math.abs(cx-hx)>=hr+hw-2)return;
        const want=cx<hx?hx-hr-hw+2:hx+hr+hw-2;
        if(want>=lo-4&&want<=hi+4){cx=want;return;}
        const s2=(z.y-chin)/P.h;if(s2>=s*.55){s=s2;return;}
        const alt=cx<hx?hx+hr+hw-2:hx-hr-hw+2;if(alt>=z.x0+hw&&alt<=z.x1-hw)cx=alt;});
      m+=ground(cx,z.y-.5,P.w*s*.46,2.2)+layer(cx,z.y,s,P.draw());}
  });
  return m;
}
const BUB='#646b7a';
function bubbleArt(b,head,view){
  const w=58,h=46,[hx,hy,hr,cx]=head;let right=hx<=cx;
  let bx=right?hx+hr*.2:hx-hr*.2-w,by=hy-hr-h-14;
  if(by<4){by=4;bx=right?hx+hr+4:hx-hr-4-w;}
  if(bx<4){bx=4;}if(bx+w>556){bx=556-w;}
  const r=9,tipx=Math.max(bx-14,Math.min(bx+w+14,right?hx+hr*.5:hx-hr*.5)),tipy=Math.max(by+h+4,hy-hr-3);
  let tb=Math.max(bx+r+9,Math.min(bx+w-r-9,(tipx*2+bx+w/2)/3));
  let m;
  if(b.kind==='think'){
    m=path(`M${n(bx+12)} ${n(by+h)}q-14 0-12-13-9-14 4-21 3-12 18-11 8-8 20-2 14-3 18 10 12 8 4 22-2 13-14 15Z`,white,BUB)+
      circ(tb+(tipx-tb)*.45,by+h+4+(tipy-by-h-4)*.4,3.6,white,BUB)+circ(tb+(tipx-tb)*.8,by+h+4+(tipy-by-h-4)*.85,2.4,white,BUB);
  }else m=path(`M${n(bx+r)} ${n(by)}H${n(bx+w-r)}a${r} ${r} 0 0 1 ${r} ${r}V${n(by+h-r)}a${r} ${r} 0 0 1 ${-r} ${r}H${n(tb+7)}L${n(tipx)} ${n(tipy)}L${n(tb-7)} ${n(by+h)}H${n(bx+r)}a${r} ${r} 0 0 1 ${-r} ${-r}V${n(by+r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`,white,BUB);
  const ix=bx+w/2,iy=by+h/2;
  if(SYM[b.icon])m+=layer(ix,iy,1,SYM[b.icon]());
  else if(PROPS[b.icon]){const P=PROPS[b.icon],s=Math.min(1.2,40/P.w,32/P.h);m+=layer(ix,iy+P.h*s/2,s,P.draw());}
  return '<g stroke-width="1.9">'+m+'</g>';
}
/* ---- free placement, weather, counting and crops (all optional; a spec without them draws exactly as before) ---- */
const txt=v=>String(v??'').slice(0,14).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const drawProp=(id,v)=>PROPS[id].draw(v==null?undefined:txt(v));
function thingArt(o){const P=PROPS[o&&o.id];if(!P)return '';const k=+o.s||1;let m=drawProp(o.id,o.v);if(o.rot)m=rot(+o.rot,0,-P.h/2,m);if(o.flip)m=mirror(m);
  return (o.air?'':ground(+o.x||0,(+o.y||0)-1,P.w*k*.5,3.5))+layer(+o.x||0,+o.y||0,k,m);}
/* the same thing several times over, in one or two rows ("five books") */
function countArt(list,wide){
  const all=[];for(const c of (list||[]).slice(0,3))for(let i=0;i<Math.min(20,c.n||1);i++)all.push([c.id,c.v]);const k=all.length;if(!k)return '';
  const rows=k>6?2:1,per=Math.ceil(k/rows),W=Math.max(...all.map(a=>PROPS[a[0]]?.w||40)),H=Math.max(...all.map(a=>PROPS[a[0]]?.h||40)),s=Math.min(2.6,(wide/per)/(W+8),(rows===2?86:150)/H);let m='';
  all.forEach(([id,v],i)=>{const P=PROPS[id];if(!P)return;const r=Math.floor(i/per),inRow=Math.min(per,k-r*per),x=280+(i%per-(inRow-1)/2)*(W+8)*s,y=rows===2?104+r*94:115+H*s/2;m+=ground(x,y-.5,P.w*s*.46,3)+layer(x,y,s,drawProp(id,v));});return m;
}
const seedOf=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v);};
const WEATHER={
  rain:()=>`<rect width="560" height="230" fill="#5c6f8a22"/>`+path(rep(64,i=>`M${n(seedOf(i)*580)} ${n(seedOf(i+90)*214)}l-4 13`),'none','#6d93bd'),
  snow:()=>`<rect width="560" height="230" fill="#c9d6e522"/>`+rep(70,i=>circ(seedOf(i)*560,seedOf(i+90)*226,1.4+seedOf(i+7)*1.8,white,'none')),
  petals:()=>rep(26,i=>rot(seedOf(i+3)*180,seedOf(i)*560,seedOf(i+90)*200,ell(seedOf(i)*560,seedOf(i+90)*200,4,2.4,'#f7c3d2','none'))),
  leaves:()=>rep(20,i=>rot(seedOf(i+3)*180,seedOf(i)*560,seedOf(i+90)*205,ell(seedOf(i)*560,seedOf(i+90)*205,5,2.6,i%2?orange:'#d98a4b','none'))),
  wind:()=>path('M40 60q40-14 78 0t60-6M300 40q44-12 80 2t66-8M90 118q30-10 60 0t52-4M380 104q34-10 62 0t58-6','none','#9fb4cc'),
  fog:()=>rep(5,i=>`<rect x="${-20+i*8}" y="${50+i*32}" width="600" height="18" rx="9" fill="#ffffff66"/>`),
  heat:()=>path('M60 196q-6-8 0-16t0-16M150 200q-6-8 0-16t0-16M420 200q-6-8 0-16t0-16M500 196q-6-8 0-16t0-16','none','#e79a63')};
const NOSUN=/<ellipse[^>]*fill="url\(#@@sun\)"\/>(?:<circle[^>]*\/>)?/g;
/* crops: "mid" and "close" (3:2) and "square" find the people (or things) by themselves; [x,y,w,h] is taken as it is */
function cropOf(spec,boxes,top){
  const v=spec.view;if(!v||v==='wide')return null;
  if(Array.isArray(v)){const [x,y,w,h]=v.map(Number);return [x,y,w,h];}
  const S={mid:[315,210],close:[216,144],square:[214,214],thumb:[240,110]}[v];if(!S)return null;let [w,h]=S;
  if(!boxes.length)return [n(280-w/2),n((230-h)/2),w,h];
  const x0=Math.min(...boxes.map(b=>b[0])),x1=Math.max(...boxes.map(b=>b[1])),y0=Math.min(...boxes.map(b=>b[2])),y1=Math.max(...boxes.map(b=>b[3])),need=x1-x0+24;
  if(need>w){const k=Math.min(need/w,230/h,560/w);w*=k;h*=k;}
  /* a balloon above the head belongs to the picture */
  if(v==='mid'&&top!=null&&top-3<Math.max(y0-46,y1+12-h)){const k=Math.min(230,Math.max(h,y1+10-Math.max(0,top-3)))/h;w*=k;h*=k;return [Math.max(0,Math.min(560-w,(x0+x1)/2-w/2)),Math.max(0,Math.min(230-h,top-3)),w,h].map(n);}
  const y=v==='close'?y0-26:v==='thumb'?y0-10:Math.max(y0-46,y1+12-h);
  return [Math.max(0,Math.min(560-w,(x0+x1)/2-w/2)),Math.max(0,Math.min(230-h,y)),w,h].map(n);
}
function render(spec){return draw(spec).svg;}
function draw(spec){
  spec=spec&&typeof spec==='object'?spec:{};
  const pl=PLACES[spec.place]||PLACES['city-street'],t=timeOf(spec,pl);
  const sky0=pl.out?skyOut(t,pl.sky):pl.dark?pl.sky:toneIn(pl.sky,t),floor0=pl.out?tone(pl.floor,t):pl.dark?pl.floor:toneIn(pl.floor,t);
  const G=grader(keyOf(pl.sky),t,!!pl.out),sky=G(sky0),floor=G(floor0);
  const people=Array.isArray(spec.people)?spec.people.slice(0,spec.people.some(p=>p&&p.at)?6:3):[];
  const where=assign(pl,people.map(p=>p&&p.at?null:p)),boxes=[];
  const back=[],front=[];const heads=[];
  people.forEach((p,k)=>{
    p=p||{};
    if(Array.isArray(p.at)){/* placed by hand: [middle, feet, size] */
      const L=LOOKS[p.look|0]||LOOKS[0],[x,feet,size]=p.at,s=(+size||1)*(L.kid?.8:1),pid=POSES[p.pose]?p.pose:'stand',y=feet-93*s;
      let fig=figure(L,pid,p.item,{rest:null,chair:isSit(pid)?(p.chair||'chair'):null,cf:pl.cf,mood:p.mood});if(p.facing==='left')fig=mirror(fig);if(p.rot)fig=rot(+p.rot,0,50,fig);
      (p.back?back:front).push((p.air?'':ground(x,feet+.5,27*s,4.6*s))+layer(x,y,s,'<g stroke-width="2.3">'+fig+'</g>'));heads[k]=headAt(L,pid,x,y,s,p.facing==='left'?-1:1);boxes.push([x-32*s,x+32*s,y-24*s,feet]);return;}
    const si=where[k];if(si<0||si==null){heads[k]=null;return;}
    const sp=pl.spots[si],L=LOOKS[p.look|0]||LOOKS[0];
    let pid=POSES[p.pose]?p.pose:'stand';
    const seat=sp.r==='seat'||sp.r==='sseat';
    if(isSit(pid)&&!seat)pid=pid==='sit-read'?'read':pid==='sit-phone'?'phone':pid==='sit-toast'?'toast':pid==='write'?'hold':'stand';
    if(!isSit(pid)&&seat)pid='sit';
    const kid=L.kid?.8:1,s=sp.s*kid;
    const facing=p.facing==='left'?-1:p.facing==='right'?1:sp.f;
    let x=sp.x,y,m;
    if(sp.c==='bed'&&pid==='sleep'){y=sp.y;m=layer(x,y,sp.s,lying(L,sp.cf,(sp.bl||150)/sp.s,p.mood));heads[k]=[x,y,22*sp.s];}
    else{
      if(seat)y=sp.y+64*sp.s-64*s;else y=sp.y+93*sp.s-93*s;
      const rest=pl.rest!=null&&sp.z===0?(pl.rest-y)/s:(sp.rest!=null?(sp.rest-y)/s:null);
      let fig=figure(L,pid,p.item,{rest,chair:seat?(sp.c==='bed'?'none':sp.c):null,cf:sp.cf||pl.cf,mood:p.mood});
      if(facing<0)fig=mirror(fig);
      m=layer(x,y,s,'<g stroke-width="2.3">'+fig+'</g>');heads[k]=headAt(L,pid,x,y,s,facing);
    }
    boxes.push(sp.c==='bed'&&pid==='sleep'?[x-20,x+100,y-34,y+40]:[x-32*s,x+32*s,y-24*s,y+94*s]);
    const sh=sp.c==='bed'&&pid==='sleep'?'':ground(x+(facing<0?-3:3)*s,y+(seat?92:93.5)*s,(seat?36:27)*s,(seat?5:4.6)*s);
    (sp.z===0?back:front).push(sh+m);
  });
  let d=pl.bg(t,sky0)+(pl.out?'<rect width="560" height="200" fill="'+U('h')+'"/>':'');
  if(spec.weather&&spec.weather!=='petals'&&spec.weather!=='leaves'&&spec.weather!=='heat'&&spec.weather!=='wind')d=d.replace(NOSUN,'');
  const wl=asList(spec.wall),things=Array.isArray(spec.things)?spec.things.slice(0,12):[];
  if(spec.count)d+=countArt(spec.count,spec.view==='square'?196:spec.view==='close'?200:288);
  d+=wl.length||!pl.idle?placeProps(wl,pl.wall,pl.wall1,'w'):pl.idle(t);
  d+=back.join('');
  if(pl.tb)d+=pl.tb(t);
  d+=tableProps(asList(spec.table),pl.zones,heads.filter((h,i)=>h&&where[i]>=0&&pl.spots[where[i]].z===0));
  d+=pl.mid?pl.mid(t):'';
  d+=placeProps(asList(spec.floor),pl.floorS,pl.floor1,'f');
  d+=things.filter(o=>o&&!o.front).map(thingArt).join('');
  d+=front.join('');
  d+=things.filter(o=>o&&o.front).map(thingArt).join('');
  if(pl.fg)d+=pl.fg(t);
  if(WEATHER[spec.weather])d+=WEATHER[spec.weather]();
  if(!boxes.length)for(const o of things){const P=PROPS[o&&o.id];if(P){const k=+o.s||1;boxes.push([o.x-P.w*k/2,o.x+P.w*k/2,o.y-P.h*k,o.y]);}}
  const bh=spec.bubble&&heads[spec.bubble.from|0],view=cropOf(spec,boxes,bh?Math.max(4,bh[1]-bh[2]-60):null);
  const b=spec.bubble;
  d=d.replace(HEXRE,G);
  if(b&&typeof b==='object'&&heads[b.from|0])d+=bubbleArt(b,heads[b.from|0].concat([280])).replace(HEXRE,grader(pl.sky,0,0));
  return {svg:frameSvg(sky,floor,pl.fl,d,t,!!pl.out,view),heads,view:view||[0,0,560,230],boxes};
}
const asList=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&PROPS[x]):[];

/* ================= VALIDATION & API ================= */
const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length];};
const hint=(v,ids)=>{if(typeof v!=='string'||!v)return '';const s=v.toLowerCase();
  const c=ids.filter(id=>id.includes(s)||s.includes(id)||lev(id,s)<=2).slice(0,4);return c.length?` (did you mean: ${c.join(', ')}?)`:'';};
const SLOTNAME={t:'table',w:'wall',f:'floor',h:'hand'};
const slotsOf=id=>PROPS[id].slots.split('').map(c=>SLOTNAME[c]).join('/');
function checkProps(e,key,list,slot,max){
  if(list==null)return;
  if(!Array.isArray(list)){e.push(`${key}: must be an array of prop ids`);return;}
  if(list.length>max)e.push(`${key}: at most ${max} item(s) here (got ${list.length})`);
  list.forEach((id,i)=>{
    if(typeof id!=='string'||!PROPS[id])e.push(`${key}[${i}]: unknown prop "${id}"`+hint(id,Object.keys(PROPS)));
    else if(!PROPS[id].slots.includes(slot))e.push(`${key}[${i}]: "${id}" cannot go on the ${SLOTNAME[slot]} (it fits: ${slotsOf(id)})`);
  });
}
function validate(spec){
  const e=[];
  if(!spec||typeof spec!=='object'||Array.isArray(spec))return ['spec must be an object like {place:"cafe", people:[...]}'];
  const KEYS=['place','time','people','table','wall','floor','bubble','view','weather','things','count'];
  Object.keys(spec).forEach(k=>{if(!KEYS.includes(k))e.push(`unknown key "${k}" (allowed: ${KEYS.join(', ')})`);});
  const pl=typeof spec.place==='string'?PLACES[spec.place]:null;
  if(!pl)e.push(spec.place==null?'place: required (one of PolyglotCompose.places)':`place: unknown "${spec.place}"`+hint(spec.place,Object.keys(PLACES)));
  if(spec.time!=null&&!TIMES.includes(spec.time))e.push(`time: must be "day", "evening" or "night" (got "${spec.time}")`);
  const people=spec.people;
  if(people!=null&&!Array.isArray(people))e.push('people: must be an array');
  const ppl=Array.isArray(people)?people:[];
  const hand=ppl.some(p=>p&&p.at);
  if(ppl.length>(hand?6:3))e.push(`people: at most ${hand?6:3} people (got ${ppl.length})`);
  if(spec.weather!=null&&!WEATHER[spec.weather])e.push(`weather: one of ${Object.keys(WEATHER).join(', ')}`);
  if(spec.view!=null&&!['wide','mid','close','square','thumb'].includes(spec.view)&&!(Array.isArray(spec.view)&&spec.view.length===4&&spec.view.every(v=>typeof v==='number')&&spec.view[2]>=60&&spec.view[3]>=40&&spec.view[0]>=0&&spec.view[1]>=0&&spec.view[0]+spec.view[2]<=560.1&&spec.view[1]+spec.view[3]<=230.1))e.push('view: "wide", "mid", "close", "square" or [x,y,w,h] inside 560x230');
  if(spec.things!=null){if(!Array.isArray(spec.things)||spec.things.length>12)e.push('things: an array of at most 12');else spec.things.forEach((o,i)=>{const k=`things[${i}]`;if(!o||!PROPS[o.id])e.push(`${k}: unknown prop "${o&&o.id}"`+hint(o&&o.id,Object.keys(PROPS)));else{for(const q of Object.keys(o))if(!['id','x','y','s','v','rot','flip','front','air'].includes(q))e.push(`${k}: unknown key "${q}"`);if(typeof o.x!=='number'||typeof o.y!=='number')e.push(`${k}: x and y (bottom centre, in 560x230) are needed`);if(o.s!=null&&!(o.s>=.15&&o.s<=4))e.push(`${k}.s: 0.15 to 4`);if(o.v!=null&&!PROPS[o.id].v)e.push(`${k}.v: "${o.id}" takes no text`);if(PROPS[o.id].v&&o.v==null)e.push(`${k}.v: "${o.id}" needs a text (v)`);}});}
  if(spec.count!=null){if(!Array.isArray(spec.count)||!spec.count.length||spec.count.length>3)e.push('count: [{id,n}] with one to three kinds');else spec.count.forEach((c,i)=>{if(!c||!PROPS[c.id])e.push(`count[${i}]: unknown prop "${c&&c.id}"`+hint(c&&c.id,Object.keys(PROPS)));else if(!(Number.isInteger(c.n)&&c.n>0&&c.n<=20))e.push(`count[${i}].n: 1 to 20`);});if(spec.place!=='plain')e.push('count: use it with place "plain"');}
  ppl.forEach((p,i)=>{
    const k=`people[${i}]`;
    if(!p||typeof p!=='object'){e.push(`${k}: must be an object like {pose:"stand", look:0}`);return;}
    Object.keys(p).forEach(x=>{if(!['pose','look','facing','item','spot','mood','at','back','chair','rot','air'].includes(x))e.push(`${k}: unknown key "${x}" (allowed: pose, look, facing, item, spot, mood, at, back, chair, rot, air)`);});
    if(p.pose!=null&&!POSES[p.pose])e.push(`${k}.pose: unknown "${p.pose}"`+hint(p.pose,Object.keys(POSES)));
    if(p.look!=null&&!(Number.isInteger(p.look)&&p.look>=0&&p.look<LOOKS.length))e.push(`${k}.look: must be an integer 0..${LOOKS.length-1}`);
    if(p.mood!=null&&!MOODS.includes(p.mood))e.push(`${k}.mood: one of ${MOODS.join(', ')}`);
    if(p.at!=null&&!(Array.isArray(p.at)&&p.at.length>=2&&p.at.every(v=>typeof v==='number')))e.push(`${k}.at: [middle, feet, size]`);
    if(p.facing!=null&&p.facing!=='left'&&p.facing!=='right')e.push(`${k}.facing: must be "left" or "right"`);
    if(p.item!=null){
      if(typeof p.item!=='string'||!PROPS[p.item])e.push(`${k}.item: unknown prop "${p.item}"`+hint(p.item,Object.keys(PROPS)));
      else if(!PROPS[p.item].slots.includes('h'))e.push(`${k}.item: "${p.item}" cannot be held (it fits: ${slotsOf(p.item)})`);
      const pz=POSES[p.pose||'stand'];
      if(pz&&!pz.item&&!WEAR[p.item])e.push(`${k}.item: pose "${p.pose||'stand'}" does not hold things; use one of ${Object.keys(POSES).filter(q=>POSES[q].item).join(', ')}`);
    }
    if(p.spot!=null&&pl&&!(Number.isInteger(p.spot)&&p.spot>=0&&p.spot<pl.spots.length))e.push(`${k}.spot: must be an integer 0..${pl.spots.length-1} for ${spec.place}`);
  });
  if(pl&&!hand&&ppl.length&&ppl.length<=3&&ppl.every(p=>p&&typeof p==='object')){
    const where=assign(pl,ppl);
    ppl.forEach((p,i)=>{
      const si=where[i],sit=isSit(p.pose);
      if(si<0||si==null)e.push(`people[${i}]: no free ${sit?'seat':'standing spot'} left in ${spec.place}`);
      else{const sp=pl.spots[si],seat=sp.r==='seat'||sp.r==='sseat';
        if(sit&&!seat)e.push(`people[${i}]: ${spec.place} has no free seat for pose "${p.pose}"; use a standing pose`);
        if(Number.isInteger(p.spot)&&!sit&&seat)e.push(`people[${i}].spot: spot ${p.spot} is a seat; use a sitting pose (sit, sit-eat, sit-read, sit-phone, sit-toast, write, sleep)`);}
    });
  }
  if(spec.table!=null&&pl&&!pl.zones&&Array.isArray(spec.table)&&spec.table.length)e.push(`table: ${spec.place} has no table or counter; move these props to floor/wall or a hand`);
  checkProps(e,'table',spec.table,'t',3);
  checkProps(e,'wall',spec.wall,'w',pl?Math.min(2,pl.wall.length):2);
  checkProps(e,'floor',spec.floor,'f',pl?Math.min(2,pl.floorS.length):2);
  const b=spec.bubble;
  if(b!=null){
    if(typeof b!=='object'||Array.isArray(b))e.push('bubble: must be an object like {from:0, icon:"question"}');
    else{
      Object.keys(b).forEach(x=>{if(!['from','icon','kind'].includes(x))e.push(`bubble: unknown key "${x}" (allowed: from, icon, kind)`);});
      if(!(Number.isInteger(b.from)&&b.from>=0&&b.from<ppl.length))e.push(ppl.length?`bubble.from: must be the index of a person (0..${ppl.length-1})`:'bubble: needs at least one person to speak');
      if(typeof b.icon!=='string'||!(SYM[b.icon]||PROPS[b.icon]))e.push(`bubble.icon: unknown "${b.icon}" (a symbol or a prop id)`+hint(b.icon,Object.keys(SYM).concat(Object.keys(PROPS))));
      if(b.kind!=null&&b.kind!=='say'&&b.kind!=='think')e.push('bubble.kind: "say" (default) or "think"');
    }
  }
  if(!e.length&&spec.weather&&!pl.out)e.push(`weather: ${spec.place} is indoors (weather is drawn over the whole picture); show it outside, or with a bubble`);
  if(!e.length&&spec.view&&spec.view!=='wide'&&spec.view!=='thumb'){const d=draw(spec),[x,y,w,h]=d.view;d.boxes.forEach(b=>{if(b[0]<x-7||b[1]>x+w+7||b[2]<y-7||b[3]>y+h+9)e.push(`view: somebody or something is cut off by the crop (${b.map(Math.round)} outside ${d.view}); move them together with "at", or give a view [x,y,w,h]`);});}
  return e;
}
function safeRender(spec){try{return render(spec);}catch(err){return render({place:'city-street'});}}
const infoOf=id=>{const p=PLACES[id];return {table:!!p.zones,seats:p.spots.filter(s=>s.r==='seat'||s.r==='sseat').length,
  standing:p.spots.filter(s=>s.r==='stand'||s.r==='staff').length,staffSpots:p.spots.filter(s=>s.r==='staff'||s.r==='sseat').length,bed:p.spots.some(s=>s.c==='bed'),
  wall:Math.min(2,p.wall.length),floor:Math.min(2,p.floorS.length),outdoor:!!p.out};};
/* More places, props and symbols are kept in files of their own (scene-art-*.js): PolyglotCompose.extend(kit=>{…}). */
const kit={ink,mint,rose,blue,butter,ivory,lilac,white,red,tan,wood,slate,glass,leaf,grey,navy,peach,orange,brown,cream,dgrey,pink,sand,dark,sea,LINE,
  n,mix,rect,circ,ell,path,W,dash,layer,rot,mirror,ground,shade,glint,glow,fade,lines,rep,star,tone,toneIn,gIn,gOut,moon,win,
  def,place,ST,SF,SE,SS,counterArt,tableArt,pendant,shelf,goodsRow,bookcase,bookRow,bld,lampPost,treeArt,pine,benchArt,steamUp,PROPS,PLACES,SYM,WEAR,txt,wornProps:1};
const map=(o,f)=>Object.fromEntries(Object.keys(o).map(k=>[k,f(k)]));
globalThis.PolyglotCompose=Object.freeze({
  render:safeRender,validate,extend:f=>{f(kit);},
  /* where the heads are and which part of the frame is shown, for speech bubbles laid over a picture */
  layout:spec=>{try{const d=draw(spec);return {heads:d.heads,view:d.view};}catch{return {heads:[],view:[0,0,560,230]};}},
  size:id=>PROPS[id]?[PROPS[id].w,PROPS[id].h]:null,
  get places(){return Object.keys(PLACES);},get props(){return Object.keys(PROPS);},get poses(){return Object.keys(POSES);},get symbols(){return Object.keys(SYM);},
  looks:LOOKS.length,moods:MOODS,weather:Object.keys(WEATHER),
  lookInfo:Object.freeze(LOOKS.map((l,i)=>`${i}: ${l.d}`)),
  get wearables(){return Object.keys(WEAR);},get holdPoses(){return Object.keys(POSES).filter(q=>POSES[q].item);},get sitPoses(){return Object.keys(POSES).filter(q=>POSES[q].sit);},
  get propSlots(){return map(PROPS,slotsOf);},get placeInfo(){return map(PLACES,infoOf);}
});
})();
